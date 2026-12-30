export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUmkmDashboardData } from '@/lib/dataService';
import ProfileClient from './ProfileClient';
import TentangKedai from './TentangKedai';
import MisiOpenList from './MisiOpenList';
import NavbarUMKM from '../../components/NavbarUMKM/NavbarUMKM';

export default async function Page() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const dashboard = await getUmkmDashboardData(session.id);
  const currentUser = dashboard?.userData || null;
  if (!currentUser) {
    redirect('/login');
  }

  const openQuests = (dashboard?.quests || [])
    .filter((q) => q.status === 'OPEN')
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#0A0D1A] font-poppins pb-16">
      <NavbarUMKM
        userName={currentUser.username || 'Mitra UMKM'}
        userAvatar={currentUser.avatarUrl}
      />

      <div className="max-w-5xl mx-auto px-4 md:px-8 mt-8 space-y-6 relative z-10">
        <ProfileClient userData={currentUser} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TentangKedai
            bio={currentUser.bio || null}
            lokasi={currentUser.lokasi || null}
          />
          <MisiOpenList quests={openQuests} />
        </div>
      </div>
    </div>
  );
}
