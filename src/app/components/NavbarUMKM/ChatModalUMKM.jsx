'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Send } from 'lucide-react';
import Pusher from 'pusher-js';
import { getInitials } from '@/lib/questMedia';

const INITIAL_STUDENTS = [
  { id: 1, name: 'Nadia Kusuma', topic: 'Desain Kemasan Botol Cold Brew 250ml' },
  { id: 2, name: 'Raka Pratama', topic: 'Poster Promo Paket Hemat' },
  { id: 3, name: 'Salsa Maharani', topic: 'Katalog Web Paket Kopi Literan' },
];

export default function ChatModalUMKM({ isOpen, onClose }) {
  const [activeChat, setActiveChat] = useState(INITIAL_STUDENTS[0]);
  const [inputText, setInputText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'student',
      text: 'Halo kak, file label 250ml sudah saya unggah di link Figma beserta preview cetak.',
      time: '10:42',
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    if (!pusherKey || pusherKey === 'demo_pusher_key') return;

    try {
      const pusher = new Pusher(pusherKey, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap1',
      });
      const channel = pusher.subscribe('chat-room');
      channel.bind('new-message', (data) => {
        if (data && data.senderRole !== 'UMKM') {
          setMessages((prev) => [...prev, { ...data, sender: 'student' }]);
        }
      });
      return () => {
        try {
          pusher.unsubscribe('chat-room');
        } catch {
          // ignore
        }
      };
    } catch {
      // Realtime skipped in offline mode
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const textToSend = inputText.trim();
    if (!textToSend || isSending) return;

    setIsSending(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSend }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Pesan gagal dikirim.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'umkm',
          text: textToSend,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setInputText('');
    } catch {
      setErrorMsg('Gagal terhubung ke server pesan.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="umkm-chat-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0C]/85 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[78dvh] bg-[#171614] border border-[#2A2723] flex flex-col md:flex-row overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-[#2A2723] bg-[#0E0D0C] flex flex-col max-h-44 md:max-h-none">
          <div className="px-5 py-4 border-b border-[#2A2723] flex items-center justify-between">
            <h2 id="umkm-chat-title" className="font-display text-base font-bold text-[#F2F2F0]">
              Pesan Siswa
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pesan"
              className="md:hidden p-1 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#2A2723]">
            {INITIAL_STUDENTS.map((c) => {
              const selected = activeChat.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveChat(c)}
                  className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                    selected ? 'bg-[#23211E] text-[#F2F2F0]' : 'hover:bg-[#171614] text-[#D6CFC2]'
                  }`}
                >
                  <span className="w-8 h-8 bg-[#2A2723] text-[#E8A317] text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(c.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{c.name}</p>
                    <p className="text-xs text-[#A6A096] truncate">{c.topic}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-6 py-4 border-b border-[#2A2723] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#F2F2F0] truncate">{activeChat.name}</p>
              <p className="text-xs text-[#A6A096] truncate">{activeChat.topic}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup ruang pesan"
              className="hidden md:block p-1.5 text-[#A6A096] hover:text-[#F2F2F0] cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((chat) => (
              <div
                key={chat.id}
                className={`flex ${chat.sender === 'umkm' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] px-4 py-3 text-sm leading-relaxed ${
                    chat.sender === 'umkm'
                      ? 'bg-[#E8A317] text-[#0E0D0C]'
                      : 'bg-[#23211E] text-[#F2F2F0]'
                  }`}
                >
                  <p>{chat.text}</p>
                  <span
                    className={`block text-xs mt-1.5 tabular-nums ${
                      chat.sender === 'umkm' ? 'text-[#0E0D0C]/75 text-right' : 'text-[#A6A096]'
                    }`}
                  >
                    {chat.time}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-4 border-t border-[#2A2723] bg-[#0E0D0C]">
            {errorMsg && (
              <p role="alert" className="mb-2 text-xs text-[#FCA5A5]">
                {errorMsg}
              </p>
            )}
            <div className="flex items-center gap-2">
              <label htmlFor="umkm-chat-input" className="sr-only">
                Tulis balasan untuk siswa
              </label>
              <input
                id="umkm-chat-input"
                type="text"
                maxLength={500}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Tulis balasan singkat untuk siswa..."
                className="flex-1 bg-[#171614] border border-[#2A2723] px-4 py-2.5 text-sm text-[#F2F2F0] placeholder-[#736E66] focus:border-[#E8A317]"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] disabled:opacity-40 px-4 py-2.5 text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send size={15} />
                <span>{isSending ? 'Mengirim' : 'Kirim'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
