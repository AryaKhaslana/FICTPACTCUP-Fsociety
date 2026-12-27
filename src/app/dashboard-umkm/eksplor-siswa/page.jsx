export const dynamic = 'force-dynamic';

import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { sessionToNavUser } from '@/lib/dataService';
import EksplorSiswaPage from './EksplorSiswa';
import NavbarUMKM from '../../components/NavbarUMKM/NavbarUMKM';

export const metadata = {
  title: 'Cari Siswa SMK | XPACT',
};

export default async function EksplorPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const loggedInUser = sessionToNavUser(session);
  if (!loggedInUser) {
    redirect('/login');
  }
  if (loggedInUser.role === 'STUDENT') {
    redirect('/dashboard-siswa');
  }

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0]">
      <NavbarUMKM userName={loggedInUser.username || 'Mitra UMKM'} userAvatar={loggedInUser.avatarUrl} />
      <EksplorSiswaPage />
    </div>
  );
}
