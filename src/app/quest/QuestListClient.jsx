"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

export default function QuestListClient({ initialQuests = [], initialSearch = '' }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  const categories = useMemo(() => {
    const names = new Set(['All']);
    initialQuests.forEach((q) => {
      const cat = typeof q.category === 'string' ? q.category : q.category?.name;
      if (cat) names.add(cat);
    });
    return Array.from(names);
  }, [initialQuests]);

  const filteredQuests = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return initialQuests.filter((quest) => {
      const company = quest.company || quest.creator?.username || '';
      const category = typeof quest.category === 'string' ? quest.category : quest.category?.name || '';
      const matchSearch =
        !term ||
        (quest.title || '').toLowerCase().includes(term) ||
        (quest.description || '').toLowerCase().includes(term) ||
        company.toLowerCase().includes(term);
      const matchCategory = selectedCategory === 'All' || category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [initialQuests, searchQuery, selectedCategory]);

  return (
    <div className="w-full">
      {/* SEARCH & FILTER BAR */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-16 relative z-20">
        <div className="relative w-full md:w-[500px]">
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Cari Nama UMKM atau Quest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#11131A] border border-gray-700 rounded-full py-3.5 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] transition-all shadow-lg"
          />
        </div>

        <div className="relative w-full md:w-auto">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full md:w-auto px-8 py-3.5 rounded-full border border-gray-700 bg-[#11131A] text-sm font-bold hover:border-[#F59E0B] transition-all flex items-center justify-between md:justify-center gap-3 shadow-lg"
          >
            {selectedCategory === 'All' ? 'Semua Kategori' : selectedCategory}
            <span className={`text-[10px] transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`}>▼</span>
          </button>

          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-full min-w-[190px] bg-[#11131A] border border-gray-700 rounded-xl shadow-xl overflow-hidden z-50">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full text-left px-5 py-3 text-sm font-semibold transition-colors ${
                    selectedCategory === cat ? 'bg-[#F59E0B] text-black' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  {cat === 'All' ? 'Semua Kategori' : cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* GRID KARTU MISI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
        {filteredQuests.length > 0 ? (
          filteredQuests.map((quest) => {
            const company = quest.company || quest.creator?.username || 'UMKM Lokal';
            const category = typeof quest.category === 'string' ? quest.category : quest.category?.name || 'Umum';
            const xp = quest.rewardXp || quest.xp || 500;
            const stars = xp >= 1500 ? 5 : xp >= 1000 ? 4 : 3;

            return (
              <Link href={`/quest/${quest.id}`} key={quest.id}>
                <div className="bg-[#0F172A] rounded-2xl overflow-hidden border border-gray-800 hover:border-[#F59E0B] transition-all duration-300 group cursor-pointer flex flex-col h-full shadow-lg">
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={getQuestCoverImage(quest)}
                      alt={quest.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full border border-gray-500/70 max-w-[55%]">
                      <span className="text-[10px] font-bold text-white truncate block">{company}</span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <div className="bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full border border-gray-500/70">
                        <span className="text-[10px] font-bold text-white uppercase">{category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-grow justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-[#F59E0B] transition-colors">
                        {quest.title}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {quest.description || 'Deskripsi misi belum tersedia.'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-800">
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`text-base ${i < stars ? 'text-[#F59E0B]' : 'text-gray-700'}`}>★</span>
                        ))}
                      </div>
                      <span className="text-sm font-bold text-white tabular-nums">+ {formatXp(xp)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="col-span-full text-center py-20 text-gray-400 font-pixel text-sm">
            Misi tidak ditemukan untuk filter ini.
          </div>
        )}
      </div>
    </div>
  );
}
