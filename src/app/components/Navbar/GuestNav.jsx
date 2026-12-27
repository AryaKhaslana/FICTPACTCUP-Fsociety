'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { name: 'Misi', href: '/#misi-lokal' },
  { name: 'Cara Kerja', href: '/#cara-kerja' },
  { name: 'Peringkat', href: '/leaderboard' },
  { name: 'Tentang', href: '/about' },
];

export default function GuestNav() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0E0D0C]">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between px-4 sm:px-8 h-16">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#F2F2F0] hover:text-[#E8A317] transition-colors"
        >
          <img
            src="/dragon.png"
            alt="Logo XPACT"
            width={28}
            height={28}
            className="w-7 h-7 object-contain"
          />
          <span className="font-display text-2xl font-extrabold tracking-tight">
            XPACT
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-[15px] font-medium text-[#A6A096] hover:text-[#F2F2F0] transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          <Link
            href="/register"
            className="text-[15px] font-medium text-[#A6A096] hover:text-[#F2F2F0] transition-colors"
          >
            Daftar
          </Link>
          <Link
            href="/login"
            className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] px-5 py-2.5 text-sm font-bold transition-colors"
          >
            Masuk & Demo
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="md:hidden p-2.5 text-[#F2F2F0] min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#171614] px-4 py-6 flex flex-col gap-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-3 px-2 text-base font-medium text-[#F2F2F0] hover:text-[#E8A317] transition-colors"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 mt-2 flex flex-col gap-3">
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] text-center py-3.5 text-base font-bold"
            >
              Masuk & Demo Cepat
            </Link>
            <Link
              href="/register"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-center py-3 text-base font-medium text-[#A6A096] hover:text-[#F2F2F0]"
            >
              Buat Akun Baru
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
