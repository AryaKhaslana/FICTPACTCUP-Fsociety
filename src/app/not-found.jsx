import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-[#171614] border border-[#2A2723] p-8 xp-chamfer-lg">
        <p className="font-display text-5xl font-extrabold text-[#E8A317] tabular-nums">404</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#F2F2F0]">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#A6A096] leading-relaxed">
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan. Kembali ke beranda atau
          jelajahi papan misi terbuka.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 text-sm font-bold transition-colors"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/quest"
            className="border border-[#2A2723] bg-[#23211E] hover:bg-[#2F2C28] text-[#F2F2F0] px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            Lihat Papan Misi
          </Link>
        </div>
      </div>
    </main>
  );
}
