'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getQuestCoverImage, formatXp } from '@/lib/questMedia';

// Deterministic 144-tile diagram: scattered UMKM tasks -> compressed mission ribbon -> ordered amber portfolios
function ManyIntoOneDiagram() {
  const tiles = [];
  let idx = 0;

  for (let i = 0; i < 48; i++) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const jitterX = Math.sin(i * 19.3) * 14;
    const jitterY = Math.cos(i * 11.7) * 14;
    const x = 16 + col * 36 + jitterX;
    const y = 26 + row * 32 + jitterY;
    tiles.push({
      key: `l-${idx++}`,
      x,
      y,
      fill: i % 2 === 0 ? '#57534E' : '#3F3B36',
    });
  }

  for (let i = 0; i < 48; i++) {
    const col = i % 16;
    const row = Math.floor(i / 16);
    const x = 390 + col * 18;
    const y = 94 + row * 18;
    tiles.push({
      key: `m-${idx++}`,
      x,
      y,
      fill: row === 1 ? '#D6CFC2' : '#857F76',
    });
  }

  for (let i = 0; i < 48; i++) {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const x = 768 + col * 26;
    const y = 52 + row * 34;
    tiles.push({
      key: `r-${idx++}`,
      x,
      y,
      fill: '#E8A317',
    });
  }

  return (
    <svg
      viewBox="0 0 1090 230"
      role="img"
      aria-label="Diagram alur dari kebutuhan UMKM yang tersebar menjadi brief terstruktur hingga portofolio siswa yang terverifikasi"
      className="w-full h-auto block"
    >
      {tiles.map((t) => (
        <polygon
          key={t.key}
          points={`${t.x},${t.y} ${t.x + 9},${t.y} ${t.x + 12},${t.y + 3} ${t.x + 12},${t.y + 12} ${t.x + 3},${t.y + 12} ${t.x},${t.y + 9}`}
          fill={t.fill}
        />
      ))}
    </svg>
  );
}

const DEFAULT_SPECIMENS = [
  {
    id: 508,
    title: 'Menu Paket Ayam Geprek',
    company: 'Ayam Geprek Mbok Darmi',
    category: 'Desain Grafis',
    rewardXp: 700,
    image: '/ayam-geprek.jpg',
  },
  {
    id: 509,
    title: 'Kalkulator Sablon Kaos Online',
    company: 'Studio Sablon Karya Muda',
    category: 'Web Development',
    rewardXp: 1100,
    image: '/ditabg.png',
  },
  {
    id: 501,
    title: 'Kartu Menu QR Kedai Kopium',
    company: 'Kedai Kopi Kopium',
    category: 'UI/UX Design',
    rewardXp: 900,
    image: '/kopiumbg.png',
  },
  {
    id: 503,
    title: 'Logo Gerobak Nasgor Cak Hadi',
    company: 'Warung Nasgor Cak Hadi',
    category: 'Desain Grafis',
    rewardXp: 750,
    image: '/nasgorbg.png',
  },
  {
    id: 504,
    title: 'Video Reels Bakso Urat Murni',
    company: 'Bakso Urat Murni',
    category: 'Video Editing',
    rewardXp: 850,
    image: '/foto-bakso.png',
  },
];

const SPECIMEN_TILES = ['#212B23', '#1E242B', '#2B211B', '#1E242B', '#212B23'];

export default function LandingPage({ initialQuests = [] }) {
  const router = useRouter();
  const [activeMode, setActiveMode] = useState('STUDENT');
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
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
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

  const isStudentMode = activeMode === 'STUDENT';

  return (
    <main className="w-full overflow-x-clip bg-[#0E0D0C] text-[#F2F2F0]">
      {/* ================================================================ */}
      {/* HERO — Giant Cropped Shape (One Motif: Chamfered Mission Plate)  */}
      {/* Type scale strictly 6 steps: 14 / 16 / 20 / 48 / 84 / 160 px     */}
      {/* ================================================================ */}
      <section
        id="home"
        className="relative md:min-h-[88svh] flex items-center overflow-hidden bg-[#0E0D0C]"
      >
        {/* Desktop giant cropped chamfered Guild Amber motif entering from the right */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute -right-[10vw] top-[4vh] w-[54vw] h-[96vh] bg-[#E8A317] xp-chamfer-lg"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-8 pt-12 pb-10 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-center">
          <div className="md:col-span-6 flex flex-col items-start">
            <h1 className="font-display text-[44px] sm:text-[48px] lg:text-[84px] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#F2F2F0]">
              <span className="block whitespace-nowrap">Misi UMKM.</span>
              <span className="block whitespace-nowrap">Karya SMK.</span>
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
                className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] disabled:opacity-60 px-6 py-3.5 text-[16px] font-bold transition-colors cursor-pointer min-h-[48px]"
              >
                {demoLoading === 'STUDENT' ? 'Menyiapkan Demo...' : 'Coba Demo Siswa'}
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('UMKM')}
                disabled={demoLoading !== null}
                className="xp-chamfer bg-[#23211E] text-[#F2F2F0] hover:bg-[#322F2A] disabled:opacity-60 px-6 py-3.5 text-[16px] font-semibold transition-colors cursor-pointer min-h-[48px]"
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

          {/* Mobile: photo anchored inside its own chamfered amber stage cleanly below CTAs */}
          <div className="md:col-span-6 flex justify-center md:justify-end">
            <div className="w-full max-w-[540px] bg-[#E8A317] md:bg-transparent p-5 md:p-0 xp-chamfer-lg">
              <div className="xp-chamfer-lg w-full aspect-[4/3] overflow-hidden bg-[#171614]">
                <div className="xp-shutter-frame w-full h-full">
                  <img
                    src="/kopiumbg.png"
                    alt="Suasana kedai kopi lokal mitra UMKM di XPACT"
                    width={800}
                    height={600}
                    className="xp-shutter-img w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 1: SHOWCASE — One Control, Blown Up (Live Role Switcher) */}
      {/* ================================================================ */}
      <section
        aria-labelledby="showcase-heading"
        className={`relative overflow-hidden transition-colors duration-300 ${
          isStudentMode ? 'bg-[#171614]' : 'bg-[#1D261F]'
        }`}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-24 md:py-36 min-h-[76svh] flex flex-col justify-between gap-14">
          <div className="max-w-[560px]">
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
              className="mt-4 text-[16px] leading-[1.55] text-[#D6CFC2]"
            >
              {isStudentMode
                ? 'Pilih misi terbuka sesuai kejuruan, kirim tautan hasil desain atau kode, dan terima ulasan langsung dari pemilik usaha.'
                : 'Tulis kebutuhan usaha dalam satu brief singkat, pantau progres siswa di papan Kanban, dan setujui hasil yang siap pakai.'}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleQuickDemo(activeMode)}
                disabled={demoLoading !== null}
                className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-6 py-3 text-[14px] font-bold transition-colors cursor-pointer min-h-[44px]"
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

          <div className="flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-8">
            <div
              data-ui="true"
              role="group"
              aria-label="Pilih simulasi peran pengguna"
              className="w-full lg:w-[60%] bg-[#0E0D0C] p-3 sm:p-4 xp-chamfer-lg flex flex-col sm:flex-row gap-3"
            >
              <button
                type="button"
                aria-pressed={isStudentMode}
                onClick={() => setActiveMode('STUDENT')}
                className={`flex-1 xp-chamfer px-6 py-8 sm:py-12 text-left transition-colors cursor-pointer ${
                  isStudentMode
                    ? 'bg-[#E8A317] text-[#0E0D0C]'
                    : 'bg-[#171614] text-[#A6A096] hover:text-[#F2F2F0]'
                }`}
              >
                <span className="block font-display text-[36px] sm:text-[48px] font-extrabold leading-none tracking-tight">
                  Siswa SMK
                </span>
                <span
                  className={`mt-3 block text-[16px] font-medium ${
                    isStudentMode ? 'text-[#0E0D0C]/80' : 'text-[#A6A096]'
                  }`}
                >
                  Ambil misi, kirim tautan karya, kumpulkan XP
                </span>
              </button>

              <button
                type="button"
                aria-pressed={!isStudentMode}
                onClick={() => setActiveMode('UMKM')}
                className={`flex-1 xp-chamfer px-6 py-8 sm:py-12 text-left transition-colors cursor-pointer ${
                  !isStudentMode
                    ? 'bg-[#E8A317] text-[#0E0D0C]'
                    : 'bg-[#171614] text-[#A6A096] hover:text-[#F2F2F0]'
                }`}
              >
                <span className="block font-display text-[36px] sm:text-[48px] font-extrabold leading-none tracking-tight">
                  Mitra UMKM
                </span>
                <span
                  className={`mt-3 block text-[16px] font-medium ${
                    !isStudentMode ? 'text-[#0E0D0C]/80' : 'text-[#A6A096]'
                  }`}
                >
                  Buat brief misi, tinjau karya, beri ulasan
                </span>
              </button>
            </div>

            {/* Fresh real product screenshot of the redesigned obsidian workspace */}
            <div className="w-full lg:w-[38%] xp-chamfer overflow-hidden bg-[#0E0D0C]">
              <img
                src={isStudentMode ? '/preview-siswa.jpg' : '/preview-umkm.jpg'}
                alt={
                  isStudentMode
                    ? 'Cuplikan antarmuka Dashboard Siswa XPACT'
                    : 'Cuplikan antarmuka Dashboard UMKM XPACT'
                }
                width={720}
                height={450}
                loading="lazy"
                className="w-full h-56 lg:h-64 object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 2: HOW IT WORKS — Many Into One (144-Tile Flow Diagram)  */}
      {/* ================================================================ */}
      <section id="cara-kerja" aria-labelledby="how-heading" className="bg-[#0E0D0C]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-28 md:py-40">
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
                Kebutuhan usaha kecil sering berhenti di chat yang berantakan. XPACT merapikannya
                menjadi misi terukur dengan alur kerja yang jelas dari awal hingga disetujui.
              </p>
            </div>
          </div>

          <div
            data-reveal=""
            style={{ '--reveal-delay': '140ms' }}
            className="mt-14 md:mt-20"
          >
            <ManyIntoOneDiagram />
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div data-reveal="" style={{ '--reveal-delay': '60ms' }}>
              <h3 className="font-display text-[20px] font-bold text-[#F2F2F0]">Ambil</h3>
              <p className="mt-2 text-[16px] leading-[1.55] text-[#A6A096]">
                Siswa memilih misi terbuka sesuai bidang keahlian: desain grafis, antarmuka,
                website, atau penyuntingan video.
              </p>
            </div>
            <div data-reveal="" style={{ '--reveal-delay': '130ms' }}>
              <h3 className="font-display text-[20px] font-bold text-[#F2F2F0]">Kerjakan</h3>
              <p className="mt-2 text-[16px] leading-[1.55] text-[#A6A096]">
                Hasil kerja dikirim lewat tautan Figma, GitHub, atau Google Drive disertai catatan
                singkat untuk pemilik UMKM.
              </p>
            </div>
            <div data-reveal="" style={{ '--reveal-delay': '200ms' }}>
              <h3 className="font-display text-[20px] font-bold text-[#F2F2F0]">Verifikasi</h3>
              <p className="mt-2 text-[16px] leading-[1.55] text-[#A6A096]">
                UMKM meninjau langsung, meminta revisi jika perlu, atau menyetujui agar siswa
                mendapat XP dan catatan portofolio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 3: FEATURES / REAL QUESTS — Specimens on Colour Tiles    */}
      {/* ================================================================ */}
      <section id="misi-lokal" aria-labelledby="specimens-heading" className="bg-[#141311]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-28 md:py-40 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-3 flex flex-col justify-start">
            <h2
              id="specimens-heading"
              data-reveal=""
              className="font-display text-[36px] sm:text-[48px] font-extrabold leading-[1.02] tracking-[-0.025em] text-[#F2F2F0]"
            >
              Misi usaha lokal
            </h2>
            <p
              data-reveal=""
              style={{ '--reveal-delay': '80ms' }}
              className="mt-5 max-w-[30ch] text-[16px] leading-[1.55] text-[#A6A096]"
            >
              Contoh misi aktif dari mitra kedai kopi, warung kuliner, dan workshop lokal yang bisa
              langsung dikerjakan.
            </p>
            <div className="mt-8">
              <Link
                href="/quest"
                className="text-[16px] font-bold text-[#E8A317] hover:text-[#F2F2F0] underline underline-offset-4 transition-colors"
              >
                Lihat seluruh papan misi
              </Link>
            </div>
          </div>

          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10">
            {specimens.map((item, idx) => {
              const isWide = idx === 1;
              const tileBg = SPECIMEN_TILES[idx % SPECIMEN_TILES.length];
              return (
                <Link
                  key={item.id}
                  href={`/quest/${item.id}`}
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 65}ms` }}
                  className={`group flex flex-col ${isWide ? 'sm:col-span-2' : ''}`}
                >
                  <div
                    style={{ backgroundColor: tileBg }}
                    className={`xp-chamfer w-full overflow-hidden flex items-center justify-center p-5 sm:p-7 ${
                      isWide ? 'aspect-[8/5]' : 'aspect-[4/5]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      width={600}
                      height={450}
                      loading="lazy"
                      className="w-full h-full object-cover xp-chamfer transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-[20px] font-bold text-[#F2F2F0] group-hover:text-[#E8A317] transition-colors leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[16px] text-[#A6A096] tabular-nums">
                    {item.company} · {formatXp(item.rewardXp)}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 4: CTA — One Word Is The Button                          */}
      {/* ================================================================ */}
      <section aria-labelledby="cta-heading" className="bg-[#0E0D0C] pt-12">
        <Link
          href="/login"
          className="group block w-full bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] hover:text-[#0E0D0C] transition-colors duration-200 xp-chamfer-top"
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
      {/* SECTION 5: FOOTER — The Mark, Built Large                        */}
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
              { letter: 'A', h: 'h-[74%]', bg: 'bg-[#212B23]', ink: 'text-[#F2F2F0]' },
              { letter: 'C', h: 'h-[92%]', bg: 'bg-[#1E242B]', ink: 'text-[#F2F2F0]' },
              { letter: 'T', h: 'h-[68%]', bg: 'bg-[#2B211B]', ink: 'text-[#E8A317]' },
            ].map((b) => (
              <div
                key={b.letter}
                className={`${b.h} ${b.bg} ${b.ink} xp-chamfer flex items-end justify-center pb-3 sm:pb-5 font-display font-extrabold text-[48px] sm:text-[84px] lg:text-[140px] leading-none select-none`}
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
              className="xp-chamfer bg-[#F2F2F0] text-[#0E0D0C] hover:bg-[#E8A317] px-5 py-2.5 font-bold transition-colors"
            >
              Buka Demo
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
