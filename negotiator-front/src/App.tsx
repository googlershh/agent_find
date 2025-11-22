import { useState, useEffect } from 'react';
import { MobileLayout } from './components/layout/MobileLayout';
import { Dashboard } from './pages/Dashboard';
import { DataPage } from './pages/DataPage';
import { SettingsPage } from './pages/SettingsPage'; // Updated import
import { Wallet } from './pages/Placeholders';
import { ChatModal } from './components/chat/ChatModal';
import type { Agent, Transaction, VideoData } from './types';

// Mock Data Generators
const BUYERS = ['Starbucks Analytics', 'Nike Consumer Insight', 'Seoul Metro Data', 'GS25 Retail AI', 'Tesla Autopilot Team'];
const CONTEXTS = ['Coffee drinking gesture', 'Walking pattern analysis', 'Subway crowd density', 'Convenience store entry', 'Street crossing behavior'];
const LOCATIONS = ['Gangnam-gu, Seoul', 'Youido, Seoul', 'Pangyo Tech Valley', 'Hongdae Street', 'Incheon Airport'];

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'wallet' | 'data' | 'settings'>('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Global State with Appearance
  const [agent, setAgent] = useState<Agent>({
    id: 'agent-x402',
    name: 'Neo-1',
    level: 4,
    status: 'scanning',
    totalEarned: 12500,
    pendingEarned: 0,
    strategy: 'balanced', // Default strategy
    appearance: {
      color: 'blue',
      faceType: 'round',
      hairType: 'short',
      accessory: 'none'
    }
  });

  const [pendingAmount, setPendingAmount] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 't1', buyerName: 'Samsung Research', context: 'Smartphone usage pattern', price: 120, timestamp: new Date(Date.now() - 1000 * 60 * 5), hash: '0x...' },
    { id: 't2', buyerName: 'Local Gov Safety', context: 'Crosswalk traffic', price: 80, timestamp: new Date(Date.now() - 1000 * 60 * 30), hash: '0x...' },
  ]);

  // Video State (Lifted up)
  const [videos, setVideos] = useState<VideoData[]>([]);

  const handleUpdateAgent = (updated: Partial<Agent>) => {
    setAgent(prev => ({ ...prev, ...updated }));
  };

  const handleUpdateStrategy = (strategy: Agent['strategy']) => {
    setAgent(prev => ({ ...prev, strategy }));
  };

  const handleUploadVideo = (file: File) => {
    const mockLocation = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    const mockDate = new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24);

    const newVideo: VideoData = {
      id: Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file),
      filename: file.name,
      size: file.size,
      uploadedAt: new Date(),
      status: 'processing',
      metadata: {
        location: mockLocation,
        recordedAt: mockDate,
        resolution: '1080p'
      }
    };

    setVideos(prev => [newVideo, ...prev]);

    setTimeout(() => {
      setVideos(prev => prev.map(v => 
        v.id === newVideo.id 
          ? { ...v, status: 'analyzed' }
          : v
      ));
    }, 2000);
  };

  // Simulation Effect
  useEffect(() => {
    const interval = setInterval(() => {
      setAgent(prev => ({
        ...prev,
        status: Math.random() > 0.5 ? 'negotiating' : 'scanning'
      }));

      if (Math.random() > 0.7) {
        const newEarnings = Math.floor(Math.random() * 50) + 10; 
        setPendingAmount(prev => prev + newEarnings);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleCollect = () => {
    if (pendingAmount === 0) return;

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      buyerName: BUYERS[Math.floor(Math.random() * BUYERS.length)],
      context: CONTEXTS[Math.floor(Math.random() * CONTEXTS.length)],
      price: pendingAmount,
      timestamp: new Date(),
      hash: `0x${Math.random().toString(16).substr(2, 10)}...`
    };

    setAgent(prev => ({
      ...prev,
      totalEarned: prev.totalEarned + pendingAmount,
      pendingEarned: 0
    }));
    
    setTransactions(prev => [newTx, ...prev]);
    setPendingAmount(0);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard 
            agent={agent} 
            pendingAmount={pendingAmount} 
            onCollect={handleCollect}
            recentTransactions={transactions}
            onOpenChat={() => setIsChatOpen(true)}
          />
        );
      case 'wallet': return <Wallet />;
      case 'data': 
        return <DataPage videos={videos} onUpload={handleUploadVideo} />;
      case 'settings': 
        return <SettingsPage agent={agent} onUpdateAgent={handleUpdateAgent} />;
      default: return <Dashboard agent={agent} pendingAmount={pendingAmount} onCollect={handleCollect} recentTransactions={transactions} onOpenChat={() => setIsChatOpen(true)} />;
    }
  };

  return (
    <MobileLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
      <ChatModal 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        agent={agent}
        onUpdateStrategy={handleUpdateStrategy}
      />
    </MobileLayout>
  );
}

export default App;
