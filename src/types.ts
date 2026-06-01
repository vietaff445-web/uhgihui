export type ActiveTab = 
  | 'home' 
  | 'video-agent' 
  | 'video-avatar' 
  | 'avatar' 
  | 'voice-cloning' 
  | 'image-video'
  | 'library' 
  | 'billing';

export interface AvatarPreset {
  id: string;
  name: string;
  emoji: string;
  role: string;
  avatarType: 'preset' | 'custom';
  description?: string;
}

export interface VoiceItem {
  id: string;
  name: string;
  type: string; // 'Warm' | 'Friendly' | 'Energetic' | 'Professional'
  gender: 'male' | 'female' | 'neural';
  category: 'prebuilt' | 'cloned';
  accent: string;
  sampleUrl?: string;
  isCustom?: boolean;
}

export interface BackgroundStyle {
  scene: 'studio' | 'cyberpunk' | 'forest' | 'minimalist' | 'tech_lab';
  lighting: 'cinematic' | 'warm' | 'neon' | 'soft' | 'dramatic';
  outfit: 'professional' | 'casual' | 'futuristic' | 'creative';
}

export interface LibraryItem {
  id: string;
  type: 'video' | 'audio' | 'avatar';
  title: string;
  description: string;
  date: string;
  avatarId?: string;
  avatarName?: string;
  avatarEmoji?: string;
  voiceName?: string;
  script?: string;
  duration: string;
  mediaUrl?: string; // local blob URL or fake generated item
  status: 'rendering' | 'ready' | 'failed';
  settings?: any;
}

export interface BillingSettings {
  plan: string;
  credits: number;
  maxCredits: number;
  paymentMethod: string;
  nextRenewal: string;
}
