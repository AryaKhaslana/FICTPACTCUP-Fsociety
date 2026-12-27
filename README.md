# XPACT

Platform kolaborasi proyek nyata yang menghubungkan siswa SMK dengan kebutuhan desain, website, dan konten digital UMKM lokal di Indonesia. Siswa mengerjakan brief asli, mengumpulkan tautan hasil kerja, dan menyimpan setiap karya yang disetujui sebagai XP serta portofolio terverifikasi.

Live demo: [https://fictpactcup-fsociety.vercel.app](https://fictpactcup-fsociety.vercel.app)

![Dashboard Siswa XPACT](public/preview-siswa.jpg)
![Dashboard UMKM XPACT](public/preview-umkm.jpg)

## Demo Cepat 1-Klik

Penguji dan pengunjung dapat mencoba kedua sisi aplikasi tanpa registrasi manual melalui tombol **Coba Demo Siswa** atau **Coba Demo UMKM** di beranda, mega-dropdown **Jelajahi**, atau halaman `/login`:

- **Demo Siswa (`Nadia Kusuma`)**: Masuk ke `/dashboard-siswa`, ambil misi terbuka, kirim tautan hasil karya (Figma, GitHub, Google Drive), cek pohon pencapaian XP, dan pantau posisi di papan peringkat.
- **Demo UMKM (`Kedai Kopi Kopium`)**: Masuk ke `/dashboard-umkm`, terbitkan misi baru di papan Kanban (`/dashboard-umkm/quest`), tinjau karya siswa, minta revisi, atau setujui karya dengan rating 1 sampai 5 agar XP siswa langsung cair.

Saat endpoint `/api/auth/demo` dipanggil pertama kali pada database MySQL baru, sistem otomatis membuat akun demo, kategori keahlian, dan misi contoh secara idempoten. Jika MySQL lokal belum menyala saat pengembangan, aplikasi tetap berjalan menggunakan fallback Demo Sandbox in-memory.

## Fitur Utama

### Publik & Tamu
- Beranda interaktif dengan deck 3 kartu misi yang bisa diacak, simulator XP langsung, diagram alur 144 ubin interaktif, dan filter kategori misi.
- Mega-dropdown navigasi multi-halaman (`Jelajahi` dan `Untuk Siapa`) dengan akses demo langsung.
- Akses baca terbuka untuk papan misi (`/quest`), detail misi (`/quest/[id]`), peringkat siswa (`/leaderboard`), dan profil tim (`/about`).

### Siswa SMK
- **Dashboard Siswa (`/dashboard-siswa`)**: Ringkasan total XP terverifikasi, misi aktif, antrean ulasan UMKM, dan rekomendasi misi terbuka.
- **Pengumpulan Karya (`/dashboard-siswa/submit/[id]`)**: Pengiriman tautan `http://` atau `https://` tervalidasi beserta catatan pengerjaan.
- **Pencapaian & Profil (`/achievements`, `/profile`, `/settings`)**: Progres XP per bidang keahlian, riwayat karya disetujui, dan pengaturan profil serta keamanan akun.

### Mitra UMKM
- **Dashboard UMKM (`/dashboard-umkm`)**: Antrean penilaian karya masuk, ringkasan status misi, dan daftar siswa paling aktif.
- **Papan Kanban Misi (`/dashboard-umkm/quest`)**: Publikasi misi baru dengan tarif XP terstandar berdasarkan kategori, pencarian misi, dan peninjauan karya (ACC dengan rating 1 sampai 5 atau kirim catatan revisi).
- **Eksplorasi Siswa (`/dashboard-umkm/eksplor-siswa`)**: Direktori siswa SMK berdasarkan total XP, jenjang, dan jumlah misi selesai.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19
- **Styling**: Tailwind CSS v4, Lucide React, Google Fonts (`Bricolage Grotesque` & `Plus Jakarta Sans`)
- **Database & ORM**: MySQL dengan Prisma Client 6
- **Autentikasi & Keamanan**: JWT HS256 via `jose` dalam cookie `HttpOnly` (`fictpact_token`, masa aktif 7 hari), hashing password dengan `bcryptjs`, validasi RBAC per peran (`STUDENT`, `UMKM`, `ADMIN`)
- **Performa & Deployment**: Vercel Serverless region `sin1` (Singapura), Next.js `unstable_cache` dengan invalidasi `revalidateTag`, router `staleTimes`, lazy-loading modal chat (`next/dynamic`), dan skeleton `loading.jsx` per rute
- **Realtime (Opsional)**: Pusher Channels untuk ruang pesan siswa dan UMKM

## Daftar API Routes

Semua endpoint mengembalikan format JSON seragam (`success`, `message`, `data` / `error`).

| Method | Endpoint | Akses | Fungsi |
| --- | --- | --- | --- |
| `POST` | `/api/auth/demo` | Publik | Login instan 1-klik (`{ role: "STUDENT" \| "UMKM" }`) |
| `POST` | `/api/auth/register` | Publik | Registrasi akun Siswa SMK atau Mitra UMKM |
| `POST` | `/api/auth/login` | Publik | Autentikasi email dan password, set cookie sesi |
| `POST` | `/api/auth/logout` | Publik | Menghapus cookie sesi `fictpact_token` |
| `GET` | `/api/auth/me` | Login | Memverifikasi sesi aktif dan profil pengguna |
| `GET` | `/api/quests` | Publik | Daftar misi dengan filter `status`, `category`, `search`, `limit` |
| `POST` | `/api/quests` | `UMKM`, `ADMIN` | Menerbitkan misi baru |
| `POST` | `/api/quests/accept` | `STUDENT` | Mengambil misi terbuka secara atomik (cegah double-accept) |
| `POST` | `/api/submissions` | `STUDENT` | Mengirim atau memperbarui tautan karya (`https://` wajib valid) |
| `POST` | `/api/submissions/approve` | `UMKM`, `ADMIN` | Menyetujui karya, memberi rating 1 sampai 5, dan menambah XP siswa |
| `POST` | `/api/submissions/reject` | `UMKM`, `ADMIN` | Meminta revisi karya disertai catatan perbaikan |
| `GET` | `/api/leaderboard` | Publik | Klasemen siswa (`?period=all\|month\|week`) |
| `GET` | `/api/notifications` | Login | Daftar aktivitas misi untuk Siswa maupun UMKM |
| `GET` / `PUT` | `/api/user` | Login | Membaca atau memperbarui profil dan password (wajib `currentPassword`) |
| `POST` | `/api/chat` | Login | Mengirim pesan ruang diskusi (fallback aman jika Pusher belum aktif) |

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+ (disarankan Node.js 22+)
- MySQL 8+ (opsional untuk uji coba cepat karena Demo Sandbox aktif otomatis jika DB offline)

### Langkah Instalasi

```bash
git clone https://github.com/AryaKhaslana/FICTPACTCUP-Fsociety.git
cd FICTPACTCUP-Fsociety
npm install
cp .env.example .env
```

Isi variabel berikut di `.env`:

```env
DATABASE_URL="mysql://user:password@localhost:3306/fictpact"
JWT_SECRET="ganti-dengan-secret-acak-minimal-32-karakter"

# Opsional untuk chat realtime lintas browser
NEXT_PUBLIC_PUSHER_KEY=""
NEXT_PUBLIC_PUSHER_CLUSTER="ap1"
PUSHER_APP_ID=""
PUSHER_SECRET=""
```

Sinkronisasi skema database dan jalankan server pengembangan:

```bash
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Buka `http://localhost:3000`.

Untuk build produksi lokal:

```bash
npm run build
npm run start
```

## Struktur Proyek

```text
.
├── prisma/
│   ├── schema.prisma        # Skema User, Skill, StudentProgress, Quest, Submission
│   └── seed.ts              # Seeder akun demo dan data awal (bcrypt)
├── public/
│   ├── photos/              # Foto editorial 4:3 mitra UMKM & karya siswa
│   ├── preview-siswa.jpg    # Pratinjau Dashboard Siswa
│   └── preview-umkm.jpg     # Pratinjau Dashboard UMKM
├── scripts/
│   └── prepare-engines.js   # Helper symlink engine Prisma untuk lingkungan Linux/NixOS
├── src/
│   ├── app/                 # Halaman App Router, API routes, komponen UI, dan loading skeletons
│   └── lib/                 # auth.js, api.js, dataService.js, demoAccounts.js, demoStore.js, questMedia.js
├── next.config.mjs          # Konfigurasi Next.js (staleTimes & optimizePackageImports)
└── vercel.json              # Pin region Vercel Serverless ke sin1 (Singapura)
```

## Tim Pengembang (Fsociety)

- **Arya Chaka B.W.** ([@AryaKhaslana](https://github.com/AryaKhaslana)) - Project Manager, Backend & Keamanan
- **Fatih Abrisam U.** - UI/UX & Frontend
- **Narayana M.A.** - Frontend & Backend
- **M. Nawfal R.** - Frontend, UI/UX & Konten
