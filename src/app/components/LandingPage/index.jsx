'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Shuffle, Check } from 'lucide-react';
import { getQuestCoverImage, formatXp, getStudentRank } from '@/lib/questMedia';

const WORKFLOW_STEPS = [
  {
    id: 0,
    title: 'Ambil',
    desc: 'Siswa memilih misi terbuka sesuai bidang keahlian: desain grafis, UI/UX, website, atau penyuntingan video.',
    note: 'Contoh: Nadia mengambil misi Kartu Menu QR dari Kedai Kopi Kopium (+900 XP).',
  },
  {
    id: 1,
    title: 'Kerjakan',
    desc: 'Hasil kerja dikirim lewat tautan Figma, GitHub, atau Google Drive disertai catatan singkat untuk pemilik UMKM.',
    note: 'Contoh: File desain CMYK & pratinjau mobile dikirim lewat tombol Kumpulkan Karya.',
  },
  {
    id: 2,
    title: 'Verifikasi',
    desc: 'UMKM meninjau langsung, meminta revisi jika perlu, atau menyetujui agar siswa mendapat XP dan catatan portofolio.',
    note: 'Contoh: Pemilik kedai memberi nilai 5/5 dan +900 XP masuk otomatis ke peringkat siswa.',
  },
];

// Interactive 144-tile chamfered flow diagram that responds when user selects Ambil / Kerjakan / Verifikasi
function ManyIntoOneDiagram({ activeStep }) {
  const tiles = [];
  let idx = 0;

  for (let i = 0; i < 48; i++) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const jitterX = Math.sin(i * 19.3) * 14;
    const jitterY = Math.cos(i * 11.7) * 14;
    const x = 16 + col * 36 + jitterX;
    const y = 26 + row * 32 + jitterY;
    const lit = activeStep === 0;
    tiles.push({
      key: `l-${idx++}`,
      x,
      y,
      fill: lit ? (i % 3 === 0 ? '#E8A317' : '#D6CFC2') : i % 2 === 0 ? '#4B4742' : '#35322E',
    });
  }

  for (let i = 0; i < 48; i++) {
    const col = i % 16;
    const row = Math.floor(i / 16);
    const x = 390 + col * 18;
    const y = 94 + row * 18;
    const lit = activeStep === 1;
    tiles.push({
      key: `m-${idx++}`,
      x,
      y,
      fill: lit ? (row === 1 ? '#E8A317' : '#F2F2F0') : row === 1 ? '#A6A096' : '#57534E',
    });
  }

  for (let i = 0; i < 48; i++) {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const x = 768 + col * 26;
    const y = 52 + row * 34;
    const lit = activeStep === 2;
    tiles.push({
      key: `r-${idx++}`,
      x,
      y,
      fill: lit ? '#E8A317' : '#785819',
    });
  }

  return (
    <svg
      viewBox="0 0 1090 230"
      role="img"
      aria-label="Diagram interaktif 144 ubin: dari kebutuhan UMKM tersebar menjadi brief terstruktur hingga portofolio siswa"
      className="w-full h-auto block"
    >
      {tiles.map((t) => (
        <polygon
          key={t.key}
          points={`${t.x},${t.y} ${t.x + 9},${t.y} ${t.x + 12},${t.y + 3} ${t.x + 12},${t.y + 12} ${t.x + 3},${t.y + 12} ${t.x},${t.y + 9}`}
          fill={t.fill}
          style={{ transition: 'fill 320ms ease' }}
        />
      ))}
    </svg>
  );
}

const HERO_DECK_FALLBACK = [
  {
    id: 501,
    title: 'Menu QR Kedai Kopium',
    company: 'Kedai Kopi Kopium',
    category: 'UI/UX Design',
    rewardXp: 900,
    image: '/photos/kopium-cafe.jpg',
  },
  {
    id: 509,
    title: 'Web Kalkulator Sablon Kaos',
    company: 'Studio Sablon Karya Muda',
    category: 'Web Development',
    rewardXp: 1100,
    image: '/photos/smk-studio.jpg',
  },
  {
    id: 503,
    title: 'Identitas Kemasan Nasgor',
    company: 'Warung Nasgor Cak Hadi',
    category: 'Desain Grafis',
    rewardXp: 750,
    image: '/photos/kuliner-umkm.jpg',
  },
];

const DEFAULT_SPECIMENS = [
  {
    id: 501,
    title: 'Kartu Menu QR Kedai Kopium',
    company: 'Kedai Kopi Kopium',
    category: 'UI/UX Design',
    rewardXp: 900,
    image: '/photos/kopium-cafe.jpg',
  },
  {
    id: 509,
    title: 'Kalkulator Sablon Kaos Online',
    company: 'Studio Sablon Karya Muda',
    category: 'Web Development',
    rewardXp: 1100,
    image: '/photos/smk-studio.jpg',
  },
  {
    id: 508,
    title: 'Menu Paket Ayam Geprek',
    company: 'Ayam Geprek Mbok Darmi',
    category: 'Desain Grafis',
    rewardXp: 700,
    image: '/ayam-geprek.jpg',
  },
  {
    id: 503,
    title: 'Logo & Kemasan Nasgor Cak Hadi',
    company: 'Warung Nasgor Cak Hadi',
    category: 'Desain Grafis',
    rewardXp: 750,
    image: '/photos/kuliner-umkm.jpg',
  },
  {
    id: 504,
    title: 'Video Reels Bakso Urat Murni',
    company: 'Bakso Urat Murni',
    category: 'Video Editing',
    rewardXp: 850,
    image: '/photos/video-craft.jpg',
  },
];

const SIMULATOR_TASKS = [
  { id: 'qr', label: 'Menu QR Kedai Kopium', xp: 900 },
  { id: 'web', label: 'Katalog Kopi Literan', xp: 1200 },
  { id: 'reels', label: 'Reels Bakso Urat 30 dtk', xp: 850 },
];

const MARQUEE_ITEMS = [
  'UI/UX Design',
  'Menu QR Kedai Kopi',
  'Surabaya',
  'Web Katalog UMKM',
  'Sidoarjo',
  'Desain Kemasan Cetak',
  'Malang',
  'Video Reels Kuliner',
  'Portofolio Siswa SMK',
];

const SPECIMEN_TILES = ['#1E2820', '#1C232B', '#2B201A', '#1C232B', '#1E2820'];
const FILTER_CATS = ['Semua', 'UI/UX Design', 'Web Development', 'Desain Grafis', 'Video Editing'];

export default function LandingPage({ initialQuests = [] }) {
  const router = useRouter();
  const [deckIndex, setDeckIndex] = useState(0);
  const [activeMode, setActiveMode] = useState('STUDENT');
  const [checkedTasks, setCheckedTasks] = useState(['qr']);
  const [activeStep, setActiveStep] = useState(2);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [demoLoading, setDemoLoading] = useState(null);
  const [demoError, setDemoError] = useState('');

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.setAttribute('data-reveal', 'visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const handleQuickDemo = async (role) => {
    setDemoLoading(role);
    setDemoError('');
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const target =
          data.redirectTo || (role === 'UMKM' ? '/dashboard-umkm' : '/dashboard-siswa');
        router.push(target);
        router.refresh();
      } else {
        setDemoError(data.message || 'Gagal memulai sesi demo.');
        setDemoLoading(null);
      }
    } catch {
      setDemoError('Koneksi terputus saat menyiapkan akun demo.');
      setDemoLoading(null);
    }
  };

  const specimens =
    initialQuests.length >= 5
      ? initialQuests.slice(0, 5).map((q) => ({
          id: q.id,
          title: q.title,
          company: q.creator?.username || 'Mitra UMKM',
          category: q.category?.name || 'Misi UMKM',
          rewardXp: q.rewardXp || 500,
          image: getQuestCoverImage(q),
        }))
      : DEFAULT_SPECIMENS;

  const prioritizedForDeck = [
    ...specimens.filter((s) => `${s.company} ${s.title}`.toLowerCase().includes('kopi')),
    ...specimens.filter((s) => !`${s.company} ${s.title}`.toLowerCase().includes('kopi')),
  ];

  const deckCards = HERO_DECK_FALLBACK.map((fallback, idx) => {
    const q = prioritizedForDeck[idx];
    if (!q) return fallback;
    return {
      ...fallback,
      id: q.id,
      title: q.title,
      company: q.company,
      category: q.category,
      rewardXp: q.rewardXp,
      image: q.image || fallback.image,
    };
  });

  const filteredSpecimens =
    activeCategory === 'Semua'
      ? specimens
      : specimens.filter((item) => item.category.toLowerCase() === activeCategory.toLowerCase());

  const shownSpecimens = filteredSpecimens.length > 0 ? filteredSpecimens : specimens;

  const toggleSimulatorTask = (id) => {
    setCheckedTasks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const simXp =
    1200 +
    SIMULATOR_TASKS.reduce(
      (sum, t) => (checkedTasks.includes(t.id) ? sum + t.xp : sum),
      0
    );
  const simRank = getStudentRank(simXp);
  const simProgressPct = Math.min(100, Math.round((simXp / 4200) * 100));
  const isStudentMode = activeMode === 'STUDENT';

  const cycleDeck = () => setDeckIndex((prev) => (prev + 1) % deckCards.length);
  const currentCard = deckCards[deckIndex];

  return (
    <main className="w-full overflow-x-clip bg-[#0E0D0C] text-[#F2F2F0]">
      {/* ================================================================ */}
      {/* HERO — Giant Chamfered Stage + Playful Interactive 3-Card Deck   */}
      {/* ================================================================ */}
      <section
        id="home"
        className="relative md:min-h-[86svh] flex items-center overflow-hidden bg-[#0E0D0C]"
      >
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute -right-[8vw] top-[3vh] w-[54vw] h-[94vh] bg-[#E8A317] xp-chamfer-lg"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-8 pt-10 pb-12 md:py-20 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-center">
          <div className="md:col-span-6 flex flex-col items-start">
            <h1 className="font-display text-[44px] sm:text-[48px] lg:text-[84px] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#F2F2F0]">
              <span className="overflow-hidden block">
                <span className="xp-line-rise whitespace-nowrap">Misi UMKM.</span>
              </span>
              <span className="overflow-hidden block">
                <span className="xp-line-rise-2 whitespace-nowrap">Karya SMK.</span>
              </span>
            </h1>

            <p className="mt-8 max-w-[44ch] text-[16px] sm:text-[20px] leading-[1.55] text-[#D6CFC2]">
              Siswa SMK membantu usaha lokal membuat desain, website, dan video singkat, lalu
              menyimpan setiap hasil yang disetujui menjadi portofolio dan XP.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('STUDENT')}
                disabled={demoLoading !== null}
                className="xp-chamfer xp-press bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] disabled:opacity-60 px-6 py-3.5 text-[16px] font-bold cursor-pointer min-h-[48px]"
              >
                {demoLoading === 'STUDENT' ? 'Menyiapkan Demo...' : 'Coba Demo Siswa'}
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('UMKM')}
                disabled={demoLoading !== null}
                className="xp-chamfer xp-press bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] disabled:opacity-60 px-6 py-3.5 text-[16px] font-semibold cursor-pointer min-h-[48px]"
              >
                {demoLoading === 'UMKM' ? 'Menyiapkan Demo...' : 'Coba Demo UMKM'}
              </button>
            </div>

            {demoError && (
              <p role="alert" className="mt-4 text-[14px] font-medium text-[#FCA5A5]">
                {demoError}
              </p>
            )}
          </div>

          {/* Interactive Playful 3-Card UMKM Mission Deck (Uncropped 4:3 photos!) */}
          <div className="md:col-span-6 flex flex-col items-center md:items-end">
            <div className="w-full max-w-[520px] bg-[#E8A317] md:bg-transparent p-5 md:p-0 xp-chamfer-lg">
              <div className="relative pt-4 pb-2 px-1 sm:px-3">
                {/* Stacked tilted deck plates behind the active mission card */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-1 bottom-5 bg-[#23211E] xp-chamfer-lg"
                  style={{ transform: 'rotate(-4deg) translate(-8px, 4px)' }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-5 top-2 bottom-4 bg-[#1E2820] xp-chamfer-lg"
                  style={{ transform: 'rotate(3deg) translate(8px, 6px)' }}
                />

                {/* Active Front Mission Card */}
                <div
                  key={currentCard.id}
                  data-ui="true"
                  className="relative z-10 bg-[#171614] text-[#F2F2F0] xp-chamfer-lg p-4 sm:p-5 transition-transform duration-300"
                >
                  <button
                    type="button"
                    onClick={cycleDeck}
                    aria-label="Ganti ke kartu misi berikutnya"
                    className="group block w-full text-left cursor-pointer"
                  >
                    <div className="xp-chamfer w-full aspect-[4/3] overflow-hidden bg-[#0E0D0C]">
                      <div className="xp-shutter-frame w-full h-full">
                        <img
                          src={currentCard.image}
                          alt={currentCard.title}
                          width={800}
                          height={600}
                          className="xp-shutter-img w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                    </div>
                  </button>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[14px] text-[#A6A096] truncate">
                        {currentCard.company} · {currentCard.category}
                      </p>
                      <p className="mt-0.5 font-display text-[20px] font-bold text-[#F2F2F0] truncate">
                        {currentCard.title}
                      </p>
                    </div>
                    <span className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] px-3 py-1.5 text-[14px] font-extrabold tabular-nums shrink-0">
                      +{formatXp(currentCard.rewardXp)}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={cycleDeck}
                      className="xp-press inline-flex items-center gap-2 bg-[#23211E] hover:bg-[#322F2A] text-[#F2F2F0] px-3.5 py-2 text-[14px] font-semibold cursor-pointer"
                    >
                      <Shuffle size={14} className="text-[#E8A317]" />
                      <span>Acak Kartu ({deckIndex + 1}/{deckCards.length})</span>
                    </button>

                    <Link
                      href={`/quest/${currentCard.id}`}
                      className="inline-flex items-center gap-1 text-[14px] font-bold text-[#E8A317] hover:text-[#F2F2F0] transition-colors"
                    >
                      <span>Lihat Misi</span>
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* KINETIC MARQUEE — Pausable Playful Craft & City Ticker           */}
      {/* ================================================================ */}
      <div
        aria-label="Bidang misi dan kota mitra XPACT"
        className="xp-marquee-wrap w-full overflow-hidden bg-[#171614] py-4 select-none"
      >
        <div className="xp-marquee-track">
          {[0, 1].map((loop) => (
            <div key={loop} aria-hidden={loop === 1} className="flex items-center shrink-0">
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${loop}-${item}`}
                  className="inline-flex items-center gap-6 px-6 text-[16px] font-semibold text-[#D6CFC2]"
                >
                  <span>{item}</span>
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 bg-[#E8A317] inline-block rotate-45 shrink-0"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ================================================================ */}
      {/* SECTION 1: SHOWCASE — Blown-Up Switcher + Playful XP Simulator   */}
      {/* ================================================================ */}
      <section
        id="ruang-kerja"
        aria-labelledby="showcase-heading"
        className={`relative overflow-hidden transition-colors duration-300 ${
          isStudentMode ? 'bg-[#141311]' : 'bg-[#1B261E]'
        }`}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-24 md:py-32 flex flex-col gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-6">
              <h2
                id="showcase-heading"
                data-reveal=""
                className="font-display text-[36px] sm:text-[48px] font-bold leading-[1.04] tracking-[-0.025em] text-[#F2F2F0]"
              >
                {isStudentMode ? 'Ruang kerja Siswa' : 'Ruang kerja UMKM'}
              </h2>
              <p
                data-reveal=""
                style={{ '--reveal-delay': '70ms' }}
                className="mt-4 text-[16px] leading-[1.55] text-[#D6CFC2] max-w-[50ch]"
              >
                {isStudentMode
                  ? 'Pilih misi terbuka sesuai kejuruan, kirim tautan desain atau kode, dan rasakan langsung cara XP serta peringkat naik.'
                  : 'Tulis brief usaha dalam dua menit, pantau progres siswa di papan Kanban, dan setujui karya siap pakai.'}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleQuickDemo(activeMode)}
                  disabled={demoLoading !== null}
                  className="xp-chamfer xp-press bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-6 py-3 text-[14px] font-bold cursor-pointer min-h-[44px]"
                >
                  {demoLoading === activeMode
                    ? 'Membuka Ruang Kerja...'
                    : isStudentMode
                      ? 'Buka Dashboard Demo Siswa'
                      : 'Buka Dashboard Demo UMKM'}
                </button>
                <Link
                  href="/login"
                  className="text-[14px] font-semibold text-[#D6CFC2] hover:text-[#F2F2F0] underline underline-offset-4 py-2"
                >
                  Masuk dengan email Anda
                </Link>
              </div>
            </div>

            {/* Blown-Up Tactile Role Switcher */}
            <div
              data-ui="true"
              role="group"
              aria-label="Pilih simulasi peran pengguna"
              className="lg:col-span-6 bg-[#0E0D0C] p-3 xp-chamfer-lg grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <button
                type="button"
                aria-pressed={isStudentMode}
                onClick={() => setActiveMode('STUDENT')}
                className={`xp-chamfer xp-press px-5 py-6 text-left cursor-pointer ${
                  isStudentMode
                    ? 'bg-[#E8A317] text-[#0E0D0C]'
                    : 'bg-[#171614] text-[#A6A096] hover:text-[#F2F2F0]'
                }`}
              >
                <span className="block font-display text-[20px] font-extrabold">Siswa SMK</span>
                <span
                  className={`mt-1.5 block text-[14px] ${
                    isStudentMode ? 'text-[#0E0D0C]/80 font-medium' : 'text-[#A6A096]'
                  }`}
                >
                  Ambil misi, kirim karya, raih XP
                </span>
              </button>

              <button
                type="button"
                aria-pressed={!isStudentMode}
                onClick={() => setActiveMode('UMKM')}
                className={`xp-chamfer xp-press px-5 py-6 text-left cursor-pointer ${
                  !isStudentMode
                    ? 'bg-[#E8A317] text-[#0E0D0C]'
                    : 'bg-[#171614] text-[#A6A096] hover:text-[#F2F2F0]'
                }`}
              >
                <span className="block font-display text-[20px] font-extrabold">Mitra UMKM</span>
                <span
                  className={`mt-1.5 block text-[14px] ${
                    !isStudentMode ? 'text-[#0E0D0C]/80 font-medium' : 'text-[#A6A096]'
                  }`}
                >
                  Buat brief, tinjau karya, beri ulasan
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Playful XP Simulator + Full Uncropped 16:10 Live Dashboard Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div
              data-ui="true"
              className="lg:col-span-5 bg-[#0E0D0C] p-6 xp-chamfer-lg flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-[20px] font-bold text-[#F2F2F0]">
                    Coba Simulasi XP
                  </p>
                  <span className="xp-chamfer bg-[#23211E] text-[#E8A317] px-3 py-1 text-[14px] font-bold">
                    Rank {simRank.name}
                  </span>
                </div>
                <p className="mt-1.5 text-[14px] text-[#A6A096]">
                  Klik misi di bawah untuk melihat bagaimana persetujuan UMKM menaikkan peringkat.
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  {SIMULATOR_TASKS.map((task) => {
                    const done = checkedTasks.includes(task.id);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        aria-pressed={done}
                        onClick={() => toggleSimulatorTask(task.id)}
                        className={`xp-chamfer xp-press w-full px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer ${
                          done
                            ? 'bg-[#231D12] text-[#F2F2F0]'
                            : 'bg-[#171614] text-[#A6A096] hover:bg-[#23211E]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-3 text-[15px] font-semibold">
                          <span
                            className={`w-5 h-5 flex items-center justify-center shrink-0 ${
                              done ? 'bg-[#E8A317] text-[#0E0D0C]' : 'bg-[#2A2723]'
                            }`}
                          >
                            {done ? <Check size={14} strokeWidth={3} /> : null}
                          </span>
                          <span>{task.label}</span>
                        </span>
                        <span className="text-[14px] font-bold text-[#E8A317] tabular-nums shrink-0">
                          +{formatXp(task.xp)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#171614] p-4 xp-chamfer">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] text-[#A6A096]">Total XP Simulasi</span>
                  <span className="font-display text-[20px] font-extrabold text-[#E8A317] tabular-nums">
                    {formatXp(simXp)}
                  </span>
                </div>
                <div className="mt-3 h-2.5 w-full bg-[#23211E] overflow-hidden">
                  <div
                    className="h-full bg-[#E8A317]"
                    style={{
                      width: `${simProgressPct}%`,
                      transition: 'width 360ms var(--ease-out)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#0E0D0C] p-3 xp-chamfer-lg flex flex-col justify-between">
              <div className="w-full aspect-[16/10] overflow-hidden xp-chamfer bg-[#171614]">
                <img
                  src={isStudentMode ? '/preview-siswa.jpg' : '/preview-umkm.jpg'}
                  alt={
                    isStudentMode
                      ? 'Antarmuka Dashboard Siswa XPACT'
                      : 'Antarmuka Dashboard UMKM XPACT'
                  }
                  width={1440}
                  height={900}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-4 text-[14px] text-[#A6A096]">
                <span>
                  {isStudentMode
                    ? 'Tampilan asli: Dashboard Siswa & Misi Aktif'
                    : 'Tampilan asli: Antrean Penilaian & Papan UMKM'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveMode(isStudentMode ? 'UMKM' : 'STUDENT')}
                  className="font-semibold text-[#E8A317] hover:text-[#F2F2F0] cursor-pointer shrink-0"
                >
                  Balik ke {isStudentMode ? 'UMKM' : 'Siswa'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 2: HOW IT WORKS — Interactive 144-Tile Stepper           */}
      {/* ================================================================ */}
      <section id="cara-kerja" aria-labelledby="how-heading" className="bg-[#0E0D0C]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-24 md:py-36">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <h2
                id="how-heading"
                data-reveal=""
                className="font-display text-[36px] sm:text-[48px] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#F2F2F0]"
              >
                Dari brief ke karya
              </h2>
            </div>
            <div className="md:col-span-6 md:col-start-7 flex items-end">
              <p
                data-reveal=""
                style={{ '--reveal-delay': '80ms' }}
                className="text-[16px] leading-[1.55] text-[#D6CFC2]"
              >
                Klik salah satu tahap di bawah untuk melihat bagaimana kebutuhan usaha kecil yang
                tersebar dirapikan menjadi portofolio siswa yang terverifikasi.
              </p>
            </div>
          </div>

          <div data-reveal="" style={{ '--reveal-delay': '120ms' }} className="mt-12 md:mt-16">
            <ManyIntoOneDiagram activeStep={activeStep} />
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            {WORKFLOW_STEPS.map((step) => {
              const isCurrent = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => setActiveStep(step.id)}
                  className={`xp-chamfer xp-press text-left p-6 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#231D12] text-[#F2F2F0]'
                      : 'bg-[#171614] text-[#A6A096] hover:bg-[#1E1D1A]'
                  }`}
                >
                  <h3
                    className={`font-display text-[20px] font-bold ${
                      isCurrent ? 'text-[#E8A317]' : 'text-[#F2F2F0]'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[16px] leading-[1.55] text-[#D6CFC2]">{step.desc}</p>
                  <p className="mt-3 text-[14px] text-[#A6A096] leading-snug">{step.note}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 3: REAL QUESTS — Uncropped 4:3 Editorial Tiles + Filter  */}
      {/* ================================================================ */}
      <section id="misi-lokal" aria-labelledby="specimens-heading" className="bg-[#141311]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-24 md:py-36 flex flex-col gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2
                id="specimens-heading"
                data-reveal=""
                className="font-display text-[36px] sm:text-[48px] font-extrabold leading-[1.02] tracking-[-0.025em] text-[#F2F2F0]"
              >
                Misi usaha lokal
              </h2>
              <p
                data-reveal=""
                style={{ '--reveal-delay': '70ms' }}
                className="mt-3 max-w-[52ch] text-[16px] leading-[1.55] text-[#A6A096]"
              >
                Pilih bidang keahlian untuk menyaring contoh misi aktif dari mitra kedai kopi,
                kuliner, dan workshop lokal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {FILTER_CATS.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveCategory(cat)}
                    className={`xp-chamfer px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E8A317] text-[#0E0D0C]'
                        : 'bg-[#23211E] text-[#D6CFC2] hover:bg-[#322F2A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shownSpecimens.map((item, idx) => {
              const isFeature = activeCategory === 'Semua' && idx === 0;
              const tileBg = SPECIMEN_TILES[idx % SPECIMEN_TILES.length];
              return (
                <Link
                  key={item.id}
                  href={`/quest/${item.id}`}
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 65}ms` }}
                  className={`group flex flex-col xp-press ${isFeature ? 'lg:col-span-2' : ''}`}
                >
                  <div
                    style={{ backgroundColor: tileBg }}
                    className="xp-chamfer w-full p-4 sm:p-5 overflow-hidden"
                  >
                    <div
                      className={`xp-chamfer w-full overflow-hidden bg-[#0E0D0C] ${
                        isFeature ? 'aspect-[16/10]' : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        width={800}
                        height={600}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-[20px] font-bold text-[#F2F2F0] group-hover:text-[#E8A317] transition-colors leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[16px] text-[#A6A096] tabular-nums">
                        {item.company} · {formatXp(item.rewardXp)}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={20}
                      className="mt-1 text-[#A6A096] group-hover:text-[#E8A317] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                </Link>
              );
            })}
          </div>

          <div>
            <Link
              href="/quest"
              className="xp-chamfer xp-press inline-flex items-center gap-2 bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-6 py-3.5 text-[16px] font-bold"
            >
              <span>Jelajahi Seluruh Papan Misi</span>
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 4: CTA — One Word Is The Button                          */}
      {/* ================================================================ */}
      <section aria-labelledby="cta-heading" className="bg-[#0E0D0C] pt-10">
        <Link
          href="/login"
          className="group block w-full bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] transition-colors duration-200 xp-chamfer-top"
        >
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-14 md:py-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <h2
                id="cta-heading"
                className="font-display font-extrabold leading-[0.84] tracking-[-0.04em] uppercase text-[84px] sm:text-[140px] lg:text-[180px]"
              >
                MULAI
              </h2>
            </div>

            <div className="md:col-span-5 flex items-end justify-between gap-6 pb-2">
              <p className="max-w-[34ch] text-[20px] font-semibold leading-snug">
                Masuk instan pakai akun Demo Siswa atau Demo UMKM tanpa registrasi manual.
              </p>
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
                className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
              >
                <path
                  d="M12 36L36 12M36 12H16M36 12V32"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="square"
                />
              </svg>
            </div>
          </div>
        </Link>
      </section>

      {/* ================================================================ */}
      {/* SECTION 5: FOOTER — Playful Stepped Block Mark                   */}
      {/* ================================================================ */}
      <footer className="bg-[#141311] text-[#F2F2F0]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 pt-20 pb-12">
          <div
            aria-hidden="true"
            className="grid grid-cols-5 gap-1.5 sm:gap-2 items-end h-[22svh] sm:h-[30svh]"
          >
            {[
              { letter: 'X', h: 'h-[82%]', bg: 'bg-[#E8A317]', ink: 'text-[#0E0D0C]' },
              { letter: 'P', h: 'h-[100%]', bg: 'bg-[#23211E]', ink: 'text-[#F2F2F0]' },
              { letter: 'A', h: 'h-[74%]', bg: 'bg-[#1E2820]', ink: 'text-[#F2F2F0]' },
              { letter: 'C', h: 'h-[92%]', bg: 'bg-[#1C232B]', ink: 'text-[#F2F2F0]' },
              { letter: 'T', h: 'h-[68%]', bg: 'bg-[#2B201A]', ink: 'text-[#E8A317]' },
            ].map((b) => (
              <div
                key={b.letter}
                className={`${b.h} ${b.bg} ${b.ink} xp-chamfer flex items-end justify-center pb-3 sm:pb-5 font-display font-extrabold text-[48px] sm:text-[84px] lg:text-[140px] leading-none select-none transition-transform duration-300 hover:-translate-y-2`}
              >
                {b.letter}
              </div>
            ))}
          </div>

          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-8 text-[16px]">
            <div>
              <h3 className="font-semibold text-[#F2F2F0] mb-3 text-[16px]">Platform</h3>
              <ul className="space-y-2.5 text-[#A6A096]">
                <li>
                  <Link href="/quest" className="hover:text-[#F2F2F0] transition-colors">
                    Papan Misi
                  </Link>
                </li>
                <li>
                  <Link href="/leaderboard" className="hover:text-[#F2F2F0] transition-colors">
                    Peringkat Siswa
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#F2F2F0] transition-colors">
                    Tentang XPACT
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#F2F2F0] mb-3 text-[16px]">Akun</h3>
              <ul className="space-y-2.5 text-[#A6A096]">
                <li>
                  <Link href="/login" className="hover:text-[#F2F2F0] transition-colors">
                    Masuk & Demo Cepat
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#F2F2F0] transition-colors">
                    Daftar Siswa / UMKM
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2">
              <h3 className="font-semibold text-[#F2F2F0] mb-3 text-[16px]">Tentang Proyek</h3>
              <p className="text-[#A6A096] leading-relaxed max-w-[44ch]">
                XPACT menghubungkan pelajar SMK di Indonesia dengan pemilik UMKM lokal agar latihan
                kejuruan menghasilkan dampak usaha nyata.
              </p>
            </div>
          </div>

          <div className="mt-12 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[14px] text-[#A6A096]">
            <p>XPACT · Karya Tim Fsociety</p>
            <Link
              href="/login"
              className="xp-chamfer xp-press bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 font-bold"
            >
              Buka Demo
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
