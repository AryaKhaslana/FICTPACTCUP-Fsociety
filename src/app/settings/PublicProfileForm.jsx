'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getInitials } from '@/lib/questMedia';

export default function PublicProfileForm({ userRole = 'STUDENT', initialUser = {} }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: initialUser.username || '',
    bio: initialUser.bio || '',
    avatarUrl: initialUser.avatarUrl || '',
    coverUrl: initialUser.coverUrl || '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus({ type: 'success', text: 'Profil berhasil diperbarui.' });
        router.refresh();
      } else {
        setStatus({ type: 'error', text: data.message || 'Gagal memperbarui profil.' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Gagal terhubung ke server. Coba lagi.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      username: initialUser.username || '',
      bio: initialUser.bio || '',
      avatarUrl: initialUser.avatarUrl || '',
      coverUrl: initialUser.coverUrl || '',
    });
    setStatus(null);
  };

  return (
    <section
      aria-labelledby="public-profile-heading"
      className="bg-[#171614] border border-[#2A2723] p-6 sm:p-8"
    >
      <h2 id="public-profile-heading" className="font-display text-lg font-bold text-[#F2F2F0]">
        Profil Publik
      </h2>
      <p className="mt-1 text-sm text-[#A6A096]">
        Informasi ini ditampilkan pada papan misi dan halaman profil Anda.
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

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="flex items-center gap-4">
          {formData.avatarUrl ? (
            <img
              src={formData.avatarUrl}
              alt="Pratinjau foto profil"
              width={56}
              height={56}
              className="w-14 h-14 object-cover bg-[#23211E] shrink-0"
            />
          ) : (
            <span className="w-14 h-14 bg-[#23211E] text-[#E8A317] font-display text-lg font-bold flex items-center justify-center shrink-0">
              {getInitials(formData.username)}
            </span>
          )}
          <div className="flex-1 min-w-0">
            <label htmlFor="prof-avatar" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              URL foto profil (opsional)
            </label>
            <input
              id="prof-avatar"
              type="text"
              value={formData.avatarUrl}
              onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
              placeholder="/dita-profil.png atau https://..."
              className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              {userRole === 'UMKM' ? 'Nama usaha' : 'Nama lengkap'}
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] focus:border-[#E8A317]"
            />
          </div>

          <div>
            <label htmlFor="prof-cover" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
              URL gambar sampul (opsional)
            </label>
            <input
              id="prof-cover"
              type="text"
              value={formData.coverUrl}
              onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
              placeholder="/kopiumbg.png atau https://..."
              className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-bio" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
            {userRole === 'UMKM' ? 'Deskripsi usaha' : 'Bio dan keahlian'}
          </label>
          <textarea
            id="prof-bio"
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Ceritakan fokus usaha atau bidang keahlian SMK Anda."
            className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317] resize-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 text-sm text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
          >
            Urungkan
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-50 px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer"
          >
            {isLoading ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>
    </section>
  );
}
