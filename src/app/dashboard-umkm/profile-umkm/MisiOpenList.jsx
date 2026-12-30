import React from 'react';
import Link from 'next/link';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

export default function MisiOpenList({ quests = [] }) {
  return (
    <div className="bg-[#1A1F32] rounded-2xl p-6 border border-gray-700 text-white h-full flex flex-col">
      <h3 className="text-orange-400 font-bold text-lg mb-4">Misi yang open</h3>

      <div className="flex flex-col gap-3 overflow-y-auto pr-2">
        {quests.length === 0 ? (
          <div className="flex items-center justify-center h-full min-h-[150px] text-gray-400 text-sm italic">
            Belum ada quest yang sedang dibuka.
          </div>
        ) : (
          quests.map((quest) => (
            <Link
              href={`/quest/${quest.id}`}
              key={quest.id}
              className="bg-[#101423] border border-gray-700 rounded-xl flex overflow-hidden h-24 group hover:border-orange-500/50 transition-colors cursor-pointer"
            >
              <div className="p-4 flex-1 flex flex-col justify-center min-w-0">
                <h4 className="font-semibold text-xs md:text-sm mb-3 group-hover:text-orange-400 transition-colors line-clamp-1">
                  {quest.title || 'Quest Tanpa Judul'}
                </h4>

                <div className="flex items-center gap-6 text-[11px] md:text-xs">
                  <span className="text-gray-300 font-medium tabular-nums">
                    + {formatXp(quest.rewardXp || quest.xpReward || 0)}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span>
                    <span className="text-gray-300 capitalize">{quest.status || 'OPEN'}</span>
                  </div>
                </div>
              </div>

              <div className="w-32 h-full shrink-0 overflow-hidden">
                <img
                  src={getQuestCoverImage(quest)}
                  alt={quest.title || 'Thumbnail Quest'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
