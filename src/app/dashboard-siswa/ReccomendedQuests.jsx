'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

const CATEGORIES = ['Semua', 'UI/UX Design', 'Web Development', 'Desain Grafis', 'Video Editing'];

export default function RecommendedQuests({ questsData = [] }) {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredQuests = questsData.filter((quest) => {
    const qTitle = (quest.title || '').toLowerCase();
    const qDesc = (quest.description || '').toLowerCase();
    const qCat = (quest.category?.name || '').toLowerCase();
    const qCreator = (quest.creator?.username || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      !query || qTitle.includes(query) || qDesc.includes(query) || qCat.includes(query) || qCreator.includes(query);

    const matchesCategory =
      activeCategory === 'Semua' ||
      qCat.includes(activeCategory.split(' ')[0].toLowerCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <section aria-labelledby="recommended-quests-heading" className="w-full flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 id="recommended-quests-heading" className="font-display text-lg font-bold text-[#F2F2F0]">
          Misi Terbuka untuk Anda
        </h2>
        <div className="relative w-full sm:w-56">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A6A096] pointer-events-none" />
          <input
            type="search"
            placeholder="Filter judul atau UMKM..."
            aria-label="Filter misi terbuka"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#171614] border border-[#2A2723] text-sm text-[#F2F2F0] placeholder-[#736E66] pl-9 pr-3 h-9 focus:border-[#E8A317]"
          />
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#F2F2F0] text-[#0E0D0C]'
                  : 'bg-[#171614] text-[#A6A096] hover:text-[#F2F2F0]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filteredQuests.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredQuests.map((quest) => {
            const cover = getQuestCoverImage(quest);
            return (
              <Link
                href={`/quest/${quest.id}`}
                key={quest.id}
                className="group bg-[#171614] hover:bg-[#1E1D1A] transition-colors flex flex-col overflow-hidden"
              >
                <div className="aspect-[4/3] w-full bg-[#23211E] overflow-hidden">
                  <img
                    src={cover}
                    alt={quest.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A6A096]">
                      <span className="truncate">{quest.creator?.username || 'Mitra UMKM'}</span>
                      <span className="shrink-0">{quest.category?.name || 'Umum'}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#F2F2F0] group-hover:text-[#E8A317] transition-colors line-clamp-2">
                      {quest.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#A6A096] leading-relaxed line-clamp-2">
                      {quest.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#2A2723] flex items-center justify-between text-xs">
                    <span className="text-[#A6A096]">Terbuka</span>
                    <span className="font-bold text-[#E8A317] tabular-nums">
                      +{formatXp(quest.rewardXp || 500)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#171614] p-8 text-center">
          <p className="text-sm font-semibold text-[#F2F2F0]">Tidak ada misi yang cocok dengan filter ini</p>
          <p className="mt-1 text-xs text-[#A6A096]">
            Ubah kata kunci pencarian atau pilih kategori &quot;Semua&quot;.
          </p>
          {(activeCategory !== 'Semua' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Semua');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-bold bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      )}
    </section>
  );
}
