'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, ExternalLink } from 'lucide-react';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

export default function PantauQuestList({ submissions = [] }) {
  const router = useRouter();
  const [selectedSub, setSelectedSub] = useState(null);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [banner, setBanner] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedSub(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openReview = (sub) => {
    setSelectedSub(sub);
    setReviewText(sub.umkmReview || '');
    setRating(5);
    setModalError('');
  };

  const handleAction = async (action) => {
    if (!selectedSub?.id) return;
    if (action === 'reject' && reviewText.trim().length < 5) {
      setModalError('Tuliskan catatan revisi minimal 5 karakter agar siswa tahu bagian yang perlu diperbaiki.');
      return;
    }

    setIsSubmitting(true);
    setModalError('');

    try {
      const payload =
        action === 'approve'
          ? {
              submissionId: selectedSub.id,
              rating,
              feedback: reviewText.trim() || 'Hasil pengerjaan sesuai kebutuhan usaha kami.',
            }
          : {
              submissionId: selectedSub.id,
              rejectMessage: reviewText.trim(),
            };

      const res = await fetch(`/api/submissions/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSelectedSub(null);
        setBanner(data.message || 'Penilaian tersimpan.');
        router.refresh();
      } else {
        setModalError(data.message || 'Gagal memproses penilaian.');
      }
    } catch {
      setModalError('Koneksi ke server terputus. Coba ulangi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeSubmissions = submissions.filter(
    (sub) => sub.status !== 'APPROVED' && sub.status !== 'COMPLETED'
  );

  return (
    <section aria-labelledby="pantau-heading">
      <div className="flex items-center justify-between mb-3">
        <h2 id="pantau-heading" className="font-display text-lg font-bold text-[#F2F2F0]">
          Antrean Penilaian Misi ({activeSubmissions.length})
        </h2>
      </div>

      {banner && (
        <div role="status" className="mb-4 p-3.5 bg-[#192820] text-[#6EE7B7] text-sm font-medium flex items-center justify-between gap-4">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="text-xs underline cursor-pointer">
            Tutup
          </button>
        </div>
      )}

      {activeSubmissions.length === 0 ? (
        <div className="bg-[#171614] p-8">
          <h3 className="text-base font-semibold text-[#F2F2F0]">Belum ada hasil siswa yang menunggu penilaian</h3>
          <p className="mt-1 text-sm text-[#A6A096]">
            Saat siswa mengirim tautan karya pada misi Anda, kiriman akan muncul di sini untuk disetujui atau diminta revisi.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {activeSubmissions.map((sub) => {
            const hasDeliverable = Boolean(sub.fileUrl && sub.fileUrl.trim());
            const isRevision = sub.status === 'REJECTED';
            const cover = getQuestCoverImage(sub.quest);
            const statusLabel = isRevision
              ? 'Menunggu perbaikan siswa'
              : hasDeliverable
                ? 'Siap Anda tinjau'
                : 'Sedang dikerjakan siswa';
            const statusColor = isRevision
              ? 'text-[#F87171]'
              : hasDeliverable
                ? 'text-[#E8A317]'
                : 'text-[#A6A096]';

            return (
              <article key={sub.id} className="bg-[#171614] flex flex-col sm:flex-row overflow-hidden">
                <div className="sm:w-52 aspect-[4/3] sm:aspect-auto shrink-0 bg-[#23211E] overflow-hidden">
                  <img
                    src={cover}
                    alt={sub.quest?.title || 'Sampul misi'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${statusColor}`}>{statusLabel}</span>
                      <span className="text-[#E8A317] font-semibold tabular-nums">
                        +{formatXp(sub.quest?.rewardXp || 500)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#F2F2F0]">
                      {sub.quest?.title || 'Misi UMKM'}
                    </h3>
                    <p className="mt-1 text-xs text-[#A6A096]">
                      Dikerjakan oleh {sub.student?.username || 'Siswa SMK'}
                    </p>
                    {sub.feedback && (
                      <p className="mt-2 text-xs text-[#D6CFC2] line-clamp-2">
                        Catatan siswa: &ldquo;{sub.feedback}&rdquo;
                      </p>
                    )}
                  </div>

                  <div>
                    {hasDeliverable && !isRevision ? (
                      <button
                        type="button"
                        onClick={() => openReview(sub)}
                        className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Tinjau Hasil Karya
                      </button>
                    ) : (
                      <span className="text-xs text-[#A6A096]">
                        {isRevision
                          ? 'Menunggu siswa mengirim tautan hasil revisi.'
                          : 'Siswa belum melampirkan tautan hasil akhir.'}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedSub && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
          onClick={() => setSelectedSub(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#171614] border border-[#2A2723] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="review-modal-title" className="font-display text-xl font-bold text-[#F2F2F0]">
                  Penilaian hasil siswa
                </h2>
                <p className="mt-1 text-sm text-[#A6A096]">
                  {selectedSub.quest?.title} · oleh {selectedSub.student?.username}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                aria-label="Tutup jendela penilaian"
                className="p-1.5 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div role="alert" className="mt-4 p-3 bg-[#2B1717] text-[#FCA5A5] text-sm">
                {modalError}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#0E0D0C] p-4 border border-[#2A2723]">
                <p className="text-xs text-[#A6A096] mb-1.5">Tautan hasil kerja</p>
                <a
                  href={selectedSub.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E8A317] hover:underline break-all"
                >
                  <span>{selectedSub.fileUrl}</span>
                  <ExternalLink size={14} className="shrink-0" />
                </a>
              </div>
              <div className="bg-[#0E0D0C] p-4 border border-[#2A2723]">
                <p className="text-xs text-[#A6A096] mb-1.5">Catatan dari siswa</p>
                <p className="text-sm text-[#D6CFC2] leading-relaxed">
                  {selectedSub.feedback || 'Tidak ada catatan tambahan dari siswa.'}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#F2F2F0] mb-2">
                  Nilai kualitas pengerjaan (1 sampai 5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`w-10 h-10 text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        rating === num
                          ? 'bg-[#E8A317] text-[#0E0D0C]'
                          : 'bg-[#0E0D0C] text-[#A6A096] border border-[#2A2723] hover:text-[#F2F2F0]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="umkm-review-note" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Ulasan persetujuan atau catatan revisi
                </label>
                <textarea
                  id="umkm-review-note"
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Tulis apresiasi untuk portofolio siswa atau jelaskan bagian yang perlu direvisi..."
                  className="w-full px-3.5 py-2.5 bg-[#0E0D0C] border border-[#2A2723] text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317] resize-none"
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleAction('reject')}
                  className="px-5 py-2.5 text-sm font-bold bg-[#2B1717] text-[#FCA5A5] hover:bg-[#3F1D1D] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? 'Memproses...' : 'Minta Revisi'}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleAction('approve')}
                  className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-60 px-6 py-2.5 text-sm font-bold cursor-pointer"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Setujui & Beri XP'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
