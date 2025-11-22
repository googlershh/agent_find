import React, { useRef, useState } from 'react';
import { Upload, FileVideo, CheckCircle, Play, MapPin, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { VideoData } from '../types';

interface DataPageProps {
  videos: VideoData[];
  onUpload: (file: File) => void;
}

export const DataPage: React.FC<DataPageProps> = ({ videos, onUpload }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    // Simulate upload delay for UI feedback
    setTimeout(() => {
      onUpload(file);
      setIsUploading(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">내 데이터</h2>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-primary/20"
          disabled={isUploading}
        >
          {isUploading ? (
            <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
          ) : (
            <Upload size={16} />
          )}
          업로드
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="video/*" 
          onChange={handleFileSelect}
        />
      </div>

      {/* Uploaded List */}
      <div className="flex-1 space-y-4 pb-20">
        <AnimatePresence>
          {videos.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-gray-500 border-2 border-dashed border-gray-700 rounded-2xl"
            >
              <FileVideo size={48} className="mb-2 opacity-50" />
              <p className="text-sm">업로드된 영상이 없습니다.</p>
              <p className="text-xs text-gray-600 mt-1">일상 영상을 올려 수익화하세요.</p>
            </motion.div>
          )}

          {videos.map((video) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface rounded-xl p-4 border border-gray-700 overflow-hidden relative"
            >
              <div className="flex gap-4">
                {/* Thumbnail Preview (Video) */}
                <div className="w-24 h-24 bg-black rounded-lg overflow-hidden shrink-0 relative group cursor-pointer">
                  <video 
                    src={video.url} 
                    className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Play size={24} className="text-white/80" fill="currentColor" />
                  </div>
                </div>

                {/* Info & Metadata */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start">
                       <h3 className="font-semibold text-white truncate text-sm mb-1">{video.filename}</h3>
                       <StatusBadge status={video.status} />
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <MapPin size={10} />
                        <span>{video.metadata?.location || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={10} />
                        <span>{video.metadata?.recordedAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                     <span className="text-[10px] text-gray-500 bg-gray-800/50 px-2 py-1 rounded">
                       {video.metadata?.resolution || 'HD'} • {(video.size / (1024 * 1024)).toFixed(1)} MB
                     </span>
                     {video.status === 'processing' && (
                        <span className="text-[10px] text-primary animate-pulse">메타데이터 추출 중...</span>
                     )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: VideoData['status'] }) => {
  switch (status) {
    case 'processing':
      return <div className="w-2 h-2 rounded-full bg-yellow-500 animate-ping" />;
    case 'analyzed':
      return <CheckCircle size={14} className="text-secondary" />;
    case 'sold':
      return <span className="text-[10px] font-bold text-secondary">SOLD</span>;
    default:
      return null;
  }
};
