"use client";
import React, { useState, useEffect } from 'react';

const SecurityForm = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user');
        const data = await res.json();
        const u = data.user || data.data?.user;
        if (data.success && u) {
          setEmail(u.email || '');
        }
      } catch (error) {
        console.error('Gagal mengambil email:', error);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdateSecurity = async () => {
    setFeedback(null);
    if (!currentPassword) {
      setFeedback({ type: 'error', text: 'Masukkan password saat ini terlebih dahulu.' });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setFeedback({ type: 'error', text: 'Password baru minimal 6 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', text: 'Konfirmasi password baru tidak sama.' });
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
        setFeedback({ type: 'success', text: 'Password berhasil diperbarui.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setFeedback({ type: 'error', text: data.message || 'Gagal memperbarui password.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Koneksi ke server bermasalah.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-10 w-full max-w-5xl">
      <div className="bg-[#0A0D1A] rounded-2xl border border-gray-800 p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-white tracking-wide">Alamat Email:</label>
          <div className="relative">
            <input
              type="email"
              value={email}
              disabled
              className="w-full bg-[#0f172a]/50 border border-[#1e293b] rounded-xl px-5 py-4 text-sm text-gray-500 cursor-not-allowed outline-none"
              placeholder="Memuat email..."
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <span className="text-[10px] font-black text-green-500/80 bg-green-500/5 px-2 py-1 rounded border border-green-500/10">
                VERIFIED
              </span>
            </div>
          </div>
        </div>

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
          <label className="text-sm font-bold text-white tracking-wide">Password Saat Ini:</label>
          <div className="relative">
            <input
              type={showCurrent ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan password saat ini..."
              className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-5 py-3.5 text-sm text-gray-200 focus:border-[#f59e0b] outline-none placeholder:text-gray-600"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white"
            >
              {showCurrent ? 'Tutup' : 'Lihat'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-white tracking-wide">Password Baru:</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter..."
                className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-5 py-3.5 text-sm text-gray-200 focus:border-[#f59e0b] outline-none placeholder:text-gray-600"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white"
              >
                {showPass ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-white tracking-wide">Konfirmasi Password:</label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang password baru..."
                className="w-full bg-[#0f172a]/40 border border-[#1e293b] rounded-xl px-5 py-3.5 text-sm text-gray-200 focus:border-[#f59e0b] outline-none placeholder:text-gray-600"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white"
              >
                {showConfirm ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-gray-800">
          <button
            type="button"
            onClick={() => {
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              setFeedback(null);
            }}
            className="px-8 py-3 rounded-xl border border-[#1e293b] text-sm font-bold text-white hover:bg-[#1e293b]/50 transition-all cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleUpdateSecurity}
            disabled={isLoading}
            className={`px-8 py-3 rounded-xl text-black font-extrabold text-sm uppercase tracking-wider transition-all cursor-pointer ${
              isLoading
                ? 'bg-gray-500 cursor-not-allowed'
                : 'bg-[#f59e0b] shadow-[0_4px_0_rgb(180,83,9)] hover:shadow-[0_2px_0_rgb(180,83,9)] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none'
            }`}
          >
            {isLoading ? 'Menyimpan...' : 'Simpan perubahan'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SecurityForm;
