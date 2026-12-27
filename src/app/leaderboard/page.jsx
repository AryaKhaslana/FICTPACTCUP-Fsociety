export const dynamic = 'force-dynamic';

import React from 'react';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe, getLeaderboardSafe } from '@/lib/dataService';
import Navbar from '../components/Navbar';
import LeaderboardList from './LeaderboardList';

export const metadata = {
  title: 'Peringkat Siswa | XPACT',
};

export default async function LeaderboardPage() {
  const session = await getSessionUser();
  const [loggedInUser, initialUsers] = await Promise.all([
    session?.id ? getUserSafe(session.id) : Promise.resolve(null),
    getLeaderboardSafe('all'),
  ]);

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <Navbar user={loggedInUser} />

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F2F0]">
            Peringkat Siswa SMK
          </h1>
          <p className="mt-1 text-sm text-[#A6A096]">
            Disusun dari total XP dan jumlah misi UMKM yang sudah disetujui.
          </p>
        </div>

        <LeaderboardList
          initialUsers={initialUsers}
          currentUserId={loggedInUser?.role === 'STUDENT' ? loggedInUser.id : null}
        />
      </main>
    </div>
  );
}
