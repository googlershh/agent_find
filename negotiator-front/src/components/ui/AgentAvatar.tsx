import React from 'react';
import type { Agent } from '../../types';

interface AgentAvatarProps {
  appearance: Agent['appearance'];
  size?: number;
  className?: string;
}

export const AgentAvatar: React.FC<AgentAvatarProps> = ({ appearance, size = 100, className = "" }) => {
  const { color, faceType, hairType, accessory } = appearance;

  // Colors mapping
  const colors: Record<string, string> = {
    blue: '#6366f1', // Indigo
    green: '#10b981', // Emerald
    purple: '#a855f7', // Purple
    orange: '#f97316', // Orange
  };

  const themeColor = colors[color] || colors.blue;

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      className={`drop-shadow-xl ${className}`}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <style>
        {`
          @keyframes blink {
            0%, 90%, 100% { transform: scaleY(1); }
            95% { transform: scaleY(0.1); }
          }
          .eye-blink {
            animation: blink 4s infinite;
            transform-origin: center;
          }
        `}
      </style>

      {/* Background Aura */}
      <circle cx="50" cy="50" r="45" fill={themeColor} fillOpacity="0.2" className="animate-pulse" />
      
      {/* Face Shape */}
      {faceType === 'round' && (
        <circle cx="50" cy="50" r="30" fill="#1e293b" stroke={themeColor} strokeWidth="3" />
      )}
      {faceType === 'square' && (
        <rect x="20" y="20" width="60" height="60" rx="10" fill="#1e293b" stroke={themeColor} strokeWidth="3" />
      )}
      {faceType === 'robot' && (
         <path d="M20 30 L30 20 L70 20 L80 30 L80 80 L20 80 Z" fill="#1e293b" stroke={themeColor} strokeWidth="3" />
      )}

      {/* Eyes (Blinking) */}
      <g fill={themeColor} className="eye-blink">
        <circle cx="35" cy="45" r="4" />
        <circle cx="65" cy="45" r="4" />
      </g>
      
      {/* Mouth */}
      <path d="M35 65 Q50 75 65 65" stroke="white" strokeWidth="2" strokeLinecap="round" />

      {/* Hair */}
      {hairType === 'short' && (
        <path d="M20 40 Q20 10 50 10 Q80 10 80 40" stroke={themeColor} strokeWidth="4" fill="none" />
      )}
      {hairType === 'long' && (
        <path d="M15 50 Q15 10 50 10 Q85 10 85 50 L85 80 L15 80 Z" fill={themeColor} fillOpacity="0.3" />
      )}
      {hairType === 'punk' && (
        <path d="M50 10 L40 30 L50 25 L60 30 Z" fill={themeColor} stroke="white" strokeWidth="1" />
      )}

      {/* Accessories */}
      {accessory === 'glasses' && (
        <g stroke="white" strokeWidth="1.5" fill={themeColor} fillOpacity="0.3">
          <circle cx="35" cy="45" r="8" />
          <circle cx="65" cy="45" r="8" />
          <line x1="43" y1="45" x2="57" y2="45" />
        </g>
      )}
      {accessory === 'headset' && (
        <g>
          <path d="M15 50 Q15 0 50 0 Q85 0 85 50" stroke="#333" strokeWidth="4" fill="none" />
          <circle cx="15" cy="50" r="5" fill="#333" />
        </g>
      )}

    </svg>
  );
};
