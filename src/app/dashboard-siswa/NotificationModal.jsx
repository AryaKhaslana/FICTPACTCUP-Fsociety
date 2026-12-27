'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Briefcase, Inbox } from 'lucide-react';

export default function NotificationModal({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const fetchNotifData = async () => {
      setIsLoading(true);
      setErrorMsg('');
      try {
        const res = await fetch('/api/notifications');
        const response = await res.json();
        if (!active) return;
        if (res.ok && response.success) {
          setNotifications(Array.isArray(response.data) ? response.data : []);
        } else {
          setErrorMsg(response.message || 'Gagal memuat kotak masuk.');
        }
      } catch {
        if (active) setErrorMsg('Gagal terhubung ke server saat memuat notifikasi.');
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchNotifData();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleMarkAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notif) => ({
        ...notif,
        unread: false,
        isDimmed: true,
        isRedText: false,
      }))
    );
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0C]/85 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#171614] border border-[#2A2723] flex flex-col max-h-[82dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#2A2723]">
          <h2 id="notif-modal-title" className="font-display text-lg font-bold text-[#F2F2F0]">
            Kotak masuk
          </h2>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={notifications.length === 0 || isLoading}
              className="px-3 py-1.5 text-xs font-semibold bg-[#23211E] hover:bg-[#2F2C28] text-[#F2F2F0] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Tandai sudah dibaca
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup notifikasi"
              className="p-1.5 text-[#A6A096] hover:text-[#F2F2F0] transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="py-16 text-center text-sm text-[#A6A096]">Memuat aktivitas terbaru...</div>
          ) : errorMsg ? (
            <div role="alert" className="m-6 p-4 bg-[#2B1717] text-[#FCA5A5] text-sm">
              {errorMsg}
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-16 px-6 text-center flex flex-col items-center">
              <Inbox size={28} className="text-[#A6A096] mb-3" />
              <p className="text-sm font-semibold text-[#F2F2F0]">Belum ada notifikasi baru</p>
              <p className="mt-1 text-xs text-[#A6A096] max-w-xs">
                Pembaruan status misi, revisi, dan persetujuan XP akan muncul di sini.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#2A2723]">
              {notifications.map((notif) => (
                <li
                  key={notif.id}
                  className={`flex items-start gap-3.5 px-6 py-4 transition-colors ${
                    notif.unread ? 'bg-[#23211E]/55' : ''
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {notif.type === 'success' ? (
                      <CheckCircle2 size={18} className="text-[#E8A317]" />
                    ) : notif.type === 'warning' ? (
                      <AlertCircle size={18} className="text-[#FCA5A5]" />
                    ) : (
                      <Briefcase size={18} className="text-[#D6CFC2]" />
                    )}
                  </span>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-relaxed ${
                        notif.isRedText
                          ? 'text-[#FCA5A5]'
                          : notif.isDimmed
                          ? 'text-[#A6A096]'
                          : 'text-[#F2F2F0]'
                      }`}
                    >
                      {notif.text}{' '}
                      {notif.highlight && (
                        <span className="font-semibold text-[#E8A317]">{notif.highlight}</span>
                      )}
                    </p>
                    {notif.time && (
                      <p className="mt-1 text-xs text-[#A6A096] tabular-nums">{notif.time}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
