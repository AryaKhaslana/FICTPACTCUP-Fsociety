export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getStudentDashboardData } from '@/lib/dataService';
import AuthNav from '../components/Navbar/AuthNav';
import SkillTree from './SkillTree';

export const metadata = {
  title: 'Pencapaian Siswa | XPACT',
};

export default async function AchievementsPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const data = await getStudentDashboardData(session.id);
  if (!data || !data.userData) {
    redirect('/login');
  }
  if (data.userData.role === 'UMKM') {
    redirect('/dashboard-umkm');
  }

  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <AuthNav userName={data.userData.username} userAvatar={data.userData.avatarUrl} />

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2F0]">
            Pencapaian & Keahlian
          </h1>
          <p className="mt-1 text-sm text-[#A6A096]">
            Akumulasi XP nyata dari setiap kategori misi yang disetujui mitra UMKM.
          </p>
        </div>
        <SkillTree
          studentProgress={data.userData.studentProgress || []}
          approvedSubmissions={data.approvedSubmissions || []}
        />
      </main>
    </div>
  );
}
