import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { ChevronRight, Check } from 'lucide-react';

interface SlideButtonProps {
  amount: number;
  onComplete: () => void;
}

export const SlideButton: React.FC<SlideButtonProps> = ({ amount, onComplete }) => {
  const [isCompleted, setIsCompleted] = useState(false);
  const controls = useAnimation();
  const x = useMotionValue(0);
  const xInput = [-10, 200]; // Drag constraints
  const backgroundOpacity = useTransform(x, [0, 200], [0.5, 1]);
  const handleOpacity = useTransform(x, [150, 200], [1, 0]); // Fade out handle near end

  const handleDragEnd = async () => {
    if (x.get() > 150) {
      // Threshold reached
      setIsCompleted(true);
      await controls.start({ x: 200, opacity: 0 });
      onComplete();
    } else {
      // Reset
      controls.start({ x: 0 });
    }
  };

  if (amount === 0) return null;

  return (
    <div className="w-full max-w-[350px] h-16 relative rounded-full bg-gray-800 overflow-hidden border border-gray-700 shadow-lg mx-auto my-6 select-none">
      {/* Background Track Text */}
      <div className="absolute inset-0 flex items-center justify-center z-0">
        <span className="text-sm font-semibold text-gray-400 animate-pulse">
          {isCompleted ? '수집 완료!' : `밀어서 ${amount} 코인 받기`}
        </span>
      </div>

      {/* Progress Background */}
      <motion.div 
        className="absolute inset-y-0 left-0 bg-primary/20 z-0"
        style={{ width: x, opacity: backgroundOpacity }}
      />

      {/* Draggable Handle */}
      <motion.div
        className="w-14 h-14 bg-primary rounded-full absolute top-1 left-1 z-10 flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(99,102,241,0.5)]"
        drag="x"
        dragConstraints={{ left: 0, right: 280 }}
        dragElastic={0.1}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        animate={controls}
        style={{ x }}
        whileTap={{ scale: 1.1 }}
      >
        {isCompleted ? (
          <Check className="text-white" size={24} />
        ) : (
          <ChevronRight className="text-white" size={28} />
        )}
      </motion.div>
    </div>
  );
};

