'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

const CATEGORIES = ['Semua', 'UI/UX Design', 'Web Development', 'Desain Grafis', 'Video Editing'];

export default function QuestListClient({ initialQuests = [], initialSearch = '' }) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  const categoryCounts = useMemo(() => {
    const counts = { Semua: initialQuests.length };
    for (const cat of CATEGORIES.slice(1)) {
      const key = cat.split(' ')[0].toLowerCase();
      counts[cat] = initialQuests.filter((q) => (q.category || '').toLowerCase().includes(key)).length;
    }
    return counts;
  }, [initialQuests]);

  const filteredQuests = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return initialQuests.filter((quest) => {
      const matchSearch =
        !query ||
        (quest.title || '').toLowerCase().includes(query) ||
        (quest.description || '').toLowerCase().includes(query) ||
        (quest.company || '').toLowerCase().includes(query) ||
        (quest.category || '').toLowerCase().includes(query);

      const matchCategory =
        selectedCategory === 'Semua' ||
        (quest.category || '').toLowerCase().includes(selectedCategory.split(' ')[0].toLowerCase());

      return matchSearch && matchCategory;
    });
  }, [initialQuests, searchQuery, selectedCategory]);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Count Cards That Filter (taste-skill app list pattern) */}
      <div
        role="group"
        aria-label="Filter kategori misi"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(cat)}
              className={`p-3.5 text-left transition-colors cursor-pointer border ${
                active
                  ? 'bg-[#231D12] border-[#E8A317]'
                  : 'bg-[#171614] border-transparent hover:bg-[#1E1D1A]'
              }`}
            >
              <span className="block text-xs text-[#A6A096] truncate">{cat}</span>
              <span className="mt-1 block font-display text-lg font-semibold text-[#F2F2F0] tabular-nums">
                {categoryCounts[cat] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A6A096] pointer-events-none" />
          <input
            type="search"
            placeholder="Cari judul misi, usaha, atau bidang..."
            aria-label="Cari misi"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#171614] border border-[#2A2723] text-sm text-[#F2F2F0] placeholder-[#736E66] pl-10 pr-4 h-10 focus:border-[#E8A317]"
          />
        </div>
        <p className="text-xs text-[#A6A096] tabular-nums">
          Menampilkan {filteredQuests.length} dari {initialQuests.length} misi terbuka
        </p>
      </div>

      {/* Quest Grid */}
      {filteredQuests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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

                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A6A096]">
                      <span className="truncate font-medium text-[#D6CFC2]">{quest.company}</span>
                      <span className="shrink-0">{quest.category}</span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-[#F2F2F0] group-hover:text-[#E8A317] transition-colors line-clamp-2 leading-snug">
                      {quest.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#A6A096] line-clamp-3 leading-relaxed">
                      {quest.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-[#2A2723] flex items-center justify-between text-xs">
                    <span className="text-[#A6A096] truncate">{quest.lokasi}</span>
                    <span className="font-bold text-[#E8A317] tabular-nums shrink-0">
                      +{formatXp(quest.rewardXp)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#171614] p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#F2F2F0]">
            Belum ada misi yang sesuai filter
          </h2>
          <p className="mt-1.5 text-sm text-[#A6A096] max-w-md mx-auto">
            Coba hapus kata kunci pencarian atau pilih kategori lain untuk melihat misi yang tersedia.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="mt-5 px-5 py-2.5 text-sm font-bold bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] cursor-pointer"
          >
            Tampilkan Semua Misi
          </button>
        </div>
      )}
    </div>
  );
}
