'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

export default function QuestDetailClient({ quest, userRole = null }) {
  const router = useRouter();
  const [isAccepting, setIsAccepting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const isGuest = !userRole;
  const isUmkm = userRole === 'UMKM';
  const isOpen = quest.status === 'OPEN';
  const cover = getQuestCoverImage(quest);

  const handleAcceptQuest = async () => {
    setIsAccepting(true);
    setFeedbackMsg(null);

    try {
      // If guest clicks the quick-accept button, start Demo Student session first then accept!
      if (isGuest) {
        const demoRes = await fetch('/api/auth/demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'STUDENT' }),
        });
        if (!demoRes.ok) {
          setFeedbackMsg({ type: 'error', text: 'Gagal memulai sesi Demo Siswa.' });
          setIsAccepting(false);
          return;
        }
      }

      const response = await fetch('/api/quests/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questId: quest.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setFeedbackMsg({
          type: 'success',
          text: 'Misi berhasil diambil. Mengarahkan ke Beranda Siswa...',
        });
        setTimeout(() => {
          window.location.href = '/dashboard-siswa';
        }, 700);
      } else {
        setFeedbackMsg({
          type: 'error',
          text: data.message || 'Gagal mengambil misi.',
        });
        router.refresh();
      }
    } catch {
      setFeedbackMsg({
        type: 'error',
        text: 'Koneksi ke server terputus. Coba ulangi beberapa saat lagi.',
      });
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <Link
        href="/quest"
        className="inline-flex items-center gap-2 text-sm text-[#A6A096] hover:text-[#F2F2F0] transition-colors w-max"
      >
        <ArrowLeft size={16} />
        <span>Kembali ke Papan Misi</span>
      </Link>

      {/* Object Header Card (taste-skill app detail pattern) */}
      <header className="bg-[#171614] p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-20 bg-[#23211E] shrink-0 overflow-hidden">
            <img src={cover} alt={quest.title} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#F2F2F0] leading-snug">
              {quest.title}
            </h1>
            <p className="mt-1 text-sm text-[#A6A096]">
              {quest.company} · {quest.lokasi} · {quest.categoryName}
            </p>
            <p className="mt-1 text-xs font-semibold tabular-nums text-[#E8A317]">
              Hadiah +{formatXp(quest.rewardXp)} · Status:{' '}
              {isOpen ? 'Terbuka' : quest.status === 'IN_PROGRESS' ? 'Sedang dikerjakan' : 'Selesai'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isUmkm ? (
            <Link
              href="/dashboard-umkm/quest"
              className="xp-chamfer bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] px-5 py-2.5 text-sm font-semibold"
            >
              Kelola di Dashboard UMKM
            </Link>
          ) : isOpen ? (
            <button
              type="button"
              onClick={handleAcceptQuest}
              disabled={isAccepting}
              className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-60 px-6 py-3 text-sm font-bold transition-colors cursor-pointer"
            >
              {isAccepting
                ? 'Memproses...'
                : isGuest
                  ? 'Ambil Misi (Masuk Demo Siswa)'
                  : 'Ambil Misi Ini'}
            </button>
          ) : (
            <span className="px-4 py-2 bg-[#23211E] text-xs font-semibold text-[#A6A096]">
              Misi tidak lagi terbuka
            </span>
          )}
        </div>
      </header>

      {feedbackMsg && (
        <div
          role={feedbackMsg.type === 'error' ? 'alert' : 'status'}
          className={`p-4 text-sm font-medium ${
            feedbackMsg.type === 'success'
              ? 'bg-[#192820] text-[#6EE7B7]'
              : 'bg-[#2B1717] text-[#FCA5A5]'
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}

      {/* Clean 6-column detail grid */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-5">
        <section className="lg:col-span-4 bg-[#171614] p-6">
          <h2 className="font-display text-base font-bold text-[#F2F2F0]">Brief Pekerjaan</h2>
          <p className="mt-3 text-base text-[#D6CFC2] leading-relaxed whitespace-pre-line">
            {quest.description}
          </p>
        </section>

        <aside className="lg:col-span-2 bg-[#171614] p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#F2F2F0]">Ketentuan Pengumpulan</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#A6A096] leading-relaxed">
              <li>Bidang utama: {quest.categoryName}.</li>
              <li>Kirim tautan publik (Figma, GitHub, atau Google Drive) dari halaman Beranda Siswa.</li>
              <li>XP diberikan otomatis setelah pemilik UMKM menyetujui hasil Anda.</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-[#2A2723]">
            <p className="text-xs text-[#A6A096]">Pemilik Misi</p>
            <p className="mt-1 text-sm font-semibold text-[#F2F2F0]">{quest.company}</p>
            <p className="text-xs text-[#A6A096] mt-0.5">{quest.kategoriBisnis} · {quest.lokasi}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
