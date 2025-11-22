import React from 'react';
import { Home, Wallet, Settings, FileVideo } from 'lucide-react';
import { clsx } from 'clsx';

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'wallet' | 'data' | 'settings';
  onTabChange: (tab: 'home' | 'wallet' | 'data' | 'settings') => void;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="min-h-screen w-full bg-gray-900 flex justify-center items-center">
      {/* Mobile Container */}
      <div className="w-full max-w-[430px] h-[100dvh] bg-dark text-white relative overflow-hidden flex flex-col shadow-2xl sm:h-[90vh] sm:rounded-3xl sm:border-4 sm:border-gray-800">
        
        {/* Top Status Bar Area (Visual only) */}
        <div className="h-12 w-full bg-dark/90 backdrop-blur-md flex items-center justify-between px-6 absolute top-0 z-20 border-b border-gray-800">
          <span className="font-bold text-lg tracking-tighter text-primary">AgentKit</span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs text-gray-400">Live</span>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto pt-14 pb-20 px-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
          {children}
        </main>

        {/* Bottom Navigation */}
        <nav className="h-16 w-full bg-surface/90 backdrop-blur-lg absolute bottom-0 z-20 border-t border-gray-700 flex justify-around items-center px-2">
          <NavButton 
            icon={<Home size={24} />} 
            label="홈" 
            active={activeTab === 'home'} 
            onClick={() => onTabChange('home')} 
          />
          <NavButton 
            icon={<FileVideo size={24} />} 
            label="내 데이터" 
            active={activeTab === 'data'} 
            onClick={() => onTabChange('data')} 
          />
          <NavButton 
            icon={<Wallet size={24} />} 
            label="지갑" 
            active={activeTab === 'wallet'} 
            onClick={() => onTabChange('wallet')} 
          />
          <NavButton 
            icon={<Settings size={24} />} 
            label="설정" 
            active={activeTab === 'settings'} 
            onClick={() => onTabChange('settings')} 
          />
        </nav>
      </div>
    </div>
  );
};

const NavButton: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({
  icon,
  label,
  active,
  onClick,
}) => (
  <button 
    onClick={onClick}
    className={clsx(
      "flex flex-col items-center justify-center w-16 h-full transition-colors duration-200",
      active ? "text-primary" : "text-gray-500 hover:text-gray-300"
    )}
  >
    <div className={clsx("mb-1 transition-transform", active && "scale-110")}>{icon}</div>
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);
