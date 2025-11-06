import React, { useState, useRef, useEffect } from 'react';
import { analyzeImage } from '../services/geminiService';
import Spinner from './Spinner';
import { AnalyzerIcon } from './IconComponents';

interface ImageAnalyzerProps {
  initialImage?: File | null;
}

const ImageAnalyzer: React.FC<ImageAnalyzerProps> = ({ initialImage }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Analise esta imagem para um anúncio. Quais são seus pontos fortes e fracos? O que poderia ser melhorado para aumentar a conversão?');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialImage) {
      setImageFile(initialImage);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(initialImage);
      setAnalysis(''); // Clear previous analysis
    }
  }, [initialImage]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setAnalysis('');
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile || !prompt) return;
    setIsLoading(true);
    setAnalysis('');
    const result = await analyzeImage(imageFile, prompt);
    setAnalysis(result);
    setIsLoading(false);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-4xl font-bold mb-2">AI Image Analyzer</h1>
      <p className="text-gray-400 mb-8">Upload an image and ask Gemini to analyze it for you.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div 
            className="w-full aspect-square bg-gray-800 rounded-lg border-2 border-dashed border-gray-600 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 transition-colors"
            onClick={triggerFileSelect}
          >
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
            ) : (
              <>
                <AnalyzerIcon className="w-16 h-16 text-gray-500 mb-4" />
                <p className="text-gray-400">Click to upload an image</p>
                <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 10MB</p>
              </>
            )}
          </div>
        </div>
        <div>
          <div className="mb-6">
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
              Your Question
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="What do you want to know about the image?"
              rows={3}
              className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={isLoading || !imageFile || !prompt}
            className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors duration-300"
          >
            {isLoading ? <Spinner /> : <AnalyzerIcon className="w-5 h-5" />}
            {isLoading ? 'Analyzing...' : 'Analyze Image'}
          </button>
          
          {analysis && (
            <div className="mt-8 bg-gray-800 p-6 rounded-lg">
              <h3 className="text-xl font-bold mb-4 text-indigo-400">Analysis Result</h3>
              <p className="text-gray-300 whitespace-pre-wrap">{analysis}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;