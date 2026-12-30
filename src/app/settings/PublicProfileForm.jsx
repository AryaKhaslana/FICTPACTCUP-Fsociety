"use client";
import React, { useState, useEffect } from 'react';

const PublicProfileForm = ({ userRole = 'UMKM' }) => {
  const defaultBanner = '/photos/kopium-cafe.jpg';

  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    avatarUrl: '',
    coverUrl: defaultBanner,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user');
        const data = await res.json();
        const u = data.user || data.data?.user;
        if (data.success && u) {
          setFormData({
            username: u.username || '',
            bio: u.bio || '',
            avatarUrl: u.avatarUrl || '',
            coverUrl: u.coverUrl || defaultBanner,
          });
        }
      } catch (error) {
        console.error('Gagal mengambil data profil:', error);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async () => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ type: 'success', text: data.message || 'Profil berhasil diperbarui.' });
      } else {
        setFeedback({ type: 'error', text: data.message || 'Gagal memperbarui profil.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Koneksi ke server bermasalah.' });
    } finally {
      setIsLoading(false);
    }
  };

  const previewAvatar =
    formData.avatarUrl ||
    `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(formData.username || 'XPACT')}&backgroundColor=transparent`;

  return (
    <div className="flex flex-col gap-10 w-full max-w-5xl mb-12">
      <div className="bg-[#0A0D1A] rounded-2xl border border-gray-800 p-6 md:p-8">
        <div className="w-full h-40 md:h-56 bg-gray-800 rounded-xl relative overflow-hidden mb-12 border border-gray-700">
          <img
            src={formData.coverUrl || defaultBanner}
            alt="Banner Cover"
            className="w-full h-full object-cover opacity-70"
          />
        </div>

        <div className="flex flex-col md:flex-row gap-10 items-start relative">
          <div className="relative mx-auto md:mx-0 -mt-24 md:-mt-28 z-10 shrink-0">
            <div className="w-32 h-32 md:w-44 md:h-44 rounded-full overflow-hidden border-4 border-[#0A0D1A] bg-[#0f172a] shadow-xl">
              <img src={previewAvatar} className="w-full h-full object-cover" alt="Profil" />
            </div>
          </div>

          <div className="flex-1 w-full space-y-5">
            {feedback && (
              <div
                role="alert"
                className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
                  feedback.type === 'success'
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/60 border-red-500/40 text-red-300'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-white tracking-wide">
                {userRole === 'STUDENT' ? 'Nama Pahlawan:' : 'Nama Bisnis / Klien:'}
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-5 py-3.5 text-sm text-gray-200 focus:border-[#f59e0b] outline-none transition-all placeholder:text-gray-600"
                placeholder="Nama Anda..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-white tracking-wide">
                {userRole === 'STUDENT' ? 'Bio Pahlawan:' : 'Bio Bisnis:'}
              </label>
              <textarea
                placeholder="Ceritakan singkat keahlian atau usahamu..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-5 py-3.5 text-sm text-gray-200 h-28 resize-none focus:border-[#f59e0b] outline-none transition-all placeholder:text-gray-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-white tracking-wide">
                  URL Foto Profil:
                </label>
                <input
                  type="text"
                  value={formData.avatarUrl}
                  onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                  placeholder="https://... atau /photos/..."
                  className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-gray-200 focus:border-[#f59e0b] outline-none placeholder:text-gray-600"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-white tracking-wide">
                  URL Banner Sampul:
                </label>
                <input
                  type="text"
                  value={formData.coverUrl}
                  onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
                  placeholder="https://... atau /photos/..."
                  className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-gray-200 focus:border-[#f59e0b] outline-none placeholder:text-gray-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-2">
              <button
                type="button"
                onClick={handleUpdate}
                disabled={isLoading}
                className="px-8 py-3 rounded-xl bg-[#f59e0b] text-black font-extrabold text-sm uppercase tracking-wider shadow-[0_4px_0_rgb(180,83,9)] hover:shadow-[0_2px_0_rgb(180,83,9)] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none transition-all disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? 'Menyimpan...' : 'Perbarui profil'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicProfileForm;
