export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUmkmDashboardData } from '@/lib/dataService';
import NavbarUMKM from '../../components/NavbarUMKM/NavbarUMKM';
import KanbanBoard from './KanbanBoard';

export const metadata = {
  title: 'Kelola Misi UMKM | XPACT',
};

export default async function QuestPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const data = await getUmkmDashboardData(session.id);
  if (!data || !data.userData) {
    redirect('/login');
  }
  if (data.userData.role === 'STUDENT' || data.userData.role === 'SISWA') {
    redirect('/dashboard-siswa');
  }

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-20">
      <NavbarUMKM userName={data.userData.username} userAvatar={data.userData.avatarUrl} />
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8">
        <KanbanBoard quests={data.quests} />
      </main>
    </div>
  );
}
