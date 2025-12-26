
import React, { useRef } from 'react';

interface UploaderProps {
  label: string;
  description: string;
  onImageSelect: (base64: string, mime: string, url: string) => void;
  currentImage?: string;
}

const Uploader: React.FC<UploaderProps> = ({ label, description, onImageSelect, currentImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Extract base64 part safely
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        const url = URL.createObjectURL(file);
        // Ensure we always have a mimeType, fallback to image/jpeg if empty
        const mimeType = file.type || 'image/jpeg';
        onImageSelect(base64, mimeType, url);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`group relative w-full aspect-[3/4] rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden
          ${currentImage ? 'border-indigo-500' : 'border-gray-300 hover:border-indigo-400 bg-white'}`}
      >
        {currentImage ? (
          <>
            <img src={currentImage} alt="Selection" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="text-white font-medium">Change Photo</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mb-4 text-indigo-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{label}</h3>
            <p className="mt-2 text-sm text-gray-500">{description}</p>
          </div>
        )}
      </div>
      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*"
      />
    </div>
  );
};

export default Uploader;
