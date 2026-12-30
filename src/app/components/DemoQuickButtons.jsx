'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DemoQuickButtons({
  layout = 'row',
  studentLabel = 'Demo Siswa',
  umkmLabel = 'Demo UMKM',
  onSuccess,
  className = '',
}) {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDemo = async (role) => {
    setLoadingRole(role);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || 'Gagal masuk akun demo.');
        return;
      }
      const target =
        json.redirectTo ||
        json.data?.redirectTo ||
        (role === 'UMKM' ? '/dashboard-umkm' : '/dashboard-siswa');
      if (onSuccess) onSuccess(role, target);
      router.push(target);
      router.refresh();
    } catch {
      setErrorMsg('Koneksi ke server terputus.');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <div className={layout === 'stack' ? 'flex flex-col gap-3' : 'flex flex-wrap items-center justify-center gap-3'}>
        <button
          type="button"
          onClick={() => handleDemo('STUDENT')}
          disabled={loadingRole !== null}
          className="px-5 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] border border-[#FFB800]/60 text-[#FFB800] text-xs md:text-sm font-bold rounded-lg transition-all shadow-[0_3px_0_0_#996E00] hover:shadow-[0_1px_0_0_#996E00] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none disabled:opacity-50 cursor-pointer"
        >
          {loadingRole === 'STUDENT' ? 'Menyiapkan...' : studentLabel}
        </button>
        <button
          type="button"
          onClick={() => handleDemo('UMKM')}
          disabled={loadingRole !== null}
          className="px-5 py-2.5 bg-[#11131A] hover:bg-[#1E293B] border border-gray-500 text-white text-xs md:text-sm font-bold rounded-lg transition-all shadow-[0_3px_0_0_#334155] hover:shadow-[0_1px_0_0_#334155] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none disabled:opacity-50 cursor-pointer"
        >
          {loadingRole === 'UMKM' ? 'Menyiapkan...' : umkmLabel}
        </button>
      </div>
      {errorMsg && (
        <p className="mt-2 text-center text-xs font-semibold text-red-400" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
