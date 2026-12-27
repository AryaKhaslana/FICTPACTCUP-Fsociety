'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatXp } from '@/lib/questMedia';
import AchievementModal from './AchievementModal';

const SKILL_TRACKS = [
  { key: 'UI/UX Design', desc: 'Menu digital, antarmuka aplikasi, dan prototipe mobile-first.' },
  { key: 'Web Development', desc: 'Landing page katalog UMKM, integrasi pesanan, dan performa web.' },
  { key: 'Desain Grafis', desc: 'Logo, label kemasan cetak, stiker gerobak, dan poster promo.' },
  { key: 'Video Editing', desc: 'Video reels promosi produk kuliner dan profil usaha singkat.' },
];

export default function SkillTree({ studentProgress = [], approvedSubmissions = [] }) {
  const [selectedSkill, setSelectedSkill] = useState(null);

  const progressMap = new Map(
    studentProgress.map((p) => [(p.skill?.name || '').toLowerCase(), p])
  );

  const tracks = SKILL_TRACKS.map((track) => {
    const found = progressMap.get(track.key.toLowerCase());
    const xp = found?.currentXp || 0;
    const level = found?.level || Math.floor(xp / 1000) + 1;
    const nextTarget = level * 1000;
    const pct = Math.min(100, Math.round(((xp % 1000) / 1000) * 100));
    return {
      ...track,
      xp,
      level,
      nextTarget,
      pct: xp > 0 && pct === 0 ? 100 : pct,
    };
  });

  const totalXp = tracks.reduce((sum, t) => sum + t.xp, 0);

  return (
    <div className="space-y-8">
      <section className="bg-[#171614] border border-[#2A2723] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#A6A096]">Total XP Terverifikasi</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-[#E8A317] tabular-nums">
            {formatXp(totalXp)}
          </p>
        </div>
        <div className="text-sm text-[#D6CFC2]">
          Misi disetujui:{' '}
          <span className="font-bold text-[#F2F2F0] tabular-nums">
            {approvedSubmissions.length}
          </span>
        </div>
        <Link
          href="/quest"
          className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 text-sm font-bold transition-colors self-start sm:self-auto"
        >
          Cari Misi Berikutnya
        </Link>
      </section>

      <section aria-label="Daftar cabang keahlian" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tracks.map((track) => (
          <button
            key={track.key}
            type="button"
            onClick={() => setSelectedSkill(track)}
            className="text-left bg-[#171614] border border-[#2A2723] hover:border-[#E8A317] p-6 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F2F2F0]">{track.key}</h2>
                <p className="mt-1 text-xs text-[#A6A096] leading-relaxed">{track.desc}</p>
              </div>
              <span className="text-sm font-bold text-[#E8A317] tabular-nums shrink-0">
                Level {track.level}
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-[#A6A096] mb-1.5 tabular-nums">
                <span>{formatXp(track.xp)}</span>
                <span>Target berikutnya: {formatXp(track.nextTarget)}</span>
              </div>
              <div className="w-full h-2 bg-[#23211E] overflow-hidden">
                <div
                  className="h-full bg-[#E8A317]"
                  style={{ width: `${track.xp === 0 ? 0 : Math.max(8, track.pct)}%` }}
                />
              </div>
            </div>
          </button>
        ))}
      </section>

      <AchievementModal
        isOpen={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
        skill={selectedSkill}
      />
    </div>
  );
}
