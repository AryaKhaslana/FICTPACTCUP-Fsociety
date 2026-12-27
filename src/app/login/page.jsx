'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const userRole = data.user?.role || data.data?.user?.role;
        const target =
          userRole === 'UMKM'
            ? '/dashboard-umkm'
            : userRole === 'STUDENT'
              ? '/dashboard-siswa'
              : '/';
        router.push(target);
        router.refresh();
      } else {
        setErrorMsg(data.message || 'Email atau password tidak sesuai.');
      }
    } catch {
      setErrorMsg('Gagal terhubung ke server. Periksa koneksi Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setDemoLoading(role);
    setErrorMsg('');
    try {
      const response = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        const target =
          data.redirectTo || (role === 'UMKM' ? '/dashboard-umkm' : '/dashboard-siswa');
        router.push(target);
        router.refresh();
      } else {
        setErrorMsg(data.message || 'Gagal memulai sesi demo.');
        setDemoLoading(null);
      }
    } catch {
      setErrorMsg('Gagal terhubung ke server saat menyiapkan demo.');
      setDemoLoading(null);
    }
  };

  const busy = isLoading || demoLoading !== null;

  return (
    <main className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] flex flex-col justify-between px-4 sm:px-8 py-8">
      <div className="mx-auto w-full max-w-[1120px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-[#F2F2F0] hover:text-[#E8A317] transition-colors">
          <img src="/dragon.png" alt="Logo XPACT" width={28} height={28} className="w-7 h-7 object-contain" />
          <span className="font-display text-2xl font-extrabold tracking-tight">XPACT</span>
        </Link>
        <Link href="/" className="text-sm font-medium text-[#A6A096] hover:text-[#F2F2F0] transition-colors py-2">
          Kembali ke Beranda
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[960px] my-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Panel 1: 1-Click Instant Demo Access */}
        <section
          aria-labelledby="demo-heading"
          className="lg:col-span-6 bg-[#171614] p-7 sm:p-9 xp-chamfer-lg flex flex-col justify-between gap-6"
        >
          <div>
            <h1
              id="demo-heading"
              className="font-display text-2xl sm:text-[28px] font-extrabold leading-[1.1] tracking-tight text-[#F2F2F0]"
            >
              Demo cepat satu klik
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#A6A096]">
              Langsung masuk tanpa daftar untuk mencoba alur siswa mengambil misi atau alur UMKM
              menilai hasil kerja.
            </p>
          </div>

          <div className="flex flex-col gap-3.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDemoLogin('STUDENT')}
              className="xp-chamfer w-full bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] disabled:opacity-60 px-6 py-4 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display text-lg font-extrabold">
                {demoLoading === 'STUDENT' ? 'Masuk ke Dashboard Siswa...' : 'Masuk sebagai Demo Siswa'}
              </span>
              <span className="block text-sm font-medium text-[#0E0D0C]/80 mt-0.5">
                Nadia Kusuma · 3.650 XP · Misi aktif siap dikumpulkan
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => handleDemoLogin('UMKM')}
              className="xp-chamfer w-full bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] disabled:opacity-60 px-6 py-4 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display text-lg font-extrabold">
                {demoLoading === 'UMKM' ? 'Masuk ke Dashboard UMKM...' : 'Masuk sebagai Demo UMKM'}
              </span>
              <span className="block text-sm text-[#A6A096] mt-0.5">
                Kedai Kopi Kopium · 1 karya siswa siap ditinjau
              </span>
            </button>
          </div>

          <p className="text-xs text-[#A6A096] leading-relaxed">
            Akun demo memakai sesi asli yang dapat keluar kapan saja lewat menu profil di kanan atas.
          </p>
        </section>

        {/* Panel 2: Standard Email & Password Login */}
        <section
          aria-labelledby="login-form-heading"
          className="lg:col-span-6 bg-[#171614] p-7 sm:p-9 xp-chamfer-lg"
        >
          <h2 id="login-form-heading" className="font-display text-2xl font-bold text-[#F2F2F0]">
            Masuk dengan akun Anda
          </h2>
          <p className="mt-1.5 text-sm text-[#A6A096]">
            Gunakan email dan password yang terdaftar di XPACT.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 p-3.5 bg-[#2B1717] text-[#FCA5A5] text-sm font-medium"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-[#F2F2F0] mb-2">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-base focus:border-[#E8A317] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-[#F2F2F0] mb-2">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-base focus:border-[#E8A317] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="xp-chamfer w-full bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-60 py-3.5 px-6 text-base font-bold transition-colors cursor-pointer mt-1"
            >
              {isLoading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>

          <p className="mt-6 text-sm text-[#A6A096]">
            Belum punya akun?{' '}
            <Link href="/register" className="text-[#E8A317] hover:text-[#F2F2F0] font-semibold underline underline-offset-4">
              Daftar di sini
            </Link>
          </p>
        </section>
      </div>

      <div className="mx-auto w-full max-w-[1120px] text-xs text-[#A6A096]">
        XPACT · Platform kolaborasi siswa SMK dan UMKM lokal Indonesia
      </div>
    </main>
  );
}
