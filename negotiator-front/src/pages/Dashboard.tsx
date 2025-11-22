import React from 'react';
import type { Agent, Transaction } from '../types';
import { SlideButton } from '../components/ui/SlideButton';
import { AgentAvatar } from '../components/ui/AgentAvatar';
import { Video, Wifi, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardProps {
  agent: Agent;
  pendingAmount: number;
  onCollect: () => void;
  recentTransactions: Transaction[];
  onOpenChat: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  agent, 
  pendingAmount, 
  onCollect,
  recentTransactions,
  onOpenChat
}) => {
  return (
    <div className="flex flex-col gap-6">
      {/* Header Section */}
      <div className="flex flex-col items-center justify-center pt-8 pb-4">
        <span className="text-gray-400 text-sm font-medium mb-1">현재 보유 자산</span>
        <h1 className="text-4xl font-bold text-white tracking-tight flex items-baseline gap-1">
          {agent.totalEarned.toLocaleString()} <span className="text-lg text-primary font-normal">AST</span>
        </h1>
      </div>

      {/* Agent Status Card */}
      <div 
        onClick={onOpenChat}
        className="bg-surface rounded-2xl p-5 border border-gray-700 shadow-lg relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform hover:border-primary/50 group"
      >
        {/* Background Deco */}
        <div className="absolute -right-4 -top-4 opacity-10 rotate-12 pointer-events-none">
           <AgentAvatar appearance={agent.appearance} size={150} />
        </div>
        
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-gray-900 border-2 border-gray-700 overflow-hidden relative`}>
              <AgentAvatar appearance={agent.appearance} size={60} />
              {agent.status === 'negotiating' && (
                <span className="absolute inset-0 rounded-full ring-2 ring-yellow-500 animate-ping opacity-75"></span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">{agent.name}</h3>
              <p className="text-xs text-gray-400">Level {agent.level} Negotiator</p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-gray-800 border border-gray-700 text-xs font-mono flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${agent.status === 'negotiating' ? 'bg-yellow-500 animate-ping' : 'bg-green-500 animate-pulse'}`}></span>
            {agent.status === 'negotiating' ? 'NEGOTIATING' : 'SCANNING'}
          </div>
        </div>

        <div className="space-y-2 relative z-10">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">처리 성능</span>
            <span className="text-white font-medium">24 TOPS</span>
          </div>
          <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[75%] rounded-full"></div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 text-right">x402 Protocol Active • Secure Channel</p>
        </div>
      </div>

      {/* Slide Action Area */}
      <div className="py-2 min-h-[100px]">
        <AnimatePresence>
          {pendingAmount > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <SlideButton amount={pendingAmount} onComplete={onCollect} />
            </motion.div>
          ) : (
             <div className="flex flex-col items-center justify-center h-16 text-gray-600 gap-2">
                <Wifi size={20} className="animate-pulse" />
                <span className="text-xs">새로운 거래를 탐색 중입니다...</span>
             </div>
          )}
        </AnimatePresence>
      </div>

      {/* Recent Activities Feed */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="font-bold text-gray-200">최근 수익 활동</h3>
          <span className="text-xs text-primary cursor-pointer">전체보기</span>
        </div>
        
        <div className="space-y-3">
          {recentTransactions.map((tx) => (
            <motion.div 
              key={tx.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface/50 p-3 rounded-xl border border-gray-800 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 shrink-0">
                <Video size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-sm font-semibold text-white truncate pr-2">{tx.buyerName}</span>
                  <span className="text-xs font-mono text-gray-500">{tx.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <p className="text-xs text-gray-400 truncate">{tx.context}</p>
              </div>
              <div className="flex items-center gap-1 text-secondary font-bold text-sm">
                <Zap size={12} fill="currentColor" />
                +{tx.price}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
