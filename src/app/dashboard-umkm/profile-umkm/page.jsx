export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUmkmDashboardData } from '@/lib/dataService';
import NavbarUMKM from '../../components/NavbarUMKM/NavbarUMKM';
import { formatXp, getInitials } from '@/lib/questMedia';

export const metadata = {
  title: 'Profil Usaha UMKM | XPACT',
};

export default async function UmkmProfilePage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const data = await getUmkmDashboardData(session.id);
  if (!data || !data.userData) {
    redirect('/login');
  }
  if (data.userData.role === 'STUDENT') {
    redirect('/dashboard-siswa');
  }

  const { userData, quests } = data;
  const openQuests = quests.filter((q) => q.status === 'OPEN');

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-20">
      <NavbarUMKM userName={userData.username} userAvatar={userData.avatarUrl} />

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-8 flex flex-col gap-6">
        <header className="bg-[#171614] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {userData.avatarUrl ? (
              <img src={userData.avatarUrl} alt={userData.username} width={72} height={72} className="w-18 h-18 object-cover bg-[#23211E] shrink-0" />
            ) : (
              <span className="w-18 h-18 bg-[#23211E] text-[#E8A317] font-display text-2xl font-bold flex items-center justify-center shrink-0">
                {getInitials(userData.username)}
              </span>
            )}
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2F0]">
                {userData.username}
              </h1>
              <p className="mt-1 text-sm text-[#E8A317] font-semibold">
                {userData.kategoriBisnis || 'UMKM Lokal'} · {userData.lokasi || 'Indonesia'}
              </p>
              <p className="mt-2 text-sm text-[#A6A096] max-w-xl leading-relaxed">
                {userData.bio || 'Profil usaha mitra XPACT.'}
              </p>
            </div>
          </div>
          <Link
            href="/settings"
            className="xp-chamfer bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] px-5 py-2.5 text-sm font-semibold shrink-0"
          >
            Edit Profil Usaha
          </Link>
        </header>

        <section className="bg-[#171614] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0]">
              Misi Terbuka Saat Ini ({openQuests.length})
            </h2>
            <Link href="/dashboard-umkm/quest" className="text-xs font-semibold text-[#E8A317] hover:text-[#F2F2F0]">
              Kelola di Kanban
            </Link>
          </div>
          {openQuests.length === 0 ? (
            <p className="text-sm text-[#A6A096]">Belum ada misi terbuka saat ini.</p>
          ) : (
            <div className="divide-y divide-[#2A2723]">
              {openQuests.map((q) => (
                <div key={q.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#F2F2F0]">{q.title}</p>
                    <p className="text-xs text-[#A6A096] mt-0.5">{q.category?.name || 'Umum'}</p>
                  </div>
                  <span className="text-xs font-bold text-[#E8A317] tabular-nums">
                    +{formatXp(q.rewardXp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
