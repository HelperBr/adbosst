
import React from 'react';
import { AppView } from '../types';
import { DashboardIcon, CreatorIcon, AnalyzerIcon, ChatbotIcon, SparklesIcon } from './IconComponents';

interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const NavItem: React.FC<{
  view: AppView;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  icon: React.ReactNode;
  label: string;
}> = ({ view, activeView, setActiveView, icon, label }) => {
  const isActive = activeView === view;
  return (
    <button
      onClick={() => setActiveView(view)}
      className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-indigo-600 text-white shadow-lg'
          : 'text-gray-400 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {icon}
      <span className="ml-4">{label}</span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  return (
    <div className="w-64 bg-gray-800 p-4 flex flex-col h-full fixed top-0 left-0">
      <div className="flex items-center mb-8 px-2">
        <SparklesIcon className="w-8 h-8 text-indigo-400" />
        <h1 className="text-xl font-bold ml-3">AdBoost AI</h1>
      </div>
      <nav className="flex-grow space-y-2">
        <NavItem 
          view="dashboard" 
          activeView={activeView} 
          setActiveView={setActiveView} 
          icon={<DashboardIcon className="w-6 h-6" />} 
          label="Ad Dashboard" 
        />
        <NavItem 
          view="creator" 
          activeView={activeView} 
          setActiveView={setActiveView} 
          icon={<CreatorIcon className="w-6 h-6" />} 
          label="Ad Creator" 
        />
        <NavItem 
          view="analyzer" 
          activeView={activeView} 
          setActiveView={setActiveView} 
          icon={<AnalyzerIcon className="w-6 h-6" />} 
          label="Image Analyzer" 
        />
        <NavItem 
          view="chatbot" 
          activeView={activeView} 
          setActiveView={setActiveView} 
          icon={<ChatbotIcon className="w-6 h-6" />} 
          label="AI Chatbot" 
        />
      </nav>
      <div className="mt-auto text-center text-xs text-gray-500">
        <p>&copy; 2024 AdBoost AI</p>
        <p>Your AI-Powered Ad Assistant</p>
      </div>
    </div>
  );
};

export default Sidebar;
