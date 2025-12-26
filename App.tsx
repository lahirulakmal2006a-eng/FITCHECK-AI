
import React, { useState, useEffect } from 'react';
import { ImageState, ProcessingState, Occasion, StyleAnalysis, SavedLook } from './types';
import Uploader from './components/Uploader';
import { generateTryOnImage, getStyleAnalysis } from './services/geminiService';

const OCCASIONS: Occasion[] = ['Casual', 'Formal', 'Date Night', 'Party', 'Business'];
const STORAGE_KEY = 'fitcheck_saved_looks';

const App: React.FC = () => {
  const [personImage, setPersonImage] = useState<ImageState | null>(null);
  const [garmentImage, setGarmentImage] = useState<ImageState | null>(null);
  const [occasion, setOccasion] = useState<Occasion>('Casual');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<StyleAnalysis | null>(null);
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [processing, setProcessing] = useState<ProcessingState>({
    isProcessing: false,
    status: ''
  });

  // Load saved looks from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedLooks(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved looks", e);
      }
    }
  }, []);

  // Persist saved looks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLooks));
  }, [savedLooks]);

  const handleProcess = async () => {
    if (!personImage || !garmentImage) return;

    setProcessing({ isProcessing: true, status: 'AI Stylist analyzing photos...' });
    setIsSaved(false);
    
    try {
      setProcessing(p => ({ ...p, status: `Tailoring for ${occasion}...` }));
      const result = await generateTryOnImage(
        personImage.base64,
        personImage.mimeType,
        garmentImage.base64,
        garmentImage.mimeType,
        occasion
      );
      setResultImage(result);

      setProcessing(p => ({ ...p, status: 'Generating expert feedback...' }));
      const styleNote = await getStyleAnalysis(result, 'image/png', occasion);
      setAnalysis(styleNote);

    } catch (error) {
      console.error(error);
      setProcessing(p => ({ ...p, error: 'Our AI stylist hit a snag. Please try different photos.' }));
    } finally {
      setProcessing(p => ({ ...p, isProcessing: false }));
    }
  };

  const handleSaveLook = () => {
    if (!resultImage || !analysis) return;
    
    const newLook: SavedLook = {
      id: crypto.randomUUID(),
      imageUrl: resultImage,
      occasion,
      analysis,
      timestamp: Date.now(),
    };

    setSavedLooks(prev => [newLook, ...prev]);
    setIsSaved(true);
  };

  const deleteLook = (id: string) => {
    setSavedLooks(prev => prev.filter(look => look.id !== id));
  };

  const reset = () => {
    setPersonImage(null);
    setGarmentImage(null);
    setResultImage(null);
    setAnalysis(null);
    setIsSaved(false);
    setProcessing({ isProcessing: false, status: '' });
  };

  const viewSavedLook = (look: SavedLook) => {
    setResultImage(look.imageUrl);
    setAnalysis(look.analysis);
    setOccasion(look.occasion);
    setIsSaved(true);
    setShowGallery(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white rounded-sm"></div>
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">FitCheck AI</span>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowGallery(!showGallery)}
                className="relative text-sm font-semibold text-gray-600 hover:text-indigo-600 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
                </svg>
                <span>My Profile</span>
                {savedLooks.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    {savedLooks.length}
                  </span>
                )}
              </button>
              <button 
                onClick={reset}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 px-4 py-2 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                New Try-On
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {showGallery ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-3xl font-serif text-gray-900">Your Style Profile</h2>
                <p className="text-gray-500 mt-2">Saved looks and outfit inspirations.</p>
              </div>
              <button 
                onClick={() => setShowGallery(false)}
                className="text-sm font-bold text-indigo-600 hover:underline"
              >
                Back to Studio
              </button>
            </div>

            {savedLooks.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-gray-200 rounded-3xl p-12 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">No saved looks yet</h3>
                <p className="text-gray-500 mt-2">Generate a try-on and click 'Save to Profile' to see it here.</p>
                <button 
                  onClick={() => setShowGallery(false)}
                  className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-all"
                >
                  Start Creating
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {savedLooks.map((look) => (
                  <div key={look.id} className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <img src={look.imageUrl} alt={look.occasion} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                        <button 
                          onClick={() => viewSavedLook(look)}
                          className="p-3 bg-white rounded-full text-indigo-600 hover:scale-110 transition-transform"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.43 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => deleteLook(look.id)}
                          className="p-3 bg-white rounded-full text-red-500 hover:scale-110 transition-transform"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm">
                          {look.occasion}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-gray-500 text-xs mb-1">
                        {new Date(look.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                      <p className="text-gray-800 text-sm line-clamp-2 italic">"{look.analysis.note}"</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {!resultImage && !processing.isProcessing && (
              <div className="text-center mb-12">
                <h1 className="text-4xl md:text-6xl font-serif text-gray-900 mb-6">
                  AI Powered Virtual Try-On
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                  See yourself in any outfit. Upload your photo and the garment, then let our AI handle the rest.
                </p>
                
                <div className="flex flex-wrap justify-center gap-3 mb-8">
                  {OCCASIONS.map(occ => (
                    <button
                      key={occ}
                      onClick={() => setOccasion(occ)}
                      className={`px-6 py-2 rounded-full text-sm font-medium transition-all
                        ${occasion === occ 
                          ? 'bg-indigo-600 text-white shadow-md' 
                          : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-200'}`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="max-w-5xl mx-auto">
              {processing.isProcessing ? (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                  <div className="relative w-24 h-24 mb-8">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">{processing.status}</h2>
                  <p className="text-gray-500">Perfecting your AI-generated look...</p>
                </div>
              ) : resultImage ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in fade-in duration-700">
                  <div className="relative">
                    <div className="sticky top-24">
                      <img src={resultImage} alt="AI Result" className="w-full aspect-[3/4] object-cover rounded-3xl shadow-2xl ring-4 ring-indigo-50" />
                      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white px-6 py-2 rounded-full shadow-lg border border-indigo-100 flex items-center space-x-2">
                         <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                         <span className="text-indigo-600 font-bold text-xs uppercase tracking-widest">AI Masterpiece</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8 flex flex-col justify-center">
                    {analysis && (
                      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-2">Stylist's Note</h3>
                            <p className="text-gray-800 text-lg leading-relaxed italic">"{analysis.note}"</p>
                          </div>
                          <button 
                            onClick={handleSaveLook}
                            disabled={isSaved}
                            className={`p-3 rounded-full transition-all flex-shrink-0
                              ${isSaved ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600 hover:scale-110'}`}
                            title={isSaved ? "Saved to Profile" : "Save to Profile"}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
                            </svg>
                          </button>
                        </div>
                        
                        <div>
                          <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-4">Complete The Look</h3>
                          <ul className="space-y-4">
                            {analysis.tips.map((tip, i) => (
                              <li key={i} className="flex items-start space-x-3">
                                <span className="flex-shrink-0 w-6 h-6 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-xs font-bold">
                                  {i + 1}
                                </span>
                                <span className="text-gray-600">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = resultImage;
                          link.download = `fitcheck-${occasion.toLowerCase()}.png`;
                          link.click();
                        }}
                        className="flex-grow px-8 py-4 bg-gray-900 text-white rounded-full font-bold hover:bg-black transition-all shadow-xl hover:-translate-y-1"
                      >
                        Download Look
                      </button>
                      <button 
                        onClick={reset}
                        className="flex-grow px-8 py-4 bg-white text-gray-900 border border-gray-200 rounded-full font-bold hover:bg-gray-50 transition-all"
                      >
                        Try Another Outfit
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Uploader 
                      label="You" 
                      description="Upload a photo of yourself standing." 
                      onImageSelect={(base64, mime, url) => setPersonImage({ base64, mime, url })}
                      currentImage={personImage?.url}
                    />
                    <Uploader 
                      label="The Outfit" 
                      description="Upload the garment or a flat lay." 
                      onImageSelect={(base64, mime, url) => setGarmentImage({ base64, mime, url })}
                      currentImage={garmentImage?.url}
                    />
                  </div>

                  {processing.error && (
                    <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-center font-medium">
                      {processing.error}
                    </div>
                  )}

                  <div className="flex justify-center">
                    <button
                      disabled={!personImage || !garmentImage}
                      onClick={handleProcess}
                      className={`px-12 py-5 rounded-full text-lg font-bold transition-all shadow-lg flex items-center space-x-3
                        ${personImage && garmentImage 
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-1 active:scale-95' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                      </svg>
                      <span>Generate My Look</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            Intelligent Fashion Engine powered by Gemini 2.5 & 3.
          </p>
          <p className="mt-8 text-xs text-gray-400 uppercase tracking-widest font-bold">
            &copy; 2024 FitCheck AI.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
