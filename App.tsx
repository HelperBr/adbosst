import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import AdDashboard from './components/AdDashboard';
import AdCreator from './components/AdCreator';
import ImageAnalyzer from './components/ImageAnalyzer';
import Chatbot from './components/Chatbot';
import { AppView } from './types';

const App: React.FC = () => {
  const [activeView, _setActiveView] = useState<AppView>('dashboard');
  const [imageToAnalyze, setImageToAnalyze] = useState<File | null>(null);

  const setActiveView = (view: AppView) => {
    if (activeView === 'analyzer' && view !== 'analyzer') {
      setImageToAnalyze(null); // Clear image when leaving analyzer
    }
    _setActiveView(view);
  };

  const handleSendToAnalyzer = async (base64Image: string) => {
    if (!base64Image) return;
    try {
      const response = await fetch(base64Image);
      const blob = await response.blob();
      const file = new File([blob], `analyzed-image.${blob.type.split('/')[1] || 'png'}`, { type: blob.type });
      setImageToAnalyze(file);
      setActiveView('analyzer');
    } catch (error) {
      console.error("Error converting base64 to File:", error);
    }
  };


  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <AdDashboard />;
      case 'creator':
        return <AdCreator onSendToAnalyzer={handleSendToAnalyzer} />;
      case 'analyzer':
        return <ImageAnalyzer initialImage={imageToAnalyze} />;
      case 'chatbot':
        return <Chatbot />;
      default:
        return <AdDashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 ml-64 h-screen">
        {renderActiveView()}
      </main>
    </div>
  );
};

export default App;