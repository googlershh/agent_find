import React from 'react';

export const Wallet = () => (
  <div className="flex flex-col items-center justify-center h-full text-gray-500">
    <h2 className="text-xl font-bold text-white mb-2">지갑</h2>
    <p className="text-sm">거래 내역 및 인출 기능 준비 중</p>
  </div>
);

export const Market = () => (
  <div className="flex flex-col items-center justify-center h-full text-gray-500">
    <h2 className="text-xl font-bold text-white mb-2">데이터 마켓</h2>
    <p className="text-sm">현재 수요가 높은 영상 키워드:</p>
    <div className="flex gap-2 mt-4">
      <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-xs">#Coffee</span>
      <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-xs">#Subway</span>
    </div>
  </div>
);

export const Settings = () => (
  <div className="flex flex-col items-center justify-center h-full text-gray-500">
    <h2 className="text-xl font-bold text-white mb-2">에이전트 설정</h2>
    <p className="text-sm">프라이버시 및 협상 전략 설정</p>
  </div>
);

