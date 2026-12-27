export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getStudentDashboardData } from '@/lib/dataService';
import AuthNav from '../components/Navbar/AuthNav';
import { formatXp, getInitials, getStudentRank } from '@/lib/questMedia';

export const metadata = {
  title: 'Profil & Portofolio | XPACT',
};

export default async function ProfilePage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const data = await getStudentDashboardData(session.id);
  if (!data || !data.userData) {
    redirect('/login');
  }

  const { userData, approvedSubmissions } = data;
  if (userData.role === 'UMKM') {
    redirect('/dashboard-umkm/profile-umkm');
  }

  const xpTotal = (userData.studentProgress || []).reduce((s, p) => s + (p.currentXp || 0), 0);
  const level = Math.floor(xpTotal / 1000) + 1;
  const rank = getStudentRank(xpTotal);

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <AuthNav userName={userData.username} userAvatar={userData.avatarUrl} />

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
              <p className="mt-1 text-sm text-[#A6A096]">
                {userData.bio || 'Siswa SMK aktif di XPACT.'}
              </p>
              <p className="mt-2 text-xs text-[#E8A317] font-semibold tabular-nums">
                {formatXp(xpTotal)} · Level {level} · Peringkat {rank.name}
              </p>
            </div>
          </div>
          <Link
            href="/settings"
            className="xp-chamfer bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] px-5 py-2.5 text-sm font-semibold shrink-0"
          >
            Edit Profil
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-[#171614] p-6">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0] mb-4">Keahlian Terverifikasi</h2>
            <div className="flex flex-col gap-4">
              {(userData.studentProgress || []).map((prog) => {
                const pct = Math.min(100, Math.round(((prog.currentXp % 1000) / 1000) * 100));
                return (
                  <div key={prog.id}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-[#F2F2F0]">{prog.skill?.name || 'Keahlian'}</span>
                      <span className="text-xs text-[#A6A096] tabular-nums">
                        Lv.{prog.level} · {formatXp(prog.currentXp)}
                      </span>
                    </div>
                    <div className="h-2 bg-[#23211E] w-full">
                      <div className="h-full bg-[#E8A317]" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-7 bg-[#171614] p-6">
            <h2 className="font-display text-lg font-bold text-[#F2F2F0] mb-4">
              Portofolio Karya Disetujui ({approvedSubmissions.length})
            </h2>
            {approvedSubmissions.length === 0 ? (
              <div className="py-8">
                <p className="text-sm text-[#A6A096]">
                  Belum ada karya yang disetujui UMKM. Ambil misi terbuka pertama Anda untuk mengisi portofolio.
                </p>
                <Link
                  href="/quest"
                  className="mt-4 inline-block xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] px-5 py-2.5 text-xs font-bold"
                >
                  Buka Papan Misi
                </Link>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-[#2A2723]">
                {approvedSubmissions.map((sub) => (
                  <article key={sub.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#F2F2F0]">
                        {sub.quest?.title || 'Misi Selesai'}
                      </h3>
                      <span className="text-xs font-bold text-[#E8A317] tabular-nums shrink-0">
                        +{formatXp(sub.quest?.rewardXp || 0)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#A6A096]">
                      {sub.quest?.creator?.username || 'Mitra UMKM'}
                      {sub.rating ? ` · Nilai ${sub.rating}/5` : ''}
                    </p>
                    {sub.umkmReview && (
                      <p className="mt-2 text-sm text-[#D6CFC2] leading-relaxed">
                        &ldquo;{sub.umkmReview}&rdquo;
                      </p>
                    )}
                    {sub.fileUrl && (
                      <a
                        href={sub.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs font-semibold text-[#E8A317] hover:underline"
                      >
                        Buka tautan hasil karya
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
