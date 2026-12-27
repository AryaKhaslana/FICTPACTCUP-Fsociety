# HANDOFF — XPACT (`FICTPACTCUP-Fsociety`)

## Current Status
Fullstack audit, backend hardening, 1-click Demo Login (`Demo Siswa` & `Demo UMKM`), and `taste-skill` + anti-slop UI/UX redesign are **complete and verified** on production build (`next build` exit 0, `inspect.mjs` **0 FAIL** across `/`, `/login`, `/quest`, `/leaderboard` at 1440/768/390, and **32/32** E2E API/RBAC/persistence checks + browser click-through passed).

> **Important DB Note:** Local MySQL was not running during verification (so `/` tight storage was respected without installing Docker MySQL). All Prisma queries run first whenever `DATABASE_URL` MySQL is reachable; when MySQL is unreachable locally (`PrismaClientInitializationError` / `ECONNREFUSED`), `src/lib/dataService.js` + `src/lib/demoStore.js` gracefully fall back to a stateful in-memory Demo Sandbox so local demos and tests work out-of-the-box.

## Key Changes Made
### 1. Backend APIs, Auth & Security
- `src/lib/auth.js`: Unified 7-day HS256 JWT (`signToken`) matching 7-day `HttpOnly` cookie (`fictpact_token`, `setSessionCookie`, `clearSessionCookie`, `getSessionUser`).
- `src/lib/api.js`: Consistent `apiOk`/`apiError` envelopes, `requireAuth(req, allowedRoles)`, `isValidEmail`, `isSafeHttpUrl`, `parsePositiveInt`.
- `src/lib/demoAccounts.js` & `prisma/seed.ts`: Idempotent demo seeder with `bcrypt.hash` passwords (`nadia.siswa@xpact.demo` / `kopium.umkm@xpact.demo`).
- `src/lib/demoStore.js` & `src/lib/dataService.js`: Server data layer with Prisma-first execution and Demo Sandbox fallback when MySQL is offline.
- `src/app/api/auth/demo/route.ts`: New 1-click Demo Login (`POST { role: "STUDENT" | "UMKM" }`).
- Hardened all 14 routes under `src/app/api/*`: strict RBAC (`403`), atomic quest acceptance (`409` on duplicate), `https://` validation (`422` rejects `javascript:`), blocking edits to `APPROVED` submissions (`409`), `currentPassword` required for password update (`PUT /api/user`), period filtering on `/api/leaderboard?period=all|month|week`, notifications for both `STUDENT` & `UMKM`, and safe Pusher fallback on `POST /api/chat`.

### 2. UI/UX Redesign (`taste-skill v2` + Anti-Slop)
- **Landing Page (`one-motif`, seed `1841658727`, `--keep palette,type`)**:
  - 45-degree chamfered mission plate motif (`.xp-chamfer`, `.xp-chamfer-lg`, `.xp-chamfer-top`), obsidian ground (`#0E0D0C`), stone-white ink (`#F2F2F0`), Guild Amber accent (`#E8A317`), `Bricolage Grotesque` + `Plus Jakarta Sans`.
  - Live `Siswa SMK / Mitra UMKM` blown-up switcher with real redesigned dashboard previews (`/preview-siswa.jpg`, `/preview-umkm.jpg`), 144-tile workflow SVG, asymmetric real-UMKM specimen grid, `MULAI` CTA band, stepped `XPACT` footer.
- **App Screens (`true-black-flat`, seed `1466389790`)**:
  - Redesigned `/login` (prominent 1-click Demo Siswa & Demo UMKM, removed dead Google/LinkedIn buttons), `/register`, `/about`, `/not-found`, `/quest`, `/quest/[id]`, `/leaderboard`, `/dashboard-siswa`, `/dashboard-siswa/submit/[id]`, `/dashboard-umkm`, `/dashboard-umkm/quest`, `/dashboard-umkm/eksplor-siswa`, `/dashboard-umkm/profile-umkm`, `/profile`, `/profile/[id]`, `/achievements`, `/settings`, and all navbars/modals (`NotificationModal`, `ChatModal`, `ChatModalUMKM`, `AchievementModal`).
  - Removed all `alert()`/`prompt()`, emojis, gradients, neon glows, fake dates, fried-chicken Unsplash fallbacks, and hardcoded student lists.
- `prisma/schema.prisma`: Updated `binaryTargets` to `["debian-openssl-3.0.x", "rhel-openssl-3.0.x"]` for clean NixOS + Vercel builds.

## Next Steps
1. Review `git status` and `git diff`, then commit & push to GitHub when ready (intentionally not auto-committed/pushed).
2. Connect production MySQL (`DATABASE_URL`) and run `npx prisma db push && npx tsx prisma/seed.ts` before or after deploying to Vercel (`fictpactcup-fsociety.vercel.app`).
3. Optional: replace `.env` placeholder Pusher credentials with real Pusher app keys to enable cross-browser realtime chat delivery.
