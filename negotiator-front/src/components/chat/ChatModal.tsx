import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import type { Agent, ChatMessage } from '../../types';
import { AgentAvatar } from '../ui/AgentAvatar';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: Agent;
  onUpdateStrategy: (strategy: Agent['strategy']) => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ isOpen, onClose, agent, onUpdateStrategy }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 초기 메시지 (모달이 열릴 때마다 에이전트 이름 반영하여 리셋)
  useEffect(() => {
    if (isOpen) {
      setMessages([
        {
          id: '1',
          sender: 'agent',
          text: `안녕하세요, ${agent.name}입니다! \n데이터 판매 전략을 수정하시겠어요?`,
          timestamp: new Date(),
          options: [
            { label: '💰 비싸게 팔아줘 (공격적)', value: 'aggressive' },
            { label: '⚖️ 적당하게 팔아줘 (균형)', value: 'balanced' },
            { label: '🛡️ 안전하게 팔아줘 (보수적)', value: 'conservative' },
          ]
        }
      ]);
    }
  }, [isOpen, agent.name]);

  // 스크롤 자동 이동
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]); // Typing 중에도 스크롤

  const handleSend = async (text: string, value?: string) => {
    if (!text.trim()) return;

    // 1. 사용자 메시지 추가
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // 전략 변경 명령인 경우 즉시 반영 (MCP 도입 전 임시 로직)
    if (value) {
      onUpdateStrategy(value as Agent['strategy']);
    }

    try {
      // 2. 대화 컨텍스트 구성
      const conversationHistory = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));
      conversationHistory.push({ role: 'user', content: text });

      // 3. 백엔드 스트리밍 요청
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversationHistory }),
      });

      if (!response.body) throw new Error('No response body');

      // 4. 스트림 읽기 및 실시간 업데이트
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let agentResponseText = '';
      const agentMsgId = (Date.now() + 1).toString();

      // 에이전트 메시지 플레이스홀더 생성
      setMessages(prev => [
        ...prev, 
        { id: agentMsgId, sender: 'agent', text: '', timestamp: new Date() }
      ]);

      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;

        const decodedChunk = decoder.decode(chunk, { stream: true });
        agentResponseText += decodedChunk;

        setMessages(prev => prev.map(msg => 
          msg.id === agentMsgId ? { ...msg, text: agentResponseText } : msg
        ));
      }

    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'agent',
        text: "죄송합니다. 서버 연결에 실패했습니다. API 키를 확인해주세요.",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black z-40"
          />
          
          {/* Modal Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute bottom-0 left-0 right-0 h-[85%] bg-gray-900 rounded-t-3xl z-50 flex flex-col shadow-2xl border-t border-gray-800"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 overflow-hidden">
                   <AgentAvatar appearance={agent.appearance} size={40} />
                </div>
                <div>
                   <h3 className="font-bold text-white">{agent.name}</h3>
                   <span className="text-xs text-primary">Online • Negotiation Mode</span>
                </div>
              </div>
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800">
                <X size={24} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900/50 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div 
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap ${
                      msg.sender === 'user' 
                        ? 'bg-primary text-white rounded-tr-none' 
                        : 'bg-gray-800 text-gray-200 rounded-tl-none border border-gray-700'
                    }`}
                  >
                    {msg.text}
                  </div>
                  
                  {/* Options Chips */}
                  {msg.sender === 'agent' && msg.options && (
                    <div className="flex flex-wrap gap-2 mt-2 animate-fade-in">
                      {msg.options.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => handleSend(opt.label, opt.value)}
                          className="px-3 py-2 bg-gray-800 border border-primary/30 hover:bg-primary/20 hover:border-primary text-primary text-xs rounded-xl transition-colors"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <span className="text-[10px] text-gray-600 mt-1 px-1">
                    {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-center gap-2 text-gray-500 text-xs ml-2">
                   <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div>
                   <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                   <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-150"></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-gray-800/50 border-t border-gray-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend(inputText)}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 bg-gray-900 border border-gray-700 rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
                <button 
                  onClick={() => handleSend(inputText)}
                  disabled={!inputText.trim() || isTyping}
                  className="p-3 bg-primary text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
