export const dynamic = 'force-dynamic';

import React from 'react';
import { notFound } from 'next/navigation';
import { getStudentDashboardData } from '@/lib/dataService';
import ProfileHeader from '../ProfileHeader';
import AchievementBox from '../AchievementBox';
import PortfolioGallery from '../PortfolioGallery';
import BackButton from './BackButton';

export default async function PublicProfilePage({ params }) {
  const resolvedParams = await params;
  const id = Number(resolvedParams.id);

  if (!id || Number.isNaN(id)) {
    return notFound();
  }

  const dashboard = await getStudentDashboardData(id);
  const targetUser = dashboard?.userData || null;
  if (!targetUser) {
    return notFound();
  }

  const namaSiswa = targetUser.username || 'Pahlawan XPACT';
  const avatarSiswa = targetUser.avatarUrl || null;
  const xpSiswa = (targetUser.studentProgress || []).reduce(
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
      <main className="max-w-6xl mx-auto px-4 md:px-6 relative z-10 pt-8">
        <BackButton />

        <ProfileHeader
          nama={namaSiswa}
          avatarUrl={avatarSiswa}
          coverUrl={targetUser.coverUrl}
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
