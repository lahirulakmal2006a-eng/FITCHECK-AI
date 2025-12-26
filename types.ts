
export interface ImageState {
  url: string;
  base64: string;
  mimeType: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  status: string;
  error?: string;
}

export type Occasion = 'Casual' | 'Formal' | 'Date Night' | 'Party' | 'Business';

export interface StyleAnalysis {
  note: string;
  tips: string[];
}

export interface SavedLook {
  id: string;
  imageUrl: string;
  occasion: Occasion;
  analysis: StyleAnalysis;
  timestamp: number;
}

export enum Step {
  UPLOAD_PERSON = 'person',
  UPLOAD_GARMENT = 'garment',
  RESULT = 'result'
}
