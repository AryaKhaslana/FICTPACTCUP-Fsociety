export const dynamic = 'force-dynamic';

import React from 'react';
import { getSessionUser } from '@/lib/auth';
import { getOpenQuestsSafe, sessionToNavUser } from '@/lib/dataService';
import Navbar from '../components/Navbar';
import QuestListClient from './QuestListClient';

export const metadata = {
  title: 'Papan Misi | XPACT',
};

export default async function QuestBoardPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialSearch = typeof resolvedSearchParams?.search === 'string' ? resolvedSearchParams.search : '';

  const [session, allQuests] = await Promise.all([
    getSessionUser(),
    getOpenQuestsSafe(48),
  ]);

  const navUser = sessionToNavUser(session);

  return (
    <div className="min-h-screen bg-[#000010] text-white font-poppins pb-24">
      <Navbar user={navUser} />

      <main className={`max-w-6xl mx-auto px-4 md:px-6 ${navUser ? 'pt-8 md:pt-16' : 'pt-28 md:pt-32'}`}>
        <div className="text-center mb-12 px-2">
          <h1 className="text-3xl md:text-5xl font-pixel text-white mb-4 md:mb-6 tracking-widest drop-shadow-md uppercase">
            Papan misi
          </h1>
          <p className="text-gray-300 text-sm md:text-base font-medium max-w-lg mx-auto">
            Pilih misimu, bantu UMKM lokal, dan kumpulkan XP!
          </p>
        </div>

        <QuestListClient initialQuests={allQuests} initialSearch={initialSearch} />
      </main>
    </div>
  );
}
