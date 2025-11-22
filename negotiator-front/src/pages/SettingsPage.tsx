import React, { useState } from 'react';
import type { Agent } from '../types';
import { AgentAvatar } from '../components/ui/AgentAvatar';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { motion } from 'framer-motion';

interface SettingsPageProps {
  agent: Agent;
  onUpdateAgent: (updated: Partial<Agent>) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ agent, onUpdateAgent }) => {
  // Local state for editing before save
  const [appearance, setAppearance] = useState(agent.appearance);
  const [name, setName] = useState(agent.name);

  const colors = ['blue', 'green', 'purple', 'orange'];
  const faces: Agent['appearance']['faceType'][] = ['round', 'square', 'robot'];
  const hairs: Agent['appearance']['hairType'][] = ['none', 'short', 'long', 'punk'];
  const accessories: Agent['appearance']['accessory'][] = ['none', 'glasses', 'headset'];

  const handleSave = () => {
    onUpdateAgent({ name, appearance });
    // Visual feedback needed?
  };

  // Helper for cycler
  const cycle = <T extends string>(current: T, options: T[], dir: 1 | -1) => {
    const idx = options.indexOf(current);
    let newIdx = idx + dir;
    if (newIdx < 0) newIdx = options.length - 1;
    if (newIdx >= options.length) newIdx = 0;
    return options[newIdx];
  };

  return (
    <div className="flex flex-col h-full p-2">
      <h2 className="text-2xl font-bold text-white mb-6 px-2">에이전트 커스터마이징</h2>

      {/* Preview Area */}
      <div className="flex flex-col items-center justify-center py-8 bg-gradient-to-b from-gray-800/50 to-transparent rounded-3xl mb-6 border border-white/5">
        <motion.div
          key={JSON.stringify(appearance)} // Re-animate on change
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <AgentAvatar appearance={appearance} size={180} />
        </motion.div>
        
        <div className="mt-6 w-full px-10">
           <input 
             type="text" 
             value={name} 
             onChange={(e) => setName(e.target.value)}
             className="w-full bg-transparent border-b border-gray-600 text-center text-xl font-bold text-white focus:outline-none focus:border-primary py-1"
             placeholder="에이전트 이름"
           />
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-6 px-4">
        
        <ControlRow 
          label="색상 테마" 
          value={appearance.color} 
          onPrev={() => setAppearance({ ...appearance, color: cycle(appearance.color, colors, -1) })}
          onNext={() => setAppearance({ ...appearance, color: cycle(appearance.color, colors, 1) })}
        >
          <div className={`w-6 h-6 rounded-full`} style={{ backgroundColor: appearance.color === 'blue' ? '#6366f1' : appearance.color === 'green' ? '#10b981' : appearance.color === 'purple' ? '#a855f7' : '#f97316' }}></div>
        </ControlRow>

        <ControlRow 
          label="얼굴 형태" 
          value={appearance.faceType} 
          onPrev={() => setAppearance({ ...appearance, faceType: cycle(appearance.faceType, faces, -1) })}
          onNext={() => setAppearance({ ...appearance, faceType: cycle(appearance.faceType, faces, 1) })}
        />

        <ControlRow 
          label="헤어 스타일" 
          value={appearance.hairType} 
          onPrev={() => setAppearance({ ...appearance, hairType: cycle(appearance.hairType, hairs, -1) })}
          onNext={() => setAppearance({ ...appearance, hairType: cycle(appearance.hairType, hairs, 1) })}
        />

        <ControlRow 
          label="액세서리" 
          value={appearance.accessory} 
          onPrev={() => setAppearance({ ...appearance, accessory: cycle(appearance.accessory, accessories, -1) })}
          onNext={() => setAppearance({ ...appearance, accessory: cycle(appearance.accessory, accessories, 1) })}
        />

      </div>

      <div className="mt-auto pt-8 pb-20 flex justify-center">
        <button 
          onClick={handleSave}
          className="bg-primary text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/30 active:scale-95 transition-transform flex items-center gap-2"
        >
          <Save size={20} />
          저장하기
        </button>
      </div>
    </div>
  );
};

const ControlRow = ({ label, value, onPrev, onNext, children }: any) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-400 font-medium">{label}</span>
    <div className="flex items-center gap-3 bg-gray-800 rounded-full p-1 px-2">
      <button onClick={onPrev} className="p-1 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white"><ChevronLeft size={20} /></button>
      <div className="w-24 text-center font-mono text-sm flex items-center justify-center gap-2">
        {children}
        <span className="capitalize">{value}</span>
      </div>
      <button onClick={onNext} className="p-1 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white"><ChevronRight size={20} /></button>
    </div>
  </div>
);

