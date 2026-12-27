export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUmkmDashboardData } from '@/lib/dataService';
import NavbarUMKM from '../components/NavbarUMKM/NavbarUMKM';
import PantauQuestList from './PantauQuestList';
import TopKontributorDashboard from './TopKontributorDashboard';

export const metadata = {
  title: 'Dashboard UMKM | XPACT',
};

export default async function UmkmDashboardPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const data = await getUmkmDashboardData(session.id);
  if (!data || !data.userData) {
    redirect('/login');
  }

  if (data.userData.role === 'STUDENT' || data.userData.role === 'SISWA') {
    redirect('/dashboard-siswa');
  }

  const { userData, submissions, quests, topStudents } = data;
  const namaUmkm = userData.username || 'Mitra UMKM';
  const avatarUmkm = userData.avatarUrl || null;

  const readyReviewCount = submissions.filter(
    (s) => s.status === 'PENDING' && s.fileUrl && s.fileUrl.trim() !== ''
  ).length;
  const openCount = quests.filter((q) => q.status === 'OPEN').length;
  const inProgressCount = quests.filter((q) => q.status === 'IN_PROGRESS').length;
  const completedCount = quests.filter((q) => q.status === 'COMPLETED').length;

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-20">
      <NavbarUMKM userName={namaUmkm} userAvatar={avatarUmkm} />

      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F2F0]">
              {namaUmkm}
            </h1>
            <p className="mt-1 text-sm text-[#A6A096]">
              {readyReviewCount > 0
                ? `${readyReviewCount} karya siswa sudah dikirim dan siap Anda tinjau sekarang.`
                : 'Semua kiriman telah ditinjau. Anda dapat membuat misi baru kapan saja.'}
            </p>
          </div>
          <Link
            href="/dashboard-umkm/quest"
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 text-sm font-bold transition-colors shrink-0 w-max"
          >
            Kelola & Buat Misi
          </Link>
        </div>

        {/* True-Black-Flat KPI Strip */}
        <section
          aria-label="Ringkasan misi UMKM"
          className="mt-6 bg-[#171614] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#2A2723]"
        >
          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Siap Dinilai</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#E8A317] tabular-nums">
              {readyReviewCount}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">Menunggu persetujuan Anda</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Misi Terbuka</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2F2F0] tabular-nums">
              {openCount}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">Tampil di papan siswa</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Sedang Dikerjakan</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2F2F0] tabular-nums">
              {inProgressCount}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">Diambil oleh siswa</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Misi Selesai</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2F2F0] tabular-nums">
              {completedCount}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">Disetujui dan selesai</p>
          </div>
        </section>

        {/* Main 1fr + 360px Rail */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          <div className="flex flex-col gap-8 min-w-0">
            <PantauQuestList submissions={submissions} />
            <TopKontributorDashboard students={topStudents} />
          </div>

          <aside className="flex flex-col gap-6">
            <div>
              <h2 className="text-sm font-semibold text-[#F2F2F0] mb-2">Profil Usaha</h2>
              <div className="bg-[#171614] p-5 flex flex-col gap-4">
                <div>
                  <p className="text-base font-bold text-[#F2F2F0]">{namaUmkm}</p>
                  <p className="text-xs text-[#A6A096] mt-0.5">
                    {userData.kategoriBisnis || 'UMKM Lokal'} · {userData.lokasi || 'Indonesia'}
                  </p>
                </div>
                <p className="text-sm text-[#D6CFC2] leading-relaxed">
                  {userData.bio || 'Lengkapi profil usaha agar siswa memahami karakter bisnis Anda.'}
                </p>
                <div className="flex flex-col gap-2 pt-2 border-t border-[#2A2723]">
                  <Link
                    href="/dashboard-umkm/profile-umkm"
                    className="py-2.5 text-center text-xs font-semibold bg-[#23211E] hover:bg-[#322F2A] text-[#F2F2F0]"
                  >
                    Lihat Profil Usaha
                  </Link>
                  <Link
                    href="/dashboard-umkm/eksplor-siswa"
                    className="py-2.5 text-center text-xs font-semibold text-[#A6A096] hover:text-[#F2F2F0]"
                  >
                    Cari Talenta Siswa SMK
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
