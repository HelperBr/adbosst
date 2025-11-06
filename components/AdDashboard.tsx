
import React, { useState } from 'react';
import { AdCampaign, AdPlatform } from '../types';
import { fetchRealAdCampaigns } from '../services/geminiService';
import Spinner from './Spinner';

const PlatformTag: React.FC<{ platform: AdPlatform }> = ({ platform }) => {
  const platformStyles: Record<AdPlatform, string> = {
    Facebook: 'bg-blue-600',
    Google: 'bg-green-600',
    Instagram: 'bg-pink-500',
  };
  const bgColor = platformStyles[platform] || 'bg-gray-500';
  return (
    <span className={`absolute top-3 right-3 text-xs font-bold px-2 py-1 rounded-full text-white ${bgColor}`}>
      {platform}
    </span>
  );
};

const AdCard: React.FC<{ campaign: AdCampaign }> = ({ campaign }) => (
  <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 relative h-full flex flex-col">
    <img src={campaign.imageUrl} alt={campaign.title} className="w-full h-40 object-cover" />
    <PlatformTag platform={campaign.platform} />
    <div className="p-4 flex flex-col flex-grow">
      <h3 className="text-lg font-bold text-white mb-2">{campaign.title}</h3>
      <p className="text-sm text-gray-400 mb-4 h-10 flex-grow">{campaign.copy}</p>
      <div className="flex justify-between items-center text-sm mt-auto pt-4 border-t border-gray-700">
        <div className="flex gap-4">
            <div className="text-center">
                <span className="font-bold text-indigo-400">{campaign.ctr}%</span>
                <p className="text-gray-500 text-xs">CTR</p>
            </div>
            <div className="text-center">
                <span className="font-bold text-indigo-400">${campaign.cpc.toFixed(2)}</span>
                <p className="text-gray-500 text-xs">CPC</p>
            </div>
        </div>
        {campaign.campaignUrl && (
            <a href={campaign.campaignUrl} target="_blank" rel="noopener noreferrer" title="Ver campanha" className="flex items-center gap-1 text-xs text-indigo-400 hover:underline">
                Ver Campanha
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
            </a>
        )}
      </div>
    </div>
  </div>
);

const SkeletonCard: React.FC = () => (
  <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden animate-pulse">
    <div className="w-full h-40 bg-gray-700"></div>
    <div className="p-4">
      <div className="h-6 bg-gray-700 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-700 rounded w-5/6 mb-4"></div>
      <div className="flex justify-between items-center">
        <div className="h-8 bg-gray-700 rounded w-1/4"></div>
        <div className="h-8 bg-gray-700 rounded w-1/4"></div>
        <div className="h-8 bg-gray-700 rounded w-1/4"></div>
      </div>
    </div>
  </div>
);

const COUNTRIES = [
    "Brazil", "United States", "Portugal", "Spain", "Argentina", "Canada", "Mexico", "United Kingdom", "France", "Germany", "Italy", "Japan", "China", "Australia", "India" 
];

const AdDashboard: React.FC = () => {
  const [nicheQuery, setNicheQuery] = useState('');
  const [country, setCountry] = useState('Brazil');
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!nicheQuery) {
        setError("Por favor, insira um nicho para pesquisar.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setCampaigns([]);
    try {
        const result = await fetchRealAdCampaigns(nicheQuery, country);
        if(result.campaigns.length === 0){
            setError("Nenhuma campanha encontrada para este nicho. Tente uma busca mais ampla.");
        }
        setCampaigns(result.campaigns);
    } catch (e) {
        setError(e instanceof Error ? e.message : 'Ocorreu um erro desconhecido.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-4xl font-bold mb-2">Ad Dashboard</h1>
      <p className="text-gray-400 mb-8">Encontre e analise anúncios reais do seu nicho.</p>

      <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2">
                <label htmlFor="niche" className="block text-sm font-medium text-gray-300 mb-2">
                    Nicho de Mercado
                </label>
                <input
                    id="niche"
                    type="text"
                    value={nicheQuery}
                    onChange={(e) => setNicheQuery(e.target.value)}
                    placeholder="Ex: Cafeteria gourmet"
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
            </div>
            <div>
                 <label htmlFor="country" className="block text-sm font-medium text-gray-300 mb-2">
                    País
                </label>
                <select 
                    id="country" 
                    value={country} 
                    onChange={e => setCountry(e.target.value)}
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800 transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? <Spinner /> :  'Buscar Anúncios'}
          </button>
        </div>
      </div>
        {error && <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
            <strong className="font-bold">Oops! </strong>
            <span className="block sm:inline">{error}</span>
        </div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          : campaigns.map((campaign) => (
              <AdCard key={campaign.id} campaign={campaign} />
            ))}
      </div>
    </div>
  );
};

// FIX: Added default export to resolve module import error.
export default AdDashboard;
