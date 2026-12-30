"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import DemoQuickButtons from '@/app/components/DemoQuickButtons';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

export default function QuestDetailClient({ quest, currentUser = null }) {
  const router = useRouter();
  const [isAccepting, setIsAccepting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const companyName = quest.company || quest.creator?.username || 'UMKM Lokal';
  const categoryName = typeof quest.category === 'string' ? quest.category : quest.category?.name || 'Umum';
  const rewardXp = quest.rewardXp || quest.xp || 500;
  const isStudent = currentUser?.role === 'STUDENT';
  const isUmkm = currentUser?.role === 'UMKM';

  const handleTerimaQuest = async () => {
    setIsAccepting(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/quests/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questId: quest.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setFeedback({ type: 'success', text: `Misi "${quest.title}" berhasil diambil! Mengalihkan ke dashboard...` });
        setTimeout(() => {
          router.push('/dashboard-siswa');
          router.refresh();
        }, 700);
      } else {
        setFeedback({ type: 'error', text: data.message || 'Gagal mengambil misi.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Koneksi ke server terputus.' });
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="flex justify-center items-center mt-4">
      <div className="bg-[#1A233A] border-4 border-[#F59E0B] rounded-3xl p-6 md:p-10 w-full max-w-4xl relative shadow-[0_0_40px_rgba(245,158,11,0.15)]">
        {/* Header: Nama UMKM & XP */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-400 shrink-0">
              <img
                src={getQuestCoverImage(quest)}
                alt={companyName}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-white font-bold text-lg md:text-xl tracking-wide block">
                {companyName}
              </span>
              <span className="text-xs text-[#F59E0B] font-semibold uppercase tracking-wider">
                {categoryName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <img src="/coin.png" alt="XP" className="w-9 h-9 md:w-11 md:h-11 object-contain" />
            <span className="text-xl md:text-3xl font-pixel text-white drop-shadow-md tabular-nums">
              +{formatXp(rewardXp)}
            </span>
          </div>
        </div>

        {/* Cover foto misi (4:3 aman) */}
        <div className="w-full max-w-xl mx-auto aspect-[4/3] rounded-2xl overflow-hidden border border-gray-700 mb-8 bg-[#0F172A]">
          <img
            src={getQuestCoverImage(quest)}
            alt={quest.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Judul Misi */}
        <div className="text-center mb-6 px-2">
          <h1 className="text-2xl md:text-4xl font-pixel text-white leading-snug drop-shadow-lg">
            {quest.title}
          </h1>
        </div>

        {/* Deskripsi */}
        <div className="text-center mb-8 px-2 md:px-10">
          <p className="text-gray-300 text-sm md:text-base leading-relaxed">
            {quest.description || 'Deskripsi misi belum ditambahkan oleh pembuat misi.'}
          </p>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`mb-6 rounded-xl px-4 py-3 text-sm font-semibold text-center border ${
              feedback.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/60 border-red-500/40 text-red-300'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Syarat & Tombol */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 border-t border-gray-700 pt-8">
          <div className="flex-1 w-full text-sm text-gray-300">
            <h3 className="text-white font-bold text-base mb-3">Syarat & Ketentuan (Requirements):</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Skill yang Dibutuhkan: Sesuai kategori misi ({categoryName}).</li>
              <li>Batas Waktu (Deadline): 3 hari setelah misi diambil.</li>
              <li>Format Pengumpulan: Tautan Google Drive, Figma, atau GitHub.</li>
            </ul>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-[240px] shrink-0">
            <Link href="/quest" className="w-full">
              <button
                type="button"
                className="w-full bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold font-poppins py-3 px-6 rounded-xl transition-all border-b-4 border-r-4 border-black active:translate-y-1 active:translate-x-1 active:border-0 text-center cursor-pointer"
              >
                KELUAR
              </button>
            </Link>

            {isStudent ? (
              <button
                type="button"
                onClick={handleTerimaQuest}
                disabled={isAccepting}
                className={`w-full font-bold font-poppins py-3 px-6 rounded-xl transition-all border-b-4 border-r-4 border-black active:translate-y-1 active:translate-x-1 active:border-0 cursor-pointer ${
                  isAccepting ? 'bg-gray-500 text-gray-300' : 'bg-[#F59E0B] hover:bg-[#D97706] text-black'
                }`}
              >
                {isAccepting ? 'MENGAMBIL...' : 'TERIMA QUEST'}
              </button>
            ) : isUmkm ? (
              <Link href="/dashboard-umkm/quest" className="w-full">
                <button
                  type="button"
                  className="w-full bg-[#3B82F6] hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl border-b-4 border-r-4 border-black cursor-pointer"
                >
                  KELOLA MISI UMKM
                </button>
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/login" className="w-full">
                  <button
                    type="button"
                    className="w-full bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold py-3 px-6 rounded-xl border-b-4 border-r-4 border-black cursor-pointer"
                  >
                    LOGIN UNTUK AMBIL
                  </button>
                </Link>
                <DemoQuickButtons layout="stack" studentLabel="Coba Demo Siswa" umkmLabel="Coba Demo UMKM" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
