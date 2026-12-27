export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe } from '@/lib/dataService';
import { getInitials } from '@/lib/questMedia';
import Navbar from '../components/Navbar';
import PublicProfileForm from './PublicProfileForm';
import SecurityForm from './SecurityForm';

export const metadata = {
  title: 'Pengaturan Akun | XPACT',
};

export default async function SettingsPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const user = await getUserSafe(session.id);
  if (!user) {
    redirect('/login');
  }

  const roleLabel = user.role === 'UMKM' ? 'Mitra UMKM' : 'Siswa SMK';

  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <Navbar user={user} />

      <main className="mx-auto max-w-[960px] px-4 sm:px-6 pt-8 space-y-8">
        <header className="flex items-center gap-4 pb-6 border-b border-[#2A2723]">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.username}
              width={64}
              height={64}
              className="w-16 h-16 object-cover bg-[#23211E] shrink-0"
            />
          ) : (
            <span className="w-16 h-16 bg-[#23211E] text-[#E8A317] font-display text-xl font-bold flex items-center justify-center shrink-0">
              {getInitials(user.username)}
            </span>
          )}
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2F0]">
              Pengaturan Akun
            </h1>
            <p className="mt-1 text-sm text-[#A6A096]">
              {user.username} · {roleLabel}
            </p>
          </div>
        </header>

        <PublicProfileForm userRole={user.role} initialUser={user} />
        <SecurityForm email={user.email} />
      </main>
    </div>
  );
}
