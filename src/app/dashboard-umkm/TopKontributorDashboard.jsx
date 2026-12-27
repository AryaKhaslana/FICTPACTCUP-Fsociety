import React from 'react';
import Link from 'next/link';
import { formatXp, getInitials } from '@/lib/questMedia';

export default function TopKontributorDashboard({ students = [] }) {
  const list = Array.isArray(students) ? students : [];

  return (
    <section aria-labelledby="top-students-heading" className="w-full flex flex-col gap-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="top-students-heading" className="font-display text-lg font-bold text-[#F2F2F0]">
            Siswa Paling Aktif
          </h2>
          <p className="text-xs text-[#A6A096] mt-0.5">
            Berdasarkan total XP dan misi terverifikasi di XPACT.
          </p>
        </div>
        <Link
          href="/dashboard-umkm/eksplor-siswa"
          className="text-xs font-semibold text-[#E8A317] hover:text-[#F2F2F0] shrink-0"
        >
          Lihat semua siswa
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="bg-[#171614] p-6 text-sm text-[#A6A096]">
          Belum ada data peringkat siswa saat ini.
        </div>
      ) : (
        <div className="bg-[#171614] divide-y divide-[#2A2723]">
          {list.map((siswa, idx) => (
            <Link
              key={siswa.id}
              href={`/profile/${siswa.id}`}
              className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#1E1D1A] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-6 text-xs font-bold text-[#A6A096] tabular-nums">
                  #{idx + 1}
                </span>
                {siswa.avatarUrl ? (
                  <img
                    src={siswa.avatarUrl}
                    alt={siswa.name}
                    width={36}
                    height={36}
                    className="w-9 h-9 object-cover bg-[#23211E] shrink-0"
                  />
                ) : (
                  <span className="w-9 h-9 bg-[#23211E] text-[#E8A317] text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(siswa.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F2F2F0] truncate">{siswa.name}</p>
                  <p className="text-xs text-[#A6A096] truncate">{siswa.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0 text-right tabular-nums">
                <span className="hidden sm:inline text-xs text-[#A6A096]">
                  {siswa.totalMisi} misi selesai
                </span>
                <span className="text-sm font-bold text-[#E8A317]">
                  {formatXp(siswa.xp)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
