export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getStudentDashboardData } from '@/lib/dataService';
import ProfileHeader from './ProfileHeader';
import AuthNav from '../components/Navbar/AuthNav';
import AchievementBox from './AchievementBox';
import PortfolioGallery from './PortfolioGallery';

export default async function ProfilePage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const dashboard = await getStudentDashboardData(session.id);
  const currentUser = dashboard?.userData || null;
  if (!currentUser) {
    redirect('/login');
  }

  const namaSiswa = currentUser.username || 'Pahlawan XPACT';
  const avatarSiswa = currentUser.avatarUrl || null;
  const xpSiswa = (currentUser.studentProgress || []).reduce(
    (total, progress) => total + (progress.currentXp || 0),
    0
  );
  const levelSiswa = Math.floor(xpSiswa / 1000) + 1;

  let rankSiswa = 'Bronze';
  if (xpSiswa >= 50000) rankSiswa = 'Mythic';
  else if (xpSiswa >= 10000) rankSiswa = 'Gold';
  else if (xpSiswa >= 5000) rankSiswa = 'Silver';

  return (
    <div className="min-h-screen bg-[#000010] text-white font-poppins pb-24">
      <AuthNav userName={namaSiswa} userAvatar={avatarSiswa} />

      <main className="max-w-6xl mx-auto px-4 md:px-6 relative z-10 pt-8 mt-8">
        <ProfileHeader
          nama={namaSiswa}
          avatarUrl={avatarSiswa}
          coverUrl={currentUser.coverUrl}
          xp={xpSiswa}
          level={levelSiswa}
          rank={rankSiswa}
          badge={Math.max(1, (dashboard?.approvedSubmissions || []).length)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <AchievementBox />
          <PortfolioGallery />
        </div>
      </main>
    </div>
  );
}
