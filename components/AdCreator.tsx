import React, { useState } from 'react';
import { generateAdCopies, generateImageForCopy } from '../services/geminiService';
import Spinner from './Spinner';
import { SparklesIcon, ZoomInIcon, DownloadIcon, SendIcon } from './IconComponents';

interface GeneratedAd {
  copy: string;
  imageUrls: string[];
  isGeneratingImage: boolean;
}

interface AdCreatorProps {
  onSendToAnalyzer: (base64Image: string) => void;
}

const AdCreator: React.FC<AdCreatorProps> = ({ onSendToAnalyzer }) => {
  const [niche, setNiche] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [copyCount, setCopyCount] = useState(3);
  const [carouselImageCount, setCarouselImageCount] = useState(3);
  const [funnelStage, setFunnelStage] = useState<'top' | 'middle' | 'bottom'>('top');
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [isLoadingCopies, setIsLoadingCopies] = useState(false);
  const [generatedAds, setGeneratedAds] = useState<GeneratedAd[]>([]);
  const [modalImage, setModalImage] = useState<string | null>(null);


  const availableTriggers = ['Urgência', 'Escassez', 'Prova Social', 'Autoridade', 'Novidade', 'Reciprocidade', 'Curiosidade'];

  const handleTriggerToggle = (trigger: string) => {
    setSelectedTriggers(prev => 
      prev.includes(trigger) 
        ? prev.filter(t => t !== trigger) 
        : [...prev, trigger]
    );
  };

  const handleGenerateCopies = async () => {
    if (!niche) return;
    setIsLoadingCopies(true);
    setGeneratedAds([]);
    const copies = await generateAdCopies(niche, copyCount, funnelStage, selectedTriggers, businessName);
    setGeneratedAds(copies.map(copy => ({ copy, imageUrls: [], isGeneratingImage: false })));
    setIsLoadingCopies(false);
  };

  const handleGenerateImages = async (index: number, count: number) => {
    const adToUpdate = generatedAds[index];
    if (!adToUpdate || count <= 0) return;

    setGeneratedAds(prev => prev.map((ad, i) => i === index ? { ...ad, isGeneratingImage: true } : ad));
    const urls = await generateImageForCopy(adToUpdate.copy, count);
    setGeneratedAds(prev => prev.map((ad, i) => i === index ? { ...ad, imageUrls: urls, isGeneratingImage: false } : ad));
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-4xl font-bold mb-2">AI Ad Creator</h1>
      <p className="text-gray-400 mb-8">Gere copies e imagens de anúncios para qualquer nicho.</p>

      <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="niche" className="block text-sm font-medium text-gray-300 mb-2">
              Nicho ou Produto
            </label>
            <input
              id="niche"
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="Ex: Brinquedos sustentáveis para cães"
              className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
           <div>
            <label htmlFor="businessName" className="block text-sm font-medium text-gray-300 mb-2">
              Nome do Negócio (Opcional)
            </label>
            <input
              id="businessName"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Ex: PetEco"
              className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
           <div>
            <label htmlFor="funnelStage" className="block text-sm font-medium text-gray-300 mb-2">
              Etapa do Funil
            </label>
            <select
                id="funnelStage"
                value={funnelStage}
                onChange={(e) => setFunnelStage(e.target.value as 'top' | 'middle' | 'bottom')}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
                <option value="top">Topo</option>
                <option value="middle">Meio</option>
                <option value="bottom">Fundo</option>
            </select>
          </div>
        </div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            <div>
                <label htmlFor="copyCount" className="block text-sm font-medium text-gray-300 mb-2">
                Nº de Cópias
                </label>
                <input
                id="copyCount"
                type="number"
                value={copyCount}
                onChange={(e) => setCopyCount(Math.max(1, Number(e.target.value)))}
                min="1"
                max="10"
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
            </div>
            <div>
                <label htmlFor="carouselImageCount" className="block text-sm font-medium text-gray-300 mb-2">
                Imagens por Anúncio
                </label>
                <input
                id="carouselImageCount"
                type="number"
                value={carouselImageCount}
                onChange={(e) => setCarouselImageCount(Math.max(1, Number(e.target.value)))}
                min="1"
                max="5"
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
            </div>
            <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Gatilhos Mentais (Opcional)</label>
                <div className="flex flex-wrap gap-2 p-3 bg-gray-700 border border-gray-600 rounded-lg h-full">
                    {availableTriggers.map(trigger => (
                        <button key={trigger} onClick={() => handleTriggerToggle(trigger)} className={`px-3 py-1.5 text-sm rounded-full transition-colors duration-200 ${selectedTriggers.includes(trigger) ? 'bg-indigo-600 text-white font-semibold shadow-md' : 'bg-gray-600 hover:bg-gray-500 text-gray-200'}`}>
                            {trigger}
                        </button>
                    ))}
                </div>
            </div>
        </div>
        <button
          onClick={handleGenerateCopies}
          disabled={isLoadingCopies || !niche}
          className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors duration-300"
        >
          {isLoadingCopies ? <Spinner /> : <SparklesIcon className="w-5 h-5" />}
          {isLoadingCopies ? 'Gerando Cópias...' : 'Gerar Ad Copies'}
        </button>
      </div>

      {generatedAds.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Anúncios Gerados</h2>
          {generatedAds.map((ad, index) => (
            <div key={index} className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col md:flex-row gap-6">
              <div className="flex-1 pr-4">
                <h3 className="font-bold text-indigo-400 mb-4">Ad Copy #{index + 1}</h3>
                <div className="space-y-3 text-sm">
                  {ad.copy.split('→').map((part, partIndex) => {
                      const labels = ['Título (Headline)', 'Conexão / Dor', 'Solução / Benefício', 'Prova / Autoridade', 'Chamada para Ação (CTA)'];
                      if (!part.trim()) return null;
                      return (
                        <div key={partIndex}>
                          <p className="font-semibold text-gray-400 mb-1">{labels[partIndex] || `Parte ${partIndex + 1}`}</p>
                          <p className="text-gray-200 pl-2 border-l-2 border-gray-700 whitespace-pre-wrap">{part.trim()}</p>
                        </div>
                      )
                    })}
                </div>
              </div>
              <div className="md:w-2/5 flex flex-col items-center justify-center">
                {ad.imageUrls.length > 0 ? (
                   <div className="w-full overflow-hidden">
                        <div className="flex overflow-x-auto space-x-4 p-2 -m-2">
                           {ad.imageUrls.map((url, imgIndex) => (
                                <div key={imgIndex} className="relative group w-56 h-56 flex-shrink-0">
                                    <img src={url} alt={`Generated for ad ${index + 1} variation ${imgIndex + 1}`} className="rounded-lg w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                                        <button onClick={() => setModalImage(url)} className="p-2 bg-gray-800 rounded-full text-white hover:bg-indigo-600 transition-colors" title="Zoom">
                                            <ZoomInIcon className="w-5 h-5" />
                                        </button>
                                        <a href={url} download={`ad_image_${niche.replace(/\s+/g, '_')}_${index + 1}_${imgIndex + 1}.png`} className="p-2 bg-gray-800 rounded-full text-white hover:bg-indigo-600 transition-colors" title="Baixar">
                                            <DownloadIcon className="w-5 h-5" />
                                        </a>
                                        <button onClick={() => onSendToAnalyzer(url)} className="p-2 bg-gray-800 rounded-full text-white hover:bg-indigo-600 transition-colors" title="Enviar para Análise">
                                            <SendIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                           ))}
                        </div>
                   </div>
                ) : (
                  <div className="w-full aspect-square bg-gray-700 rounded-lg flex items-center justify-center">
                    <button
                      onClick={() => handleGenerateImages(index, carouselImageCount)}
                      disabled={ad.isGeneratingImage}
                      className="flex items-center gap-2 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-green-800 transition-colors"
                    >
                      {ad.isGeneratingImage ? <Spinner /> : <SparklesIcon className="w-5 h-5" />}
                      {ad.isGeneratingImage ? 'Criando...' : (carouselImageCount > 1 ? `Gerar Carrossel (${carouselImageCount})` : 'Gerar Imagem')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {modalImage && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" onClick={() => setModalImage(null)}>
            <img src={modalImage} alt="Zoomed ad" className="max-w-[90vw] max-h-[90vh] object-contain" onClick={(e) => e.stopPropagation()} />
            <button onClick={() => setModalImage(null)} className="absolute top-4 right-4 text-white text-3xl font-bold p-2 leading-none">&times;</button>
        </div>
      )}
    </div>
  );
};

export default AdCreator;