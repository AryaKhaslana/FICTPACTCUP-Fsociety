export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getStudentDashboardData } from '@/lib/dataService';
import AuthNav from '../components/Navbar/AuthNav';
import ProfileCard from '../dashboard-siswa/ProfileCard';
import FeedbackCard from './FeedbackCard';
import ActiveQuest from './ActiveQuest';
import RecommendedQuests from './ReccomendedQuests';

export default async function DashboardSiswaPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const dashboard = await getStudentDashboardData(session.id);
  if (!dashboard?.userData) {
    redirect('/login');
  }

  const { userData, openQuests, activeSubmissions, approvedSubmissions } = dashboard;
  if (userData.role === 'UMKM') {
    redirect('/dashboard-umkm');
  }

  const namaSiswa = userData.username || 'Pahlawan XPACT';
  const avatarSiswa = userData.avatarUrl || null;
  const xpSiswa = (userData.studentProgress || []).reduce(
    (total, progress) => total + (progress.currentXp || 0),
    0
  );
  const levelSiswa = Math.floor(xpSiswa / 1000) + 1;
  const recentFeedback = (approvedSubmissions || []).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#000010] text-white font-poppins pb-20">
      <AuthNav userName={namaSiswa} userAvatar={avatarSiswa} />

      <main className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* KOLOM KIRI */}
          <div className="lg:col-span-1 flex flex-col gap-8">
            <ProfileCard
              nama={namaSiswa}
              xp={xpSiswa}
              level={levelSiswa}
              avatarUrl={avatarSiswa}
            />

            <div className="bg-[#060916] rounded-2xl p-6 min-h-[300px] border-2 border-gray-400 flex items-center justify-center text-gray-500">
              <FeedbackCard feedbackData={recentFeedback} />
            </div>
          </div>

          {/* KOLOM KANAN */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="bg-transparent min-h-[250px] flex items-center justify-center text-gray-500 rounded-2xl">
              <ActiveQuest activeData={activeSubmissions} />
            </div>

            <div className="bg-transparent min-h-[400px] flex items-center justify-center text-gray-500 rounded-2xl">
              <RecommendedQuests questsData={openQuests} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
