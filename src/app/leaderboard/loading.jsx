import React from 'react';

export default function LeaderboardLoading() {
  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <div className="h-0.5 w-full bg-[#23211E] overflow-hidden">
        <div className="h-full w-2/5 bg-[#E8A317]" />
      </div>
      <div className="h-14 border-b border-[#2A2723]" />
      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-8 space-y-6">
        <div className="space-y-2">
          <div className="h-7 w-56 bg-[#171614]" />
          <div className="h-4 w-80 bg-[#171614]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-40 bg-[#171614]" />
          <div className="h-40 bg-[#171614]" />
          <div className="h-40 bg-[#171614]" />
        </div>
        <div className="h-72 bg-[#171614]" />
      </main>
    </div>
  );
}
