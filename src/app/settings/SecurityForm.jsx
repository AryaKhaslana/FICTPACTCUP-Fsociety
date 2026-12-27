'use client';

import React, { useState } from 'react';

export default function SecurityForm({ email = '' }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleUpdateSecurity = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!currentPassword) {
      setStatus({ type: 'error', text: 'Masukkan password saat ini untuk verifikasi.' });
      return;
    }
    if (newPassword.length < 6) {
      setStatus({ type: 'error', text: 'Password baru minimal 6 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', text: 'Konfirmasi password tidak cocok dengan password baru.' });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus({ type: 'success', text: 'Password berhasil diperbarui.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setStatus({ type: 'error', text: data.message || 'Gagal memperbarui password.' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Gagal terhubung ke server. Coba lagi.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="security-heading"
      className="bg-[#171614] border border-[#2A2723] p-6 sm:p-8"
    >
      <h2 id="security-heading" className="font-display text-lg font-bold text-[#F2F2F0]">
        Keamanan Akun
      </h2>
      <p className="mt-1 text-sm text-[#A6A096]">
        Perbarui password Anda secara berkala. Verifikasi password lama wajib diisi.
      </p>

      {status && (
        <div
          role="alert"
          className={`mt-5 p-3.5 text-sm ${
            status.type === 'success'
              ? 'bg-[#14261C] text-[#A7F3D0]'
              : 'bg-[#2B1717] text-[#FCA5A5]'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={handleUpdateSecurity} className="mt-6 space-y-5">
        <div>
          <label htmlFor="sec-email" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
            Email terdaftar
          </label>
          <input
            id="sec-email"
            type="email"
            value={email}
            disabled
            className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#A6A096] cursor-not-allowed"
          />
        </div>

        <div>
          <label htmlFor="sec-current" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
            Password saat ini
          </label>
          <input
            id="sec-current"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Masukkan password saat ini"
            className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="sec-new" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              Password baru
            </label>
            <input
              id="sec-new"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
            />
          </div>

          <div>
            <label htmlFor="sec-confirm" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              Konfirmasi password baru
            </label>
            <input
              id="sec-confirm"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru"
              className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              setStatus(null);
            }}
            className="px-4 py-2.5 text-sm text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-50 px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer"
          >
            {isLoading ? 'Menyimpan...' : 'Perbarui Password'}
          </button>
        </div>
      </form>
    </section>
  );
}
