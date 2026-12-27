'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

export default function ActiveQuest({ activeData = [] }) {
  const router = useRouter();
  const [selectedMission, setSelectedMission] = useState(null);
  const [linkQuest, setLinkQuest] = useState('');
  const [pesanUMKM, setPesanUMKM] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusBanner, setStatusBanner] = useState('');

  const safeActiveData = Array.isArray(activeData) ? activeData : [];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedMission(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openModal = (mission) => {
    setSelectedMission(mission);
    setLinkQuest(mission.fileUrl || '');
    setPesanUMKM(mission.feedback || '');
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!linkQuest.trim()) {
      setFormError('Tautan hasil kerja wajib diisi (contoh: https://figma.com/...).');
      return;
    }
    if (!selectedMission?.id) {
      setFormError('Data misi tidak ditemukan.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: selectedMission.id,
          fileUrl: linkQuest.trim(),
          pesanUMKM: pesanUMKM.trim(),
        }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSelectedMission(null);
        setStatusBanner(data.message || 'Hasil karya berhasil dikirim untuk ditinjau UMKM.');
        router.refresh();
      } else {
        setFormError(data.message || 'Gagal mengirim hasil karya.');
      }
    } catch {
      setFormError('Koneksi ke server terputus. Coba kirim ulang.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="active-quests-heading">
      <div className="flex items-center justify-between mb-3">
        <h2 id="active-quests-heading" className="font-display text-lg font-bold text-[#F2F2F0]">
          Misi Aktif ({safeActiveData.length})
        </h2>
        <Link href="/quest" className="text-xs font-medium text-[#A6A096] hover:text-[#F2F2F0]">
          Jelajahi misi terbuka
        </Link>
      </div>

      {statusBanner && (
        <div role="status" className="mb-4 p-3.5 bg-[#192820] text-[#6EE7B7] text-sm font-medium flex items-center justify-between gap-4">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner('')}
            className="text-xs underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {safeActiveData.length === 0 ? (
        <div className="bg-[#171614] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#F2F2F0]">Belum ada misi yang sedang dikerjakan</h3>
            <p className="mt-1 text-sm text-[#A6A096]">
              Pilih satu misi UMKM di papan misi untuk mulai mengerjakan brief nyata.
            </p>
          </div>
          <Link
            href="/quest"
            className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 text-sm font-bold shrink-0"
          >
            Buka Papan Misi
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {safeActiveData.map((mission) => {
            const isRevision = mission.status === 'REJECTED';
            const hasSubmitted = Boolean(mission.fileUrl && mission.fileUrl.trim());
            const cover = getQuestCoverImage(mission.quest);
            const statusText = isRevision
              ? 'Perlu revisi UMKM'
              : hasSubmitted
                ? 'Menunggu penilaian UMKM'
                : 'Belum dikumpulkan';
            const statusClass = isRevision
              ? 'text-[#F87171]'
              : hasSubmitted
                ? 'text-[#E8A317]'
                : 'text-[#D6CFC2]';

            return (
              <article
                key={mission.id}
                className="bg-[#171614] flex flex-col sm:flex-row overflow-hidden"
              >
                <div className="sm:w-52 aspect-[4/3] sm:aspect-auto shrink-0 bg-[#23211E] overflow-hidden">
                  <img
                    src={cover}
                    alt={mission.quest?.title || 'Sampul misi'}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${statusClass}`}>{statusText}</span>
                      <span className="text-[#E8A317] font-semibold tabular-nums">
                        +{formatXp(mission.quest?.rewardXp || 500)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#F2F2F0]">
                      {mission.quest?.title || 'Misi UMKM'}
                    </h3>
                    <p className="mt-1 text-xs text-[#A6A096]">
                      {mission.quest?.creator?.username || 'Mitra UMKM'} ·{' '}
                      {mission.quest?.category?.name || 'Umum'}
                    </p>
                    {isRevision && mission.umkmReview && (
                      <p className="mt-2.5 p-2.5 bg-[#2B1717] text-xs text-[#FCA5A5] leading-relaxed">
                        Catatan revisi: {mission.umkmReview}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openModal(mission)}
                      className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isRevision
                        ? 'Kirim Ulang Revisi'
                        : hasSubmitted
                          ? 'Perbarui Tautan Hasil'
                          : 'Kumpulkan Hasil'}
                    </button>
                    {hasSubmitted && (
                      <a
                        href={mission.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#A6A096] hover:text-[#F2F2F0] underline underline-offset-4"
                      >
                        Lihat tautan terkirim
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Clean Accessible Submission Modal */}
      {selectedMission && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
          onClick={() => setSelectedMission(null)}
        >
          <div
            className="w-full max-w-lg bg-[#171614] border border-[#2A2723] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="submit-modal-title" className="font-display text-xl font-bold text-[#F2F2F0]">
                  Kumpulkan hasil misi
                </h2>
                <p className="mt-1 text-sm text-[#A6A096]">
                  {selectedMission.quest?.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMission(null)}
                aria-label="Tutup jendela pengumpulan"
                className="p-1.5 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div role="alert" className="mt-4 p-3 bg-[#2B1717] text-[#FCA5A5] text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
              <div>
                <label htmlFor="submit-url" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Tautan hasil kerja
                </label>
                <input
                  id="submit-url"
                  type="url"
                  required
                  placeholder="https://figma.com/file/... atau https://github.com/..."
                  value={linkQuest}
                  onChange={(e) => setLinkQuest(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0E0D0C] border border-[#2A2723] text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
                />
                <p className="mt-1 text-xs text-[#A6A096]">
                  Pastikan tautan Google Drive, Figma, atau GitHub dapat diakses pemilik UMKM.
                </p>
              </div>

              <div>
                <label htmlFor="submit-note" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Catatan untuk UMKM (opsional)
                </label>
                <textarea
                  id="submit-note"
                  rows={3}
                  placeholder="Jelaskan singkat apa yang Anda buat atau bagian yang diperbarui..."
                  value={pesanUMKM}
                  onChange={(e) => setPesanUMKM(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0E0D0C] border border-[#2A2723] text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317] resize-none"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedMission(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-60 px-6 py-2.5 text-sm font-bold cursor-pointer"
                >
                  {isSubmitting ? 'Mengirim...' : 'Kirim Hasil'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
