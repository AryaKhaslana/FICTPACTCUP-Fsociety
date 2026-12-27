'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, X, ExternalLink } from 'lucide-react';
import { formatXp } from '@/lib/questMedia';

const SYSTEM_RATES = {
  'Desain Grafis': { rank: 'C', xp: 750, label: 'Cepat' },
  'UI/UX Design': { rank: 'B', xp: 900, label: 'Menengah' },
  'Video Editing': { rank: 'A', xp: 850, label: 'Produksi' },
  'Web Development': { rank: 'S', xp: 1200, label: 'Lengkap' },
};

export default function KanbanBoard({ quests = [] }) {
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [banner, setBanner] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    kategori: 'UI/UX Design',
    xp: 900,
  });

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [reviewMode, setReviewMode] = useState('review'); // 'review' | 'approve'
  const [rejectMessage, setRejectMessage] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setSelectedSubmission(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredQuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quests;
    return quests.filter(
      (item) =>
        (item.title || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.category?.name || '').toLowerCase().includes(q)
    );
  }, [quests, query]);

  const columns = useMemo(() => {
    const open = [];
    const progress = [];
    const review = [];
    const done = [];

    filteredQuests.forEach((quest) => {
      const sub = quest.submissions && quest.submissions.length > 0 ? quest.submissions[0] : null;
      if (!sub && quest.status === 'OPEN') {
        open.push(quest);
      } else if (sub?.status === 'APPROVED' || quest.status === 'COMPLETED') {
        done.push(quest);
      } else if (sub?.status === 'PENDING' && sub.fileUrl) {
        review.push(quest);
      } else {
        progress.push(quest);
      }
    });

    return [
      { id: 'open', title: 'Terbuka', items: open },
      { id: 'progress', title: 'Dikerjakan', items: progress },
      { id: 'review', title: 'Menunggu ACC', items: review },
      { id: 'done', title: 'Selesai', items: done },
    ];
  }, [filteredQuests]);

  const selectCategory = (kategori) => {
    const rate = SYSTEM_RATES[kategori] || SYSTEM_RATES['UI/UX Design'];
    setFormData((prev) => ({ ...prev, kategori, xp: rate.xp }));
  };

  const handleCreateQuest = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setModalError('');
    try {
      const res = await fetch('/api/quests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          kategori: formData.kategori,
          xp: Number(formData.xp),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsModalOpen(false);
        setFormData({ title: '', description: '', kategori: 'UI/UX Design', xp: 900 });
        setBanner({ type: 'success', text: 'Misi baru berhasil diterbitkan ke papan terbuka.' });
        router.refresh();
      } else {
        setModalError(data.message || 'Gagal menerbitkan misi baru.');
      }
    } catch {
      setModalError('Koneksi ke server terputus. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewAction = async (action) => {
    if (!selectedSubmission) return;
    if (action === 'reject' && !rejectMessage.trim()) {
      setModalError('Tuliskan catatan revisi agar siswa tahu bagian yang perlu diperbaiki.');
      return;
    }

    setIsSubmitting(true);
    setModalError('');
    try {
      const payload =
        action === 'reject'
          ? { submissionId: selectedSubmission.id, rejectMessage: rejectMessage.trim() }
          : {
              submissionId: selectedSubmission.id,
              feedback: feedbackText.trim() || 'Karya disetujui.',
              rating,
            };

      const res = await fetch(`/api/submissions/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedSubmission(null);
        setRejectMessage('');
        setFeedbackText('');
        setRating(5);
        setBanner({
          type: 'success',
          text:
            action === 'approve'
              ? 'Karya disetujui dan XP siswa sudah ditambahkan.'
              : 'Permintaan revisi sudah dikirim ke siswa.',
        });
        router.refresh();
      } else {
        setModalError(data.message || 'Gagal memproses peninjauan.');
      }
    } catch {
      setModalError('Koneksi bermasalah saat memproses peninjauan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2F0]">
            Kelola Misi UMKM
          </h1>
          <p className="mt-1 text-sm text-[#A6A096]">
            Pantau alur misi dari publikasi sampai karya siswa selesai disetujui.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setModalError('');
            setIsModalOpen(true);
          }}
          className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer self-start"
        >
          <Plus size={16} />
          <span>Terbitkan Misi Baru</span>
        </button>
      </div>

      {banner && (
        <div
          role="status"
          className={`px-4 py-3 text-sm flex items-center justify-between gap-4 ${
            banner.type === 'success'
              ? 'bg-[#14261C] text-[#A7F3D0]'
              : 'bg-[#2B1717] text-[#FCA5A5]'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Tutup pemberitahuan"
            className="text-xs underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A6A096]" />
        <label htmlFor="kanban-search" className="sr-only">
          Cari misi UMKM
        </label>
        <input
          id="kanban-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul atau kategori misi..."
          className="w-full bg-[#171614] border border-[#2A2723] pl-10 pr-4 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {columns.map((col) => (
          <div key={col.id} className="bg-[#171614] border border-[#2A2723] p-4 min-h-[360px]">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#2A2723]">
              <h2 className="text-sm font-bold text-[#F2F2F0]">{col.title}</h2>
              <span className="text-xs text-[#A6A096] tabular-nums">{col.items.length}</span>
            </div>

            {col.items.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#A6A096]">Belum ada misi</p>
            ) : (
              <div className="space-y-3">
                {col.items.map((quest) => {
                  const sub = quest.submissions?.[0] || null;
                  const workerName = sub?.student?.username || null;
                  const canReview = sub?.status === 'PENDING' && Boolean(sub.fileUrl);

                  return (
                    <article
                      key={quest.id}
                      className="bg-[#0E0D0C] border border-[#2A2723] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#A6A096] truncate">
                          {quest.category?.name || 'Umum'}
                        </span>
                        <span className="font-bold text-[#E8A317] tabular-nums shrink-0">
                          +{formatXp(quest.rewardXp || 0)}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[#F2F2F0] leading-snug">
                        {quest.title}
                      </h3>
                      <p className="text-xs text-[#A6A096] line-clamp-2 leading-relaxed">
                        {quest.description}
                      </p>

                      {workerName && (
                        <p className="text-xs text-[#D6CFC2] pt-2 border-t border-[#2A2723]">
                          Siswa: <span className="font-semibold text-[#F2F2F0]">{workerName}</span>
                        </p>
                      )}

                      {canReview && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSubmission({ ...sub, questTitle: quest.title });
                            setReviewMode('review');
                            setModalError('');
                          }}
                          className="w-full mt-2 xp-chamfer bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] py-2 text-xs font-bold transition-colors cursor-pointer"
                        >
                          Tinjau Karya
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal Terbitkan Misi Baru */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-quest-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0C]/85 px-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#171614] border border-[#2A2723] p-6 sm:p-8 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#2A2723]">
              <h2 id="create-quest-title" className="font-display text-xl font-bold text-[#F2F2F0]">
                Terbitkan Misi Baru
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal misi"
                className="p-1 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div role="alert" className="mt-4 p-3 bg-[#2B1717] text-[#FCA5A5] text-sm">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateQuest} className="mt-5 space-y-5">
              <div>
                <label htmlFor="quest-title" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Judul misi
                </label>
                <input
                  id="quest-title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Desain Menu QR untuk Kedai Kopi"
                  className="w-full bg-[#0E0D0C] border border-[#2A2723] px-4 py-2.5 text-sm text-[#F2F2F0] focus:border-[#E8A317]"
                />
              </div>

              <div>
                <label htmlFor="quest-desc" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                  Deskripsi dan hasil yang diharapkan
                </label>
                <textarea
                  id="quest-desc"
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan ukuran, format file, dan kebutuhan usaha Anda."
                  className="w-full bg-[#0E0D0C] border border-[#2A2723] px-4 py-2.5 text-sm text-[#F2F2F0] focus:border-[#E8A317]"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#F2F2F0] mb-2">
                  Kategori dan standar XP
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(SYSTEM_RATES).map(([kat, info]) => {
                    const active = formData.kategori === kat;
                    return (
                      <button
                        type="button"
                        key={kat}
                        onClick={() => selectCategory(kat)}
                        className={`p-3 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E8A317] text-[#0E0D0C] border-[#E8A317]'
                            : 'bg-[#0E0D0C] text-[#D6CFC2] border-[#2A2723] hover:border-[#A6A096]'
                        }`}
                      >
                        <span className="block text-xs font-bold">{kat}</span>
                        <span className="block text-xs mt-1 tabular-nums opacity-85">
                          +{info.xp} XP
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-sm text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-50 px-6 py-2.5 text-sm font-bold transition-colors cursor-pointer"
                >
                  {isLoading ? 'Menerbitkan...' : 'Terbitkan Misi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tinjau Karya */}
      {selectedSubmission && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0C]/85 px-4"
          onClick={() => setSelectedSubmission(null)}
        >
          <div
            className="w-full max-w-xl bg-[#171614] border border-[#2A2723] p-6 sm:p-8 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#2A2723]">
              <div>
                <h2 id="review-modal-title" className="font-display text-xl font-bold text-[#F2F2F0]">
                  Tinjau Karya Siswa
                </h2>
                <p className="text-xs text-[#A6A096] mt-0.5">{selectedSubmission.questTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                aria-label="Tutup modal tinjau"
                className="p-1 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div role="alert" className="mt-4 p-3 bg-[#2B1717] text-[#FCA5A5] text-sm">
                {modalError}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div className="bg-[#0E0D0C] border border-[#2A2723] p-4 space-y-2">
                <p className="text-xs text-[#A6A096]">
                  Dikumpulkan oleh{' '}
                  <span className="font-semibold text-[#F2F2F0]">
                    {selectedSubmission.student?.username || 'Siswa SMK'}
                  </span>
                </p>
                {selectedSubmission.feedback && (
                  <p className="text-sm text-[#D6CFC2] leading-relaxed">
                    {selectedSubmission.feedback}
                  </p>
                )}
                <a
                  href={selectedSubmission.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8A317] hover:underline pt-1"
                >
                  <span>Buka Tautan Hasil Karya</span>
                  <ExternalLink size={14} />
                </a>
              </div>

              {reviewMode === 'review' ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="kanban-reject-note" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                      Catatan revisi (isi jika perlu perbaikan)
                    </label>
                    <textarea
                      id="kanban-reject-note"
                      rows={3}
                      value={rejectMessage}
                      onChange={(e) => setRejectMessage(e.target.value)}
                      placeholder="Contoh: Mohon perbesar ukuran font harga agar jelas di cetak."
                      className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] focus:border-[#E8A317]"
                    />
                  </div>
                  <div className="flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleReviewAction('reject')}
                      className="px-4 py-2.5 text-sm font-semibold border border-[#2A2723] bg-[#23211E] hover:bg-[#2B1717] text-[#FCA5A5] cursor-pointer"
                    >
                      Minta Revisi
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setModalError('');
                        setReviewMode('approve');
                      }}
                      className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] px-5 py-2.5 text-sm font-bold cursor-pointer"
                    >
                      Setujui & Beri Nilai
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-[#F2F2F0] mb-2">Nilai hasil karya (1 sampai 5)</p>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() => setRating(score)}
                          className={`w-10 h-10 text-sm font-bold tabular-nums border transition-colors cursor-pointer ${
                            rating === score
                              ? 'bg-[#E8A317] text-[#0E0D0C] border-[#E8A317]'
                              : 'bg-[#0E0D0C] text-[#D6CFC2] border-[#2A2723] hover:border-[#A6A096]'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="kanban-approve-note" className="block text-sm font-semibold text-[#F2F2F0] mb-1.5">
                      Ulasan singkat untuk portofolio siswa
                    </label>
                    <textarea
                      id="kanban-approve-note"
                      rows={3}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Contoh: Desain rapi, langsung kami pakai di meja kedai."
                      className="w-full bg-[#0E0D0C] border border-[#2A2723] px-3.5 py-2.5 text-sm text-[#F2F2F0] focus:border-[#E8A317]"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setReviewMode('review')}
                      className="px-4 py-2.5 text-sm text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
                    >
                      Kembali
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleReviewAction('approve')}
                      className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-50 px-5 py-2.5 text-sm font-bold cursor-pointer"
                    >
                      {isSubmitting ? 'Memproses...' : 'Setujui & Cairkan XP'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
