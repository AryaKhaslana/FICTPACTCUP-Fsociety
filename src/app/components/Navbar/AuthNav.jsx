'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, User, Settings, Menu, X, Bell, MessageSquare, Search, ArrowLeftRight } from 'lucide-react';
import { getInitials } from '@/lib/questMedia';

const NotificationModal = dynamic(() => import('../../dashboard-siswa/NotificationModal'), { ssr: false });
const ChatModal = dynamic(() => import('./ChatModal'), { ssr: false });

const LINKS = [
  { href: '/dashboard-siswa', label: 'Beranda' },
  { href: '/quest', label: 'Papan Misi' },
  { href: '/achievements', label: 'Pencapaian' },
  { href: '/leaderboard', label: 'Peringkat' },
];

export default function AuthNav({ userName = 'Siswa SMK', userAvatar }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [switchingRole, setSwitchingRole] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleSwitchDemoUmkm = async () => {
    setSwitchingRole(true);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'UMKM' }),
      });
      if (res.ok) {
        setIsDropdownOpen(false);
        router.push('/dashboard-umkm');
        router.refresh();
      }
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/quest?search=${encodeURIComponent(q)}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0E0D0C] border-b border-[#2A2723]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 h-14">
        <div className="flex items-center gap-8">
          <Link href="/dashboard-siswa" className="flex items-center gap-2 text-[#F2F2F0] shrink-0">
            <img src="/dragon.png" alt="Logo XPACT" width={24} height={24} className="w-6 h-6 object-contain" />
            <span className="font-display text-lg font-extrabold tracking-tight">XPACT</span>
          </Link>

          <nav aria-label="Navigasi siswa" className="hidden md:flex items-center gap-6">
            {LINKS.map((item) => {
              const active = pathname === item.href || (item.href !== '/dashboard-siswa' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm transition-colors ${
                    active ? 'text-[#F2F2F0] font-semibold' : 'text-[#A6A096] hover:text-[#F2F2F0] font-medium'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} className="hidden lg:flex items-center relative">
            <Search size={15} className="absolute left-3 text-[#A6A096] pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari misi..."
              aria-label="Cari misi"
              className="w-48 bg-[#171614] border border-[#2A2723] text-sm text-[#F2F2F0] placeholder-[#736E66] pl-9 pr-3 h-9 focus:border-[#E8A317] transition-colors"
            />
          </form>

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            aria-label="Buka pesan"
            className="p-2 text-[#A6A096] hover:text-[#F2F2F0] hover:bg-[#171614] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
          >
            <MessageSquare size={18} />
          </button>

          <button
            type="button"
            onClick={() => setIsNotifOpen(true)}
            aria-label="Buka notifikasi"
            className="p-2 text-[#A6A096] hover:text-[#F2F2F0] hover:bg-[#171614] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
          >
            <Bell size={18} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-label="Menu akun"
              aria-expanded={isDropdownOpen}
              className="flex items-center gap-2 h-9 px-2 bg-[#171614] hover:bg-[#23211E] transition-colors cursor-pointer"
            >
              {userAvatar ? (
                <img src={userAvatar} alt={userName} width={24} height={24} className="w-6 h-6 object-cover" />
              ) : (
                <span className="w-6 h-6 bg-[#23211E] text-[#E8A317] text-xs font-bold flex items-center justify-center">
                  {getInitials(userName)}
                </span>
              )}
              <span className="hidden sm:inline text-sm font-medium text-[#F2F2F0] max-w-[120px] truncate">
                {userName}
              </span>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-[#171614] border border-[#2A2723] shadow-xl z-50 py-1.5">
                <div className="px-4 py-2.5 border-b border-[#2A2723]">
                  <p className="text-xs text-[#A6A096]">Akun Siswa</p>
                  <p className="text-sm font-semibold text-[#F2F2F0] truncate">{userName}</p>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#D6CFC2] hover:bg-[#23211E] hover:text-[#F2F2F0]"
                >
                  <User size={15} /> Profil & Portofolio
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#D6CFC2] hover:bg-[#23211E] hover:text-[#F2F2F0]"
                >
                  <Settings size={15} /> Pengaturan Akun
                </Link>
                <button
                  type="button"
                  disabled={switchingRole}
                  onClick={handleSwitchDemoUmkm}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#E8A317] hover:bg-[#23211E] text-left cursor-pointer"
                >
                  <ArrowLeftRight size={15} />
                  {switchingRole ? 'Berpindah...' : 'Coba Sisi Demo UMKM'}
                </button>
                <div className="my-1 border-t border-[#2A2723]" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#F87171] hover:bg-[#2B1717] text-left cursor-pointer"
                >
                  <LogOut size={15} /> Keluar
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            className="md:hidden p-2 text-[#F2F2F0] min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#171614] border-b border-[#2A2723] px-4 py-4 flex flex-col gap-1">
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-2.5 px-2 text-sm font-medium text-[#F2F2F0] hover:bg-[#23211E]"
            >
              {item.label}
            </Link>
          ))}
          <div className="my-2 border-t border-[#2A2723]" />
          <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="py-2.5 px-2 text-sm text-[#D6CFC2]">
            Profil & Portofolio
          </Link>
          <Link href="/settings" onClick={() => setIsMobileMenuOpen(false)} className="py-2.5 px-2 text-sm text-[#D6CFC2]">
            Pengaturan Akun
          </Link>
          <button type="button" onClick={handleSwitchDemoUmkm} className="py-2.5 px-2 text-sm text-[#E8A317] text-left font-medium">
            Coba Sisi Demo UMKM
          </button>
          <button type="button" onClick={handleLogout} className="py-2.5 px-2 text-sm text-[#F87171] text-left font-medium">
            Keluar
          </button>
        </div>
      )}

      {isNotifOpen && <NotificationModal isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />}
      {isChatOpen && <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
    </header>
  );
}
