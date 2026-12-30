export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUmkmDashboardData } from '@/lib/dataService';
import UmkmProfile from './UmkmProfile';
import UmkmMenu from './UmkmMenu';
import PantauQuestList from './PantauQuestList';
import NavbarUMKM from '../components/NavbarUMKM/NavbarUMKM';
import TopKontributorDashboard from './TopKontributorDashboard';

export default async function UmkmDashboardPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const dashboard = await getUmkmDashboardData(session.id);
  if (!dashboard?.userData) {
    redirect('/login');
  }

  const { userData, submissions, quests, topStudents } = dashboard;
  if (userData.role === 'STUDENT' || userData.role === 'SISWA') {
    redirect('/dashboard-siswa');
  }

  const misiAktifCount = quests.filter((q) => q.status === 'OPEN' || q.status === 'IN_PROGRESS').length;
  const misiSelesaiCount = quests.filter((q) => q.status === 'COMPLETED').length;

  return (
    <main className="min-h-screen bg-[#040414] text-white pb-20">
      <NavbarUMKM userName={userData.username || 'Mitra UMKM'} userAvatar={userData.avatarUrl || null} />

      <div className="max-w-6xl mx-auto px-4 md:px-6 mt-10">
        <div className="grid gap-6 md:grid-cols-[320px_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <UmkmProfile
              user={userData}
              misiAktifCount={misiAktifCount}
              misiSelesaiCount={misiSelesaiCount}
            />
            <UmkmMenu />
          </div>

          <div className="flex flex-col gap-6">
            <PantauQuestList submissions={submissions} />
            <TopKontributorDashboard students={topStudents} />
          </div>
        </div>
      </div>
    </main>
  );
}
