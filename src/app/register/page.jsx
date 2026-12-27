'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [role, setRole] = useState('STUDENT');
  const [nama, setNama] = useState('');
  const [namaBisnis, setNamaBisnis] = useState('');
  const [kategoriBisnis, setKategoriBisnis] = useState('F&B');
  const [lokasi, setLokasi] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const payload =
        role === 'STUDENT'
          ? { nama, email, password, role }
          : { namaBisnis, kategoriBisnis, lokasi, email, password, role };

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        window.location.href = role === 'UMKM' ? '/dashboard-umkm' : '/dashboard-siswa';
      } else {
        setErrorMsg(data.message || 'Pendaftaran gagal. Periksa kembali isian Anda.');
      }
    } catch {
      setErrorMsg('Gagal terhubung ke server. Periksa koneksi Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] flex flex-col justify-between px-4 sm:px-8 py-8">
      <div className="mx-auto w-full max-w-[1120px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-[#F2F2F0] hover:text-[#E8A317] transition-colors">
          <img src="/dragon.png" alt="Logo XPACT" width={28} height={28} className="w-7 h-7 object-contain" />
          <span className="font-display text-2xl font-extrabold tracking-tight">XPACT</span>
        </Link>
        <Link href="/login" className="text-sm font-medium text-[#E8A317] hover:text-[#F2F2F0] py-2">
          Pakai Demo Cepat
        </Link>
      </div>

      <section className="mx-auto w-full max-w-[480px] my-10 bg-[#171614] p-7 sm:p-9 xp-chamfer-lg">
        <h1 className="font-display text-3xl font-extrabold text-[#F2F2F0]">Buat akun XPACT</h1>
        <p className="mt-1.5 text-sm text-[#A6A096]">
          Pilih peran Anda untuk mulai mengerjakan atau mempublikasikan misi UMKM.
        </p>

        {/* Role Selector */}
        <div role="group" aria-label="Pilih peran akun" className="mt-6 grid grid-cols-2 gap-2 bg-[#0E0D0C] p-1.5">
          <button
            type="button"
            aria-pressed={role === 'STUDENT'}
            onClick={() => setRole('STUDENT')}
            className={`py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              role === 'STUDENT' ? 'bg-[#E8A317] text-[#0E0D0C]' : 'text-[#A6A096] hover:text-[#F2F2F0]'
            }`}
          >
            Siswa SMK
          </button>
          <button
            type="button"
            aria-pressed={role === 'UMKM'}
            onClick={() => setRole('UMKM')}
            className={`py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              role === 'UMKM' ? 'bg-[#E8A317] text-[#0E0D0C]' : 'text-[#A6A096] hover:text-[#F2F2F0]'
            }`}
          >
            Mitra UMKM
          </button>
        </div>

        {errorMsg && (
          <div role="alert" className="mt-5 p-3.5 bg-[#2B1717] text-[#FCA5A5] text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-6 flex flex-col gap-4">
          {role === 'STUDENT' ? (
            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                Nama lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                placeholder="Nama lengkap Anda"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-sm focus:border-[#E8A317]"
              />
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="reg-biz" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Nama usaha
                </label>
                <input
                  id="reg-biz"
                  type="text"
                  placeholder="Contoh: Kedai Kopi Nusantara"
                  value={namaBisnis}
                  onChange={(e) => setNamaBisnis(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-sm focus:border-[#E8A317]"
                />
              </div>

              <div>
                <label htmlFor="reg-cat" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Bidang usaha
                </label>
                <select
                  id="reg-cat"
                  value={kategoriBisnis}
                  onChange={(e) => setKategoriBisnis(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] text-sm focus:border-[#E8A317]"
                >
                  <option value="F&B">Kuliner & Minuman (F&B)</option>
                  <option value="Retail">Retail & Toko</option>
                  <option value="Jasa">Jasa & Layanan</option>
                  <option value="Kreatif">Kerajinan & Kreatif</option>
                </select>
              </div>

              <div>
                <label htmlFor="reg-loc" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Kota / Lokasi
                </label>
                <input
                  id="reg-loc"
                  type="text"
                  placeholder="Contoh: Surabaya, Jawa Timur"
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-sm focus:border-[#E8A317]"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="reg-email" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-sm focus:border-[#E8A317]"
            />
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              Password
            </label>
            <input
              id="reg-pass"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-[#0E0D0C] border border-[#2A2723] text-[#F2F2F0] placeholder-[#736E66] text-sm focus:border-[#E8A317]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="xp-chamfer w-full bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-60 py-3.5 px-6 text-base font-bold transition-colors cursor-pointer mt-2"
          >
            {isLoading ? 'Mendaftarkan...' : 'Daftar & Masuk'}
          </button>
        </form>

        <p className="mt-6 text-sm text-[#A6A096]">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-[#E8A317] hover:text-[#F2F2F0] font-semibold underline underline-offset-4">
            Masuk di sini
          </Link>
        </p>
      </section>

      <div className="mx-auto w-full max-w-[1120px] text-xs text-[#A6A096]">
        XPACT · Platform kolaborasi siswa SMK dan UMKM lokal Indonesia
      </div>
    </main>
  );
}
