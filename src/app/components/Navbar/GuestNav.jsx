'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  Compass,
  Trophy,
  Layers,
  Users,
  ArrowUpRight,
  GraduationCap,
  Store,
} from 'lucide-react';

const EXPLORE_ITEMS = [
  {
    name: 'Papan Misi Terbuka',
    desc: 'Lihat brief UMKM aktif untuk desain, web, dan video.',
    href: '/quest',
    icon: Compass,
  },
  {
    name: 'Peringkat Siswa SMK',
    desc: 'Klasemen XP terverifikasi sepanjang masa dan mingguan.',
    href: '/leaderboard',
    icon: Trophy,
  },
  {
    name: 'Cara Kerja XPACT',
    desc: 'Alur brief, pengerjaan karya, sampai persetujuan UMKM.',
    href: '/#cara-kerja',
    icon: Layers,
  },
  {
    name: 'Tentang Tim Fsociety',
    desc: 'Cerita dan tim di balik jembatan SMK dengan UMKM lokal.',
    href: '/about',
    icon: Users,
  },
];

export default function GuestNav() {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(null); // null | 'explore' | 'role'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setIsMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleQuickDemo = async (role) => {
    setDemoLoading(role);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOpenMenu(null);
        setIsMobileMenuOpen(false);
        router.push(data.redirectTo || (role === 'UMKM' ? '/dashboard-umkm' : '/dashboard-siswa'));
        router.refresh();
      } else {
        setDemoLoading(null);
      }
    } catch {
      setDemoLoading(null);
    }
  };

  return (
    <header ref={navRef} className="sticky top-0 z-50 w-full bg-[#0E0D0C]">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between px-4 sm:px-8 h-16">
        <Link
          href="/"
          onClick={() => setOpenMenu(null)}
          className="flex items-center gap-2.5 text-[#F2F2F0] hover:text-[#E8A317] transition-colors"
        >
          <img
            src="/dragon.png"
            alt="Logo XPACT"
            width={28}
            height={28}
            className="w-7 h-7 object-contain"
          />
          <span className="font-display text-[20px] font-extrabold tracking-tight">XPACT</span>
        </Link>

        {/* Desktop Interactive Multi-Page Navigation */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'explore'}
              onClick={() => setOpenMenu((prev) => (prev === 'explore' ? null : 'explore'))}
              className={`px-3.5 py-2 text-[15px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                openMenu === 'explore'
                  ? 'bg-[#171614] text-[#F2F2F0]'
                  : 'text-[#A6A096] hover:text-[#F2F2F0]'
              }`}
            >
              <span>Jelajahi</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${openMenu === 'explore' ? 'rotate-180 text-[#E8A317]' : ''}`}
              />
            </button>

            {openMenu === 'explore' && (
              <div
                data-ui="true"
                className="xp-menu-drop absolute left-0 mt-2 w-[640px] bg-[#171614] border border-[#2A2723] p-5 grid grid-cols-12 gap-5 z-50"
              >
                <div className="col-span-7 flex flex-col gap-1">
                  {EXPLORE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="group flex items-start gap-3 p-3 hover:bg-[#23211E] transition-colors"
                      >
                        <Icon
                          size={18}
                          className="mt-0.5 text-[#E8A317] shrink-0 transition-transform duration-200 group-hover:scale-110"
                        />
                        <div>
                          <span className="block text-[15px] font-semibold text-[#F2F2F0] group-hover:text-[#E8A317] transition-colors">
                            {item.name}
                          </span>
                          <span className="block text-[14px] text-[#A6A096] mt-0.5 leading-snug">
                            {item.desc}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="col-span-5 bg-[#0E0D0C] p-4 xp-chamfer flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-display text-[16px] font-bold text-[#F2F2F0]">
                      Demo Instan 1-Klik
                    </p>
                    <p className="mt-1 text-[14px] text-[#A6A096] leading-snug">
                      Coba langsung ruang kerja asli tanpa perlu registrasi.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={demoLoading !== null}
                      onClick={() => handleQuickDemo('STUDENT')}
                      className="xp-chamfer xp-press w-full bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] px-3.5 py-2.5 text-left text-[14px] font-bold flex items-center justify-between cursor-pointer"
                    >
                      <span>{demoLoading === 'STUDENT' ? 'Membuka...' : 'Demo Siswa'}</span>
                      <ArrowUpRight size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={demoLoading !== null}
                      onClick={() => handleQuickDemo('UMKM')}
                      className="xp-chamfer xp-press w-full bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] px-3.5 py-2.5 text-left text-[14px] font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span>{demoLoading === 'UMKM' ? 'Membuka...' : 'Demo UMKM'}</span>
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'role'}
              onClick={() => setOpenMenu((prev) => (prev === 'role' ? null : 'role'))}
              className={`px-3.5 py-2 text-[15px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                openMenu === 'role'
                  ? 'bg-[#171614] text-[#F2F2F0]'
                  : 'text-[#A6A096] hover:text-[#F2F2F0]'
              }`}
            >
              <span>Untuk Siapa</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${openMenu === 'role' ? 'rotate-180 text-[#E8A317]' : ''}`}
              />
            </button>

            {openMenu === 'role' && (
              <div
                data-ui="true"
                className="xp-menu-drop absolute left-0 mt-2 w-80 bg-[#171614] border border-[#2A2723] p-3 flex flex-col gap-1 z-50"
              >
                <button
                  type="button"
                  disabled={demoLoading !== null}
                  onClick={() => handleQuickDemo('STUDENT')}
                  className="group flex items-start gap-3 p-3 text-left hover:bg-[#23211E] transition-colors cursor-pointer"
                >
                  <GraduationCap size={18} className="mt-0.5 text-[#E8A317] shrink-0" />
                  <div>
                    <span className="block text-[15px] font-semibold text-[#F2F2F0] group-hover:text-[#E8A317]">
                      Siswa SMK
                    </span>
                    <span className="block text-[14px] text-[#A6A096]">
                      Ambil misi usaha lokal, kirim karya, dan kumpulkan XP.
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  disabled={demoLoading !== null}
                  onClick={() => handleQuickDemo('UMKM')}
                  className="group flex items-start gap-3 p-3 text-left hover:bg-[#23211E] transition-colors cursor-pointer"
                >
                  <Store size={18} className="mt-0.5 text-[#E8A317] shrink-0" />
                  <div>
                    <span className="block text-[15px] font-semibold text-[#F2F2F0] group-hover:text-[#E8A317]">
                      Mitra UMKM
                    </span>
                    <span className="block text-[14px] text-[#A6A096]">
                      Buat brief singkat dan nilai hasil kerja siswa SMK.
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          <Link
            href="/quest"
            onClick={() => setOpenMenu(null)}
            className="px-3.5 py-2 text-[15px] font-medium whitespace-nowrap text-[#A6A096] hover:text-[#F2F2F0] transition-colors"
          >
            Papan Misi
          </Link>
          <Link
            href="/leaderboard"
            onClick={() => setOpenMenu(null)}
            className="px-3.5 py-2 text-[15px] font-medium whitespace-nowrap text-[#A6A096] hover:text-[#F2F2F0] transition-colors"
          >
            Peringkat
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-5">
          <Link
            href="/register"
            onClick={() => setOpenMenu(null)}
            className="text-[15px] font-medium whitespace-nowrap text-[#A6A096] hover:text-[#F2F2F0] transition-colors"
          >
            Daftar
          </Link>
          <Link
            href="/login"
            onClick={() => setOpenMenu(null)}
            className="xp-chamfer xp-press whitespace-nowrap bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] px-5 py-2.5 text-[14px] font-bold"
          >
            Masuk & Demo
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="lg:hidden p-2.5 text-[#F2F2F0] min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#171614] px-4 py-6 flex flex-col gap-2">
          {EXPLORE_ITEMS.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-2.5 px-2 text-[16px] font-semibold text-[#F2F2F0] hover:text-[#E8A317] transition-colors"
            >
              {item.name}
            </Link>
          ))}
          <div className="pt-4 mt-2 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleQuickDemo('STUDENT')}
              className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] py-3.5 text-[16px] font-bold cursor-pointer"
            >
              {demoLoading === 'STUDENT' ? 'Menyiapkan Demo...' : 'Coba Demo Siswa'}
            </button>
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleQuickDemo('UMKM')}
              className="xp-chamfer bg-[#23211E] text-[#F2F2F0] py-3.5 text-[16px] font-semibold cursor-pointer"
            >
              {demoLoading === 'UMKM' ? 'Menyiapkan Demo...' : 'Coba Demo UMKM'}
            </button>
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-center py-2.5 text-[15px] font-medium text-[#A6A096] hover:text-[#F2F2F0]"
            >
              Masuk atau Daftar Akun
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
