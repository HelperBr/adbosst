export type AdPlatform = 'Facebook' | 'Google' | 'Instagram';

export interface AdCampaign {
  id: number;
  platform: AdPlatform;
  title: string;
  niche: string;
  ctr: number;
  cpc: number;
  imageUrl: string;
  copy: string;
  campaignUrl?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type AppView = 'dashboard' | 'creator' | 'analyzer' | 'chatbot';