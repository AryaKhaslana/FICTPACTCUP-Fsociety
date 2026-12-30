export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { getLeaderboardSafe, sessionToNavUser } from '@/lib/dataService';
import Navbar from '../components/Navbar';
import LeaderboardList from './LeaderboardList';

export const metadata = {
  title: 'Leaderboard | XPACT',
};

const PERIOD_TABS = [
  { key: 'week', label: 'Minggu ini' },
  { key: 'month', label: 'Bulan ini' },
  { key: 'all', label: 'Sepanjang masa' },
];

export default async function LeaderboardPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const rawPeriod = String(resolvedSearchParams?.period || 'all').toLowerCase();
  const period = ['week', 'month', 'all'].includes(rawPeriod) ? rawPeriod : 'all';

  const [session, sortedUsers] = await Promise.all([
    getSessionUser(),
    getLeaderboardSafe(period),
  ]);

  const navUser = sessionToNavUser(session);
  const podiumUsers = sortedUsers.slice(0, 3);
  const listUsers = sortedUsers.slice(3, 20);

  let currentUserData = null;
  if (navUser?.id) {
    const userIndex = sortedUsers.findIndex((u) => u.id === navUser.id);
    if (userIndex !== -1) {
      currentUserData = {
        ...sortedUsers[userIndex],
        rank: userIndex + 1,
      };
    }
  }

  return (
    <div className="min-h-screen bg-[#000010] text-white font-poppins pb-32">
      <Navbar user={navUser} />

      <main className={`max-w-5xl mx-auto px-4 md:px-6 flex flex-col items-center ${navUser ? 'pt-12' : 'pt-28'}`}>
        <h1 className="text-3xl md:text-5xl font-pixel font-black text-white mb-10 mt-6 tracking-widest uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] text-center">
          Hall of fame
        </h1>

        <div className="flex flex-wrap justify-center gap-4 mb-20 md:mb-28">
          {PERIOD_TABS.map((tab) => {
            const active = period === tab.key;
            return (
              <Link
                key={tab.key}
                href={`/leaderboard?period=${tab.key}`}
                className={
                  active
                    ? 'bg-[#F59E0B] text-[#000010] px-6 py-2 rounded-xl font-black shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-transform hover:scale-105'
                    : 'border-2 border-[#F59E0B] text-[#F59E0B] px-6 py-2 rounded-xl font-bold hover:bg-[#F59E0B]/10 transition-colors'
                }
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {/* PODIUM JUARA */}
        <div className="flex justify-center items-end gap-2 md:gap-6 w-full max-w-3xl px-2 relative z-20">
          {/* JUARA 2 */}
          <div className="flex flex-col items-center w-1/3">
            <div className="relative z-10 -mb-10 md:-mb-14 transition-transform hover:-translate-y-2">
              <div className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-[#B45309] bg-gray-800 shadow-[0_0_20px_rgba(217,119,6,0.4)]">
                <img
                  src={podiumUsers[1]?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${podiumUsers[1]?.name || 'Kosong'}`}
                  alt="Juara 2"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="w-full bg-gradient-to-t from-[#B45309] to-[#D97706] h-48 md:h-60 rounded-t-2xl pt-12 md:pt-16 pb-4 px-2 flex flex-col items-center justify-start text-center shadow-2xl relative overflow-hidden border-t-2 border-[#F59E0B]">
              <h2 className="text-2xl font-pixel md:text-3xl font-bold text-white drop-shadow-sm mb-1">#2</h2>
              <p className="font-bold text-xs md:text-sm text-white line-clamp-1">{podiumUsers[1]?.name || 'Belum Ada'}</p>
              <p className="text-[10px] md:text-xs text-orange-200 font-semibold mb-3 line-clamp-1">{podiumUsers[1]?.role || '-'}</p>
              <p className="font-bold text-xs md:text-sm text-white drop-shadow-md tabular-nums">+ {podiumUsers[1]?.xp || 0} XP</p>
            </div>
          </div>

          {/* JUARA 1 */}
          <div className="flex flex-col items-center w-1/3 z-20">
            <div className="relative z-10 -mb-12 md:-mb-16 flex flex-col items-center transition-transform hover:-translate-y-2">
              <img
                src="/crown.png"
                alt="Mahkota Juara 1"
                className="w-16 md:w-32 absolute -top-10 md:-top-16 z-20 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]"
              />
              <div className="w-24 h-24 md:w-36 md:h-36 rounded-full overflow-hidden border-[6px] border-yellow-400 bg-gray-800 shadow-[0_0_30px_rgba(250,204,21,0.6)]">
                <img
                  src={podiumUsers[0]?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${podiumUsers[0]?.name || 'Kosong'}`}
                  alt="Juara 1"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="w-full bg-gradient-to-t from-[#D97706] to-[#F59E0B] h-64 md:h-80 rounded-t-2xl pt-16 md:pt-20 pb-4 px-2 flex flex-col items-center justify-start text-center shadow-[0_0_40px_rgba(245,158,11,0.3)] relative overflow-hidden border-t-4 border-yellow-400">
              <h2 className="text-3xl font-pixel md:text-4xl font-bold text-white drop-shadow-sm mb-1">#1</h2>
              <p className="font-black text-sm md:text-base text-white line-clamp-1">{podiumUsers[0]?.name || 'Belum Ada'}</p>
              <p className="text-[10px] md:text-xs text-white/80 font-bold mb-3 line-clamp-1">{podiumUsers[0]?.role || '-'}</p>
              <p className="font-black text-sm md:text-base text-white drop-shadow-md tabular-nums">+ {podiumUsers[0]?.xp || 0} XP</p>
            </div>
          </div>

          {/* JUARA 3 */}
          <div className="flex flex-col items-center w-1/3">
            <div className="relative z-10 -mb-10 md:-mb-14 transition-transform hover:-translate-y-2">
              <div className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-[#92400E] bg-gray-800 shadow-[0_0_20px_rgba(146,64,14,0.5)]">
                <img
                  src={podiumUsers[2]?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${podiumUsers[2]?.name || 'Kosong'}`}
                  alt="Juara 3"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="w-full bg-gradient-to-t from-[#78350F] to-[#92400E] h-40 md:h-52 rounded-t-2xl pt-12 md:pt-16 pb-4 px-2 flex flex-col items-center justify-start text-center shadow-xl relative overflow-hidden border-t-2 border-[#D97706]">
              <h2 className="text-2xl font-pixel md:text-3xl font-bold text-white drop-shadow-md mb-1">#3</h2>
              <p className="font-bold text-xs md:text-sm text-white line-clamp-1">{podiumUsers[2]?.name || 'Belum Ada'}</p>
              <p className="text-[10px] md:text-xs text-orange-200 font-semibold mb-3 line-clamp-1">{podiumUsers[2]?.role || '-'}</p>
              <p className="font-bold text-xs md:text-sm text-yellow-500 drop-shadow-md tabular-nums">+ {podiumUsers[2]?.xp || 0} XP</p>
            </div>
          </div>
        </div>

        <div className="w-full -mt-4 relative">
          <LeaderboardList topUsers={listUsers} currentUser={currentUserData} />
        </div>
      </main>
    </div>
  );
}
