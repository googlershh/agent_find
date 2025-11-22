export interface Agent {
  id: string;
  name: string;
  level: number;
  status: 'scanning' | 'negotiating' | 'idle' | 'processing';
  totalEarned: number;
  pendingEarned: number;
  appearance: {
    color: string;
    faceType: 'round' | 'square' | 'robot';
    hairType: 'none' | 'short' | 'long' | 'punk';
    accessory: 'none' | 'glasses' | 'headset';
  };
  strategy: 'aggressive' | 'balanced' | 'conservative'; // 협상 전략 추가
}

export interface Offer {
  id: string;
  buyerName: string;
  context: string;
  price: number;
  timestamp: Date;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Transaction {
  id: string;
  buyerName: string;
  context: string;
  price: number;
  timestamp: Date;
  hash: string;
}

export interface VideoData {
  id: string;
  url: string;
  filename: string;
  size: number;
  uploadedAt: Date;
  status: 'processing' | 'analyzed' | 'sold';
  metadata?: {
    location: string;
    recordedAt: Date;
    duration?: string;
    resolution?: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: Date;
  options?: { label: string; value: string }[]; // 사용자 선택지
}
