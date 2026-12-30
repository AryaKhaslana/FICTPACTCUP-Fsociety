# HANDOFF — XPACT (`FICTPACTCUP-Fsociety`)

## Status
**Opsi A selesai & terverifikasi lokal (belum di-commit / push).**
Identitas visual asli XPACT dari commit `808bd59` (retro pixel/RPG midnight `#000010` / `#0F172A` / `#11131A`, tombol arcade 3D `#FFB800`, `Press Start 2P` + `Pixellari` + `Poppins`, `ThemeToggle`, `pixel-hero.gif`, `text-hero.png`, `login-bg.png`, Hall of Fame crown podium) sudah dikembalikan penuh. Semua perbaikan backend, DB, keamanan, demo sandbox, dan performa tetap dipertahankan.

Versi redesign sebelumnya (`one-motif` + README) tersimpan aman di branch lokal **`backup/redesign-one-motif`** (`0f7bfb0`).

## Perubahan Utama
- **UI Asli Dipulihkan & Dipoles Ringan:**
  - `globals.css`: hapus override `Arial` pada `body` agar `Poppins` aktif.
  - `HeroSection.jsx`, `login/page.jsx`, `QuestDetailClient.jsx`, `AuthNav.jsx`, `NavbarUMKM.jsx`: tambah tombol **Demo Siswa** & **Demo UMKM** 1-klik (`DemoQuickButtons.jsx`) dengan gaya arcade 3D bawaan XPACT; tombol mati Google/LinkedIn dihapus.
  - `AuthNav.jsx` & `NavbarUMKM.jsx`: lazy-load `NotificationModal`, `ChatModal`, `ChatModalUMKM` via `next/dynamic(..., { ssr: false })` + tombol pindah role demo + dukungan `Escape`.
  - Semua halaman (`page.js` tetap ringan, `quest`, `quest/[id]`, `leaderboard`, `dashboard-siswa`, `dashboard-umkm`, `dashboard-umkm/quest`, `dashboard-umkm/eksplor-siswa`, `dashboard-umkm/profile-umkm`, `profile`, `profile/[id]`, `achievements`, `settings`) terhubung ke `getSessionUser()` + `dataService.js` (`unstable_cache`, `Promise.all`, fallback Demo Sandbox, nol query `updatedAt`).
  - Perbaikan bug: hapus semua `alert()`/`prompt()` (ganti inline banner), hapus slang `broskie`, hapus link mati `href="#"` di footer/about, tambah input `currentPassword` di `SecurityForm.jsx`, perbaiki filter kategori/pencarian di `FeatureSection.jsx`/`ReccomendedQuests.jsx`/`KanbanBoard.jsx`/`QuestListClient.jsx`, ganti fallback Unsplash dengan foto lokal 4:3 `/photos/*` via `getQuestCoverImage` (Cold Brew -> Kopium Cafe), hilangkan data dummy hardcoded di `TopKontributorDashboard.jsx`, hitung fallback Rank Kanban dari XP, samakan tema `/dashboard-siswa/submit/[id]`.
- **Dipertahankan dari `0f7bfb0`:** `vercel.json` (`sin1`), `next.config.mjs` (`staleTimes` + `optimizePackageImports`), `prisma/schema.prisma` (tanpa kolom `updatedAt` yang belum dimigrasi), `scripts/prepare-engines.js`, seluruh `src/app/api/**`, `src/lib/**`, `loading.jsx`, `public/photos/*`.

## Verifikasi
- Grep hygiene (`src/app` non-API): **0** kemunculan `updatedAt`, `broskie`, `alert(`, `prompt(`, `unsplash`, `href="#"`, `jwtVerify`, `prisma.`, `localStorage.getItem('fictpact_token')`.
- Build: `PRISMA_CLI_BINARY_TARGETS=debian-openssl-3.0.x npm run build` — **exit 0** (30 route OK).
- E2E API/SSR (`127.0.0.1:3099`): semua route publik, Demo Siswa, Demo UMKM, `/dashboard-umkm/*`, `/settings`, `/profile`, `/achievements` mengembalikan **200** tanpa error Next.js; RBAC `POST /api/quests` oleh STUDENT → **403**; `POST /api/chat` → **201**; `GET /api/notifications` → **200**; logout → **200**.
- Visual Chromium (`1440x900` & `390x844`): **0** console errors, **0** horizontal overflow pada `/`, `/login`, `/quest`, `/leaderboard`, `/dashboard-siswa`, `/dashboard-umkm`, `/dashboard-umkm/quest`. Server preview sementara sudah dimatikan.

## Langkah Berikutnya
- Menunggu konfirmasi user untuk commit & push perubahan Opsi A ke `origin/master` agar Vercel (`fictpactcup-fsociety.vercel.app`) ikut ter-update.
