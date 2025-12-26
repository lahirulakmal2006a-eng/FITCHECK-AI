
import { GoogleGenAI } from "@google/genai";
import { StyleAnalysis } from "../types";

export const generateTryOnImage = async (
  personBase64: string,
  personMime: string,
  garmentBase64: string,
  garmentMime: string,
  occasion: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: personBase64,
            mimeType: personMime || 'image/jpeg',
          },
        },
        {
          inlineData: {
            data: garmentBase64,
            mimeType: garmentMime || 'image/jpeg',
          },
        },
        {
          text: `You are a high-end virtual stylist. 
          Task: Photorealistically dress the person from image 1 in the outfit from image 2 for a "${occasion}" occasion.
          
          Strict Requirements:
          1. EXACT Identity: Keep the person's face, hair, body shape, and skin tone identical to image 1.
          2. Fit & Flow: Drape the clothing from image 2 perfectly over their body in image 1. Adjust shadows and highlights.
          3. Styling: Adjust the vibe to suit a "${occasion}" setting.
          4. Professionalism: The output must look like a real, professional photograph. No distortions.
          5. Background: Keep the original background or subtly enhance it to fit the "${occasion}" vibe without changing the person's location.`,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data returned from AI");
};

export const getStyleAnalysis = async (
  imageData: string,
  mimeType: string,
  occasion: string
): Promise<StyleAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Clean base64 data: remove prefix if present
  const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType || 'image/png',
          },
        },
        {
          text: `Analyze this person's outfit for a ${occasion} occasion. 
          Provide a stylist's critique and 3 specific actionable tips for accessories or shoes to complete the look.
          Return ONLY valid JSON with keys "note" (string) and "tips" (array of 3 strings).`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json"
    }
  });

  try {
    return JSON.parse(response.text || '{}') as StyleAnalysis;
  } catch (e) {
    return {
      note: "This look works well for the occasion!",
      tips: ["Consider matching accessories", "Ensure proper footwear", "Check fit and drape"]
    };
  }
};
