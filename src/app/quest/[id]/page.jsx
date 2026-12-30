export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { getQuestDetailSafe, sessionToNavUser } from '@/lib/dataService';
import Navbar from '../../components/Navbar';
import QuestDetailClient from './QuestDetailClient';

export default async function QuestDetailPage({ params }) {
  const resolvedParams = await params;
  const questId = Number(resolvedParams.id);

  if (!questId || Number.isNaN(questId)) {
    return (
      <div className="min-h-screen bg-[#000010] text-white flex flex-col items-center justify-center font-poppins px-4">
        <h1 className="text-4xl font-pixel text-[#F59E0B] mb-4">404</h1>
        <p className="text-gray-400 mb-8 text-center">ID misi tidak valid.</p>
        <Link href="/quest" className="bg-[#11131A] border border-gray-700 px-6 py-3 rounded-lg hover:border-[#F59E0B] transition-colors">
          Kembali ke Papan Misi
        </Link>
      </div>
    );
  }

  const [session, quest] = await Promise.all([
    getSessionUser(),
    getQuestDetailSafe(questId),
  ]);

  const navUser = sessionToNavUser(session);

  if (!quest) {
    return (
      <div className="min-h-screen bg-[#000010] text-white flex flex-col items-center justify-center font-poppins px-4">
        <h1 className="text-4xl font-pixel text-[#F59E0B] mb-4">404</h1>
        <p className="text-gray-400 mb-8 text-center">Misi ini tidak ditemukan atau sudah dihapus.</p>
        <Link href="/quest" className="bg-[#11131A] border border-gray-700 px-6 py-3 rounded-lg hover:border-[#F59E0B] transition-colors">
          Kembali ke Papan Misi
        </Link>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#000010] text-white font-poppins pb-24"
      style={{ backgroundImage: 'radial-gradient(circle at center, #0F172A 0%, #000010 100%)' }}
    >
      <Navbar user={navUser} />

      <main className={`max-w-6xl mx-auto px-4 md:px-6 relative z-10 ${navUser ? 'pt-12' : 'pt-28'}`}>
        <QuestDetailClient quest={quest} currentUser={navUser} />
      </main>
    </div>
  );
}
