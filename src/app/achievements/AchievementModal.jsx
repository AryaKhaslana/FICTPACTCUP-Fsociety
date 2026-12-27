'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { formatXp } from '@/lib/questMedia';

const TIERS = [
  { name: 'Perintis', minXp: 0, note: 'Menyelesaikan misi pertama pada kategori ini.' },
  { name: 'Kontributor', minXp: 1000, note: 'Mencapai 1.000 XP terverifikasi dari UMKM.' },
  { name: 'Spesialis', minXp: 2500, note: 'Dipercaya secara konsisten dengan 2.500+ XP.' },
];

export default function AchievementModal({ isOpen, onClose, skill }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !skill) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievement-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0C]/85 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#171614] border border-[#2A2723] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#2A2723]">
          <div>
            <h2 id="achievement-modal-title" className="font-display text-xl font-bold text-[#F2F2F0]">
              {skill.key}
            </h2>
            <p className="mt-1 text-xs text-[#A6A096] tabular-nums">
              Level {skill.level} · {formatXp(skill.xp)} terkumpul
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pencapaian"
            className="p-1 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <ul className="mt-5 divide-y divide-[#2A2723]">
          {TIERS.map((tier) => {
            const unlocked = skill.xp >= tier.minXp;
            return (
              <li key={tier.name} className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#F2F2F0]">{tier.name}</p>
                  <p className="text-xs text-[#A6A096] mt-0.5">{tier.note}</p>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 tabular-nums ${
                    unlocked ? 'text-[#E8A317]' : 'text-[#A6A096]'
                  }`}
                >
                  {unlocked ? 'Terbuka' : formatXp(tier.minXp)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
          >
            Tutup
          </button>
          <Link
            href="/quest"
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2 text-sm font-bold transition-colors"
          >
            Cari Misi {skill.key}
          </Link>
        </div>
      </div>
    </div>
  );
}
