import React from 'react';
import Link from 'next/link';
import GuestNav from '../components/Navbar/GuestNav';

export const metadata = {
  title: 'Tentang XPACT | Tim Fsociety',
};

const TEAM_MEMBERS = [
  {
    id: 1,
    name: 'Arya Chaka B.W.',
    role: 'Project Manager, Backend & Keamanan',
    note: 'Merancang arsitektur API, sistem autentikasi, dan alur misi agar siswa SMK dapat membuktikan keterampilan lewat karya nyata untuk UMKM.',
    avatar: '/arya.png',
    github: 'https://github.com/AryaKhaslana',
  },
  {
    id: 2,
    name: 'Fatih Abrisam U.',
    role: 'UI/UX & Frontend',
    note: 'Menyusun antarmuka papan misi dan pengalaman penilaian karya supaya pemilik UMKM lokal nyaman memakai aplikasi tanpa kurva belajar rumit.',
    avatar: '/fatih.png',
    github: null,
  },
  {
    id: 3,
    name: 'Narayana M.A.',
    role: 'Frontend & Backend',
    note: 'Mengembangkan alur interaksi misi, peringkat siswa, dan integrasi data antara tampilan siswa dan mitra usaha.',
    avatar: null,
    github: null,
  },
  {
    id: 4,
    name: 'M. Nawfal R.',
    role: 'Frontend, UI/UX & Konten',
    note: 'Menjaga konsistensi halaman, aset media UMKM lokal, dan pengujian alur pengguna di layar ponsel.',
    avatar: null,
    github: null,
  },
];

export default function AboutUsPage() {
  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <GuestNav />

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-12">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.02]">
            Dibangun untuk menjembatani SMK dan UMKM lokal
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#D6CFC2] leading-relaxed">
            XPACT berawal dari masalah sederhana: siswa SMK butuh portofolio proyek asli sebelum
            lulus, sementara banyak usaha lokal kesulitan membuat identitas visual, menu digital,
            dan website katalog.
          </p>
        </div>

        <section aria-labelledby="team-heading" className="mt-14">
          <h2 id="team-heading" className="font-display text-xl font-bold text-[#F2F2F0] mb-6">
            Tim Pengembang Fsociety
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {TEAM_MEMBERS.map((member) => (
              <article key={member.id} className="bg-[#171614] p-6 flex flex-col justify-between gap-5">
                <div className="flex items-start gap-4">
                  {member.avatar ? (
                    <img
                      src={member.avatar}
                      alt={member.name}
                      width={56}
                      height={56}
                      className="w-14 h-14 object-cover bg-[#23211E] shrink-0"
                    />
                  ) : (
                    <span className="w-14 h-14 bg-[#23211E] text-[#E8A317] font-display text-lg font-bold flex items-center justify-center shrink-0">
                      {member.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#F2F2F0]">{member.name}</h3>
                    <p className="text-xs text-[#E8A317] font-semibold mt-0.5">{member.role}</p>
                    <p className="mt-3 text-sm text-[#A6A096] leading-relaxed">{member.note}</p>
                  </div>
                </div>

                {member.github && (
                  <div className="pt-2">
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#F2F2F0] hover:text-[#E8A317] underline underline-offset-4"
                    >
                      GitHub @AryaKhaslana
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            href="/login"
            className="xp-chamfer bg-[#E8A317] text-[#0E0D0C] hover:bg-[#F2F2F0] px-6 py-3 text-sm font-bold transition-colors"
          >
            Coba Demo Aplikasi
          </Link>
          <Link href="/" className="text-sm font-medium text-[#A6A096] hover:text-[#F2F2F0] px-2 py-2">
            Kembali ke Beranda
          </Link>
        </div>
      </main>
    </div>
  );
}
