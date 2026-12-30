"use client";

import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { getQuestCoverImage, getInitials, formatXp } from '@/lib/questMedia';

export default function RecommendedQuests({ questsData = [] }) {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set(['Semua']);
    questsData.forEach((q) => {
      const cat = typeof q.category === 'string' ? q.category : q.category?.name;
      if (cat) set.add(cat);
    });
    return Array.from(set).slice(0, 5);
  }, [questsData]);

  const filteredQuests = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return questsData.filter((q) => {
      const cat = typeof q.category === 'string' ? q.category : q.category?.name || '';
      const creator = q.creator?.username || q.company || '';
      const matchCat = activeCategory === 'Semua' || cat === activeCategory;
      const matchTerm =
        !term ||
        (q.title || '').toLowerCase().includes(term) ||
        (q.description || '').toLowerCase().includes(term) ||
        creator.toLowerCase().includes(term);
      return matchCat && matchTerm;
    });
  }, [questsData, activeCategory, searchQuery]);

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-white tracking-wide shrink-0">Quest buat kamu</h2>
          <div className="relative shrink-0">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border border-gray-700 text-sm text-white rounded-full py-1.5 pl-9 pr-4 w-44 focus:outline-none focus:border-[#FFB800] transition-colors"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border cursor-pointer ${
                activeCategory === cat
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-gray-400 border-gray-700 hover:border-gray-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredQuests.length > 0 ? (
          filteredQuests.map((quest) => {
            const creator = quest.creator?.username || quest.company || 'UMKM Lokal';
            const cat = typeof quest.category === 'string' ? quest.category : quest.category?.name || 'Misi';
            return (
              <Link
                href={`/quest/${quest.id}`}
                key={quest.id}
                className="bg-[#11131A] border border-gray-800 rounded-2xl overflow-hidden hover:border-[#FFB800]/60 hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col shadow-lg"
              >
                <div className="aspect-[4/3] w-full relative overflow-hidden">
                  <img
                    src={getQuestCoverImage(quest)}
                    alt={quest.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-transparent to-transparent opacity-80"></div>

                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-white border border-gray-700">
                    {cat}
                  </div>

                  <div className="absolute -bottom-3 left-4 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center border-2 border-[#11131A] z-10">
                    <span className="text-white font-bold text-[10px]">{getInitials(creator)}</span>
                  </div>
                </div>

                <div className="p-4 pt-6 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-1 line-clamp-1 group-hover:text-[#FFB800] transition-colors">
                      {quest.title}
                    </h3>
                    <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-2">
                      {quest.description || quest.desc || 'Deskripsi quest belum tersedia.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400 truncate max-w-[110px]">{creator}</span>
                    <span className="text-xs font-bold text-[#FFB800] tabular-nums">
                      + {formatXp(quest.rewardXp || quest.xp || 500)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="col-span-full text-center py-10 text-gray-500 text-sm">
            Belum ada misi yang cocok dengan pencarian ini.
          </div>
        )}
      </div>
    </div>
  );
}
