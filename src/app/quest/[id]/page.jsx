export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { sessionToNavUser, getQuestDetailSafe } from '@/lib/dataService';
import Navbar from '../../components/Navbar';
import QuestDetailClient from './QuestDetailClient';

export default async function QuestDetailPage({ params }) {
  const resolvedParams = await params;
  const questId = Number(resolvedParams.id);

  const [session, quest] = await Promise.all([
    getSessionUser(),
    Number.isInteger(questId) && questId > 0 ? getQuestDetailSafe(questId) : Promise.resolve(null),
  ]);
  const userData = sessionToNavUser(session);

  if (!Number.isInteger(questId) || questId <= 0) {
    return (
      <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0]">
        <Navbar user={userData} />
        <main className="mx-auto max-w-[960px] px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">ID misi tidak valid</h1>
          <p className="mt-2 text-sm text-[#A6A096]">Periksa kembali alamat misi yang Anda buka.</p>
          <Link
            href="/quest"
            className="mt-6 inline-block xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] px-6 py-3 text-sm font-bold"
          >
            Kembali ke Papan Misi
          </Link>
        </main>
      </div>
    );
  }

  if (!quest) {
    return (
      <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0]">
        <Navbar user={userData} />
        <main className="mx-auto max-w-[960px] px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display text-3xl font-bold">Misi tidak ditemukan</h1>
          <p className="mt-2 text-sm text-[#A6A096]">
            Misi ini mungkin sudah selesai atau ditutup oleh mitra UMKM.
          </p>
          <Link
            href="/quest"
            className="mt-6 inline-block xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] px-6 py-3 text-sm font-bold"
          >
            Lihat Misi Lainnya
          </Link>
        </main>
      </div>
    );
  }

  const formattedQuest = {
    id: quest.id,
    title: quest.title,
    description: quest.description,
    rewardXp: quest.rewardXp || 500,
    status: quest.status,
    company: quest.creator?.username || 'Mitra UMKM',
    lokasi: quest.creator?.lokasi || 'Indonesia',
    kategoriBisnis: quest.creator?.kategoriBisnis || 'UMKM Lokal',
    categoryName: quest.category?.name || 'Desain Grafis',
  };

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <Navbar user={userData} />
      <main className="mx-auto max-w-[1040px] px-4 sm:px-6 pt-8">
        <QuestDetailClient
          quest={formattedQuest}
          userRole={userData?.role || null}
        />
      </main>
    </div>
  );
}
