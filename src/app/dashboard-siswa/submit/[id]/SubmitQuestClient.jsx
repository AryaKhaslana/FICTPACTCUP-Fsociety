'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { formatXp } from '@/lib/questMedia';

export default function SubmitQuestClient({ submission }) {
  const router = useRouter();
  const [fileUrl, setFileUrl] = useState(submission.fileUrl || '');
  const [pesanUMKM, setPesanUMKM] = useState(submission.feedback || '');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const quest = submission.quest;
  const companyName = quest?.creator?.username || 'UMKM Lokal';
  const categoryName = quest?.category?.name || 'Umum';
  const rewardXp = quest?.rewardXp || 500;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = fileUrl.trim();
    if (!cleaned || (!cleaned.startsWith('http://') && !cleaned.startsWith('https://'))) {
      setMessage({
        type: 'error',
        text: 'Tautan hasil pengerjaan wajib diawali https:// atau http://.',
      });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: submission.id,
          fileUrl: cleaned,
          pesanUMKM: pesanUMKM.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: 'success',
          text: 'Karya berhasil dikirim ke mitra UMKM. Mengalihkan ke dashboard...',
        });
        setTimeout(() => {
          router.push('/dashboard-siswa');
          router.refresh();
        }, 1200);
      } else {
        setMessage({
          type: 'error',
          text: data.message || 'Gagal mengumpulkan karya.',
        });
      }
    } catch {
      setMessage({
        type: 'error',
        text: 'Koneksi ke server bermasalah. Silakan coba lagi.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard-siswa"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Kembali ke Dashboard Siswa</span>
      </Link>

      <section className="bg-[#0F172A] border border-gray-700 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-gray-700">
          <div>
            <p className="text-sm text-gray-400">
              {companyName} · {categoryName}
            </p>
            <h1 className="mt-1 font-pixel text-lg md:text-2xl font-bold text-white leading-snug">
              {quest?.title}
            </h1>
          </div>
          <span className="text-lg font-bold text-[#F59E0B] tabular-nums">
            +{formatXp(rewardXp)}
          </span>
        </div>

        <p className="mt-5 text-sm text-gray-300 leading-relaxed bg-[#11131A] border border-gray-800 rounded-xl p-4">
          {quest?.description}
        </p>

        {message && (
          <div
            role="alert"
            className={`mt-6 p-4 flex items-center gap-3 text-sm ${
              message.type === 'success'
                ? 'bg-[#14261C] text-[#A7F3D0]'
                : 'bg-[#2B1717] text-[#FCA5A5]'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="submit-url" className="block text-sm font-semibold text-white mb-2">
              Tautan hasil karya (Google Drive, Figma, atau GitHub)
            </label>
            <input
              id="submit-url"
              type="url"
              required
              placeholder="https://figma.com/file/... atau https://drive.google.com/..."
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              className="w-full bg-[#11131A] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F59E0B]"
            />
          </div>

          <div>
            <label htmlFor="submit-note" className="block text-sm font-semibold text-white mb-2">
              Catatan untuk UMKM (opsional)
            </label>
            <textarea
              id="submit-note"
              rows={4}
              placeholder="Jelaskan secara singkat isi file atau perubahan yang sudah dibuat."
              value={pesanUMKM}
              onChange={(e) => setPesanUMKM(e.target.value)}
              className="w-full bg-[#11131A] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F59E0B] resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Link
              href="/dashboard-siswa"
              className="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#F59E0B] hover:bg-[#D97706] text-black disabled:opacity-50 px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-[0_4px_0_0_#996E00] active:translate-y-1 active:shadow-none cursor-pointer"
            >
              <Send size={15} />
              <span>{isLoading ? 'Mengirim...' : 'Kumpulkan Karya'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
