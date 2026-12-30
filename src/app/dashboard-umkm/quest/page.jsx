export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUmkmDashboardData } from '@/lib/dataService';
import NavbarUMKM from '../../components/NavbarUMKM/NavbarUMKM';
import KanbanBoard from './KanbanBoard';

export default async function QuestPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const dashboard = await getUmkmDashboardData(session.id);
  if (!dashboard?.userData) {
    redirect('/login');
  }

  const { userData, quests } = dashboard;
  if (userData.role === 'STUDENT' || userData.role === 'SISWA') {
    redirect('/dashboard-siswa');
  }

  return (
    <main className="min-h-screen bg-[#040414] text-white pb-16">
      <NavbarUMKM userName={userData.username} userAvatar={userData.avatarUrl} />
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <KanbanBoard quests={quests} />
      </div>
    </main>
  );
}
