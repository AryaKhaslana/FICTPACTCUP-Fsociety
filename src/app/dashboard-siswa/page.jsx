export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getStudentDashboardData } from '@/lib/dataService';
import AuthNav from '../components/Navbar/AuthNav';
import ActiveQuest from './ActiveQuest';
import RecommendedQuests from './ReccomendedQuests';
import FeedbackCard from './FeedbackCard';
import { formatXp, getStudentRank } from '@/lib/questMedia';

export const metadata = {
  title: 'Beranda Siswa | XPACT',
};

export default async function DashboardSiswaPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const data = await getStudentDashboardData(session.id);
  if (!data || !data.userData) {
    redirect('/login');
  }

  if (data.userData.role === 'UMKM') {
    redirect('/dashboard-umkm');
  }

  const { userData, openQuests, activeSubmissions, approvedSubmissions } = data;
  const namaSiswa = userData.username || 'Siswa SMK';
  const avatarSiswa = userData.avatarUrl || null;

  const xpSiswa = (userData.studentProgress || []).reduce(
    (sum, p) => sum + (p.currentXp || 0),
    0
  );
  const levelSiswa = Math.floor(xpSiswa / 1000) + 1;
  const rank = getStudentRank(xpSiswa);
  const needsActionCount = activeSubmissions.filter(
    (s) => s.status === 'REJECTED' || !s.fileUrl
  ).length;

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-20">
      <AuthNav userName={namaSiswa} userAvatar={avatarSiswa} />

      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8">
        {/* Title Row: One noun, one finding sentence, one primary inverted CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F2F0]">
              Ringkasan Misi
            </h1>
            <p className="mt-1 text-sm text-[#A6A096]">
              {needsActionCount > 0
                ? `${needsActionCount} misi aktif membutuhkan tautan hasil atau revisi dari Anda.`
                : activeSubmissions.length > 0
                  ? `${activeSubmissions.length} hasil karya sedang menunggu penilaian UMKM.`
                  : 'Belum ada misi aktif. Pilih satu misi UMKM terbuka untuk mulai mengumpulkan XP.'}
            </p>
          </div>
          <Link
            href="/quest"
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 text-sm font-bold transition-colors shrink-0 w-max"
          >
            Cari Misi Baru
          </Link>
        </div>

        {/* True-Black-Flat KPI Strip: 1 container split by 1px rules, zero icon circles or sparklines */}
        <section
          aria-label="Ringkasan progres siswa"
          className="mt-6 bg-[#171614] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#2A2723]"
        >
          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Total XP Terverifikasi</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#E8A317] tabular-nums">
              {formatXp(xpSiswa)}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">
              Peringkat {rank.name} · Level {levelSiswa}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Misi Aktif</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2F2F0] tabular-nums">
              {activeSubmissions.length}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">
              {needsActionCount > 0 ? `${needsActionCount} perlu tindakan` : 'Semua terkirim'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Misi Disetujui</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2F2F0] tabular-nums">
              {approvedSubmissions.length}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">Tercatat di portofolio</p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#A6A096]">Misi Terbuka Saat Ini</p>
            <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2F2F0] tabular-nums">
              {openQuests.length}
            </p>
            <p className="mt-1 text-xs text-[#A6A096]">Siap dikerjakan hari ini</p>
          </div>
        </section>

        {/* Main 1fr + 360px Rail Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          <div className="flex flex-col gap-8 min-w-0">
            <ActiveQuest activeData={activeSubmissions} />
            <RecommendedQuests questsData={openQuests} />
          </div>

          <aside className="flex flex-col gap-6">
            <div>
              <h2 className="text-sm font-semibold text-[#F2F2F0] mb-2">Ulasan UMKM Terbaru</h2>
              <div className="bg-[#171614] p-5">
                <FeedbackCard feedbackData={approvedSubmissions} />
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#F2F2F0] mb-2">Keahlian Anda</h2>
              <div className="bg-[#171614] p-5 flex flex-col gap-4">
                {(userData.studentProgress || []).length > 0 ? (
                  userData.studentProgress.map((prog) => {
                    const pct = Math.min(100, Math.round(((prog.currentXp % 1000) / 1000) * 100));
                    return (
                      <div key={prog.id}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-[#F2F2F0] font-medium">
                            {prog.skill?.name || 'Keahlian'}
                          </span>
                          <span className="text-[#A6A096] tabular-nums">
                            Lv.{prog.level} · {formatXp(prog.currentXp)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#23211E]">
                          <div
                            className="h-full bg-[#E8A317]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-[#A6A096]">
                    Selesaikan misi pertama untuk mulai mencatat XP keahlian.
                  </p>
                )}
                <Link
                  href="/profile"
                  className="mt-1 block text-center py-2.5 text-xs font-semibold text-[#F2F2F0] bg-[#23211E] hover:bg-[#322F2A] transition-colors"
                >
                  Buka Profil & Portofolio
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
