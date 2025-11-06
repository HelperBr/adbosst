import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { chatWithBot } from '../services/geminiService';
import Spinner from './Spinner';

const supportedLanguages: { [key: string]: string } = {
  'Português': 'Portuguese',
  'English': 'English',
  'Español': 'Spanish',
  'Français': 'French',
  'Deutsch': 'German'
};

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Olá! Sou seu assistente de IA. Como posso ajudar com suas campanhas de anúncios hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('Português');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const response = await chatWithBot(messages, input, supportedLanguages[language]);
    const modelMessage: ChatMessage = { role: 'model', text: response };
    setMessages(prev => [...prev, modelMessage]);
    setIsLoading(false);
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <h1 className="text-4xl font-bold mb-2">AI Chatbot</h1>
      <p className="text-gray-400 mb-8">Ask me anything about marketing, ad creation, or performance analysis.</p>

      <div className="flex-grow bg-gray-800 rounded-lg shadow-lg flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center gap-4">
            <label htmlFor="language-select" className="text-sm font-medium text-gray-300">
                Idioma da Resposta:
            </label>
            <select 
                id="language-select" 
                value={language} 
                onChange={e => setLanguage(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded-lg text-sm p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
                {Object.keys(supportedLanguages).map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
        </div>
        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex-shrink-0 flex items-center justify-center text-sm font-bold">AI</div>
              )}
              <div className={`max-w-md p-3 rounded-lg ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-700 text-gray-200'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex-shrink-0 flex items-center justify-center text-sm font-bold">AI</div>
              <div className="max-w-md p-3 rounded-lg bg-gray-700 text-gray-200">
                <Spinner />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="p-4 border-t border-gray-700">
          <form onSubmit={handleSend} className="flex items-center gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua mensagem..."
              className="flex-1 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-indigo-600 text-white font-bold p-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" transform="rotate(90)">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;