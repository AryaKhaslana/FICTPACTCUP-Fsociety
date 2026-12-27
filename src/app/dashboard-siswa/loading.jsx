import React from 'react';

export default function StudentDashboardLoading() {
  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <div className="h-0.5 w-full bg-[#23211E] overflow-hidden">
        <div className="h-full w-2/5 bg-[#E8A317]" />
      </div>
      <div className="h-14 border-b border-[#2A2723]" />
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 space-y-7">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-[#171614]" />
            <div className="h-4 w-72 bg-[#171614]" />
          </div>
          <div className="h-10 w-36 bg-[#23211E]" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#2A2723] border border-[#2A2723]">
          <div className="h-24 bg-[#171614]" />
          <div className="h-24 bg-[#171614]" />
          <div className="h-24 bg-[#171614]" />
          <div className="h-24 bg-[#171614]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <div className="h-44 bg-[#171614]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-56 bg-[#171614]" />
              <div className="h-56 bg-[#171614]" />
            </div>
          </div>
          <div className="lg:col-span-4 space-y-5">
            <div className="h-36 bg-[#171614]" />
            <div className="h-56 bg-[#171614]" />
          </div>
        </div>
      </main>
    </div>
  );
}
