export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { sessionToNavUser } from '@/lib/dataService';
import AuthNav from '../components/Navbar/AuthNav';
import SkillTree from './SkillTree';

export const metadata = {
  title: 'Achievements Siswa | XPACT',
};

export default async function AchievementsPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const navUser = sessionToNavUser(session);

  return (
    <div className="min-h-screen bg-[#000010] text-white font-poppins pb-24">
      <AuthNav userName={navUser.username} userAvatar={navUser.avatarUrl} />

      <main className="max-w-6xl mx-auto px-4 md:px-6 pt-6 md:pt-10">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 relative z-10 gap-6 md:gap-0">
          <div className="bg-[#D97706] text-[#000010] font-bold text-sm p-4 rounded-xl shadow-[4px_4px_0px_#F59E0B] w-full md:w-64 text-center md:text-left">
            Klik ikon untuk melihat level Achievementsmu
          </div>

          <h1 className="text-3xl md:text-5xl font-bold flex-1 text-center md:text-left md:ml-20 font-poppins drop-shadow-md tracking-wider">
            <span className="text-[#F59E0B]">Achievements</span> siswa
          </h1>
        </div>

        <SkillTree />
      </main>
    </div>
  );
}
