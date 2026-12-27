export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe, getStudentDashboardData } from '@/lib/dataService';
import Navbar from '../../components/Navbar';
import { formatXp, getInitials, getStudentRank } from '@/lib/questMedia';

export default async function PublicProfilePage({ params }) {
  const resolvedParams = await params;
  const id = Number(resolvedParams.id);

  if (!Number.isInteger(id) || id <= 0) {
    return notFound();
  }

  const session = await getSessionUser();
  const [viewerUser, targetData] = await Promise.all([
    session?.id ? getUserSafe(session.id) : Promise.resolve(null),
    getStudentDashboardData(id),
  ]);

  if (!targetData || !targetData.userData) {
    return notFound();
  }

  const { userData: targetUser, approvedSubmissions } = targetData;
  const xpTotal = (targetUser.studentProgress || []).reduce((s, p) => s + (p.currentXp || 0), 0);
  const level = Math.floor(xpTotal / 1000) + 1;
  const rank = getStudentRank(xpTotal);

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <Navbar user={viewerUser} />

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-8 flex flex-col gap-6">
        <Link href="/leaderboard" className="text-sm text-[#A6A096] hover:text-[#F2F2F0] w-max">
          Kembali ke Peringkat
        </Link>

        <header className="bg-[#171614] p-6 sm:p-8 flex items-center gap-5">
          {targetUser.avatarUrl ? (
            <img src={targetUser.avatarUrl} alt={targetUser.username} width={72} height={72} className="w-18 h-18 object-cover bg-[#23211E] shrink-0" />
          ) : (
            <span className="w-18 h-18 bg-[#23211E] text-[#E8A317] font-display text-2xl font-bold flex items-center justify-center shrink-0">
              {getInitials(targetUser.username)}
            </span>
          )}
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2F0]">
              {targetUser.username}
            </h1>
            <p className="mt-1 text-sm text-[#A6A096]">
              {targetUser.bio || 'Siswa SMK aktif di XPACT.'}
            </p>
            <p className="mt-2 text-xs text-[#E8A317] font-semibold tabular-nums">
              {formatXp(xpTotal)} · Level {level} · Peringkat {rank.name}
            </p>
          </div>
        </header>

        <section className="bg-[#171614] p-6">
          <h2 className="font-display text-lg font-bold text-[#F2F2F0] mb-4">
            Karya Terverifikasi ({approvedSubmissions.length})
          </h2>
          {approvedSubmissions.length === 0 ? (
            <p className="text-sm text-[#A6A096]">Belum ada karya terverifikasi pada profil ini.</p>
          ) : (
            <div className="divide-y divide-[#2A2723]">
              {approvedSubmissions.map((sub) => (
                <article key={sub.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold text-[#F2F2F0]">
                      {sub.quest?.title || 'Misi Selesai'}
                    </h3>
                    <span className="text-xs font-bold text-[#E8A317] tabular-nums">
                      +{formatXp(sub.quest?.rewardXp || 0)}
                    </span>
                  </div>
                  {sub.umkmReview && (
                    <p className="mt-1.5 text-sm text-[#D6CFC2]">&ldquo;{sub.umkmReview}&rdquo;</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
