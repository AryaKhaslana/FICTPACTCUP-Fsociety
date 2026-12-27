import React from 'react';
import { formatXp } from '@/lib/questMedia';

export default function FeedbackCard({ feedbackData = [] }) {
  const items = Array.isArray(feedbackData) ? feedbackData : [];

  if (items.length === 0) {
    return (
      <div className="py-4">
        <p className="text-sm font-medium text-[#F2F2F0]">Belum ada ulasan UMKM</p>
        <p className="mt-1 text-xs text-[#A6A096] leading-relaxed">
          Ulasan dan penilaian akan muncul di sini setelah UMKM menyetujui hasil misi Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-[#2A2723]">
      {items.map((item) => (
        <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#F2F2F0] truncate">
              {item.quest?.title || 'Misi Selesai'}
            </span>
            <span className="text-[#E8A317] font-semibold tabular-nums shrink-0">
              +{formatXp(item.quest?.rewardXp || 0)}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#D6CFC2] leading-relaxed">
            {item.umkmReview || 'Hasil disetujui tanpa catatan tambahan.'}
          </p>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A6A096]">
            <span>{item.quest?.creator?.username || 'Mitra UMKM'}</span>
            {item.rating ? <span className="tabular-nums">Nilai {item.rating}/5</span> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
