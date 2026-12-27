export const dynamic = 'force-dynamic';

import React from 'react';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe, getOpenQuestsSafe } from '@/lib/dataService';
import Navbar from '../components/Navbar';
import QuestListClient from './QuestListClient';

export const metadata = {
  title: 'Papan Misi | XPACT',
};

export default async function QuestBoardPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialSearch = resolvedSearchParams?.search || '';
  const session = await getSessionUser();

  const [userData, rawQuests] = await Promise.all([
    session?.id ? getUserSafe(session.id) : Promise.resolve(null),
    getOpenQuestsSafe(40),
  ]);

  const quests = rawQuests.map((q) => ({
    id: q.id,
    title: q.title,
    description: q.description,
    company: q.creator?.username || 'Mitra UMKM',
    lokasi: q.creator?.lokasi || 'Indonesia',
    category: q.category?.name || 'Desain Grafis',
    rewardXp: q.rewardXp || 500,
    status: q.status,
    createdAt: q.createdAt ? new Date(q.createdAt).toISOString() : null,
  }));

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <Navbar user={userData} />

      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F2F0]">
              Papan Misi
            </h1>
            <p className="mt-1 text-sm text-[#A6A096]">
              {quests.length} misi UMKM lokal terbuka dan siap dikerjakan siswa SMK.
            </p>
          </div>
        </div>

        <QuestListClient initialQuests={quests} initialSearch={initialSearch} />
      </main>
    </div>
  );
}
