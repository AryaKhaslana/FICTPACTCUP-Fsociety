// Server-side in-memory Demo Sandbox used ONLY when MySQL is unreachable (e.g. local preview without MySQL daemon).
// When MySQL is connected, all routes use Prisma directly.

export function isDbUnreachable(error) {
  if (!error) return false;
  const name = String(error.name || '');
  const code = String(error.code || error.errorCode || '');
  const msg = String(error.message || '');
  return (
    name === 'PrismaClientInitializationError' ||
    code === 'P1001' ||
    code === 'P1002' ||
    code === 'P1003' ||
    code === 'P2021' ||
    msg.includes("Can't reach database server") ||
    msg.includes('Environment variable not found') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('ETIMEDOUT')
  );
}

function createInitialStore() {
  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  const skills = [
    { id: 1, name: 'Desain Grafis', iconUrl: '/desain.png' },
    { id: 2, name: 'UI/UX Design', iconUrl: '/ss-dashboard-siswa.png' },
    { id: 3, name: 'Web Development', iconUrl: '/web-umkm.png' },
    { id: 4, name: 'Video Editing', iconUrl: '/banner.png' },
  ];

  const users = [
    {
      id: 9001,
      username: 'Nadia Kusuma',
      email: 'nadia.siswa@xpact.demo',
      role: 'STUDENT',
      bio: 'Siswi SMK RPL & Desain UI/UX, fokus katalog UMKM dan identitas visual.',
      avatarUrl: '/dita-profil.png',
      coverUrl: '/kopiumbg.png',
      kategoriBisnis: null,
      lokasi: 'Surabaya, Jawa Timur',
      createdAt: daysAgo(45),
    },
    {
      id: 9002,
      username: 'Kedai Kopi Kopium',
      email: 'kopium.umkm@xpact.demo',
      role: 'UMKM',
      bio: 'Kedai kopi lokal racikan biji Jawa Timur. Membuka misi desain kemasan, menu digital, dan katalog web.',
      avatarUrl: '/kopium-profil1.png',
      coverUrl: '/kopiumbg.png',
      kategoriBisnis: 'F&B',
      lokasi: 'Surabaya, Jawa Timur',
      createdAt: daysAgo(60),
    },
    {
      id: 9003,
      username: 'Warung Nasgor Cak Hadi',
      email: 'nasgor.cak@xpact.demo',
      role: 'UMKM',
      bio: 'Warung nasi goreng malam khas Surabaya yang merapikan identitas gerobak dan stiker kemasan.',
      avatarUrl: '/nasgor-profil.png',
      coverUrl: '/nasgorbg.png',
      kategoriBisnis: 'Kuliner',
      lokasi: 'Sidoarjo, Jawa Timur',
      createdAt: daysAgo(50),
    },
    {
      id: 9004,
      username: 'Bakso Urat Murni',
      email: 'bakso.murni@xpact.demo',
      role: 'UMKM',
      bio: 'Usaha bakso rumahan dengan layanan katering dan paket frozen siap kirim.',
      avatarUrl: '/foto-bakso.png',
      coverUrl: '/foto-bakso.png',
      kategoriBisnis: 'Kuliner',
      lokasi: 'Malang, Jawa Timur',
      createdAt: daysAgo(40),
    },
    {
      id: 9008,
      username: 'Ayam Geprek Mbok Darmi',
      email: 'geprek.darmi@xpact.demo',
      role: 'UMKM',
      bio: 'Kedai ayam geprek sambal bawang favorit mahasiswa sekitar kampus Surabaya.',
      avatarUrl: '/ayam-geprek.jpg',
      coverUrl: '/ayam-geprek.jpg',
      kategoriBisnis: 'Kuliner',
      lokasi: 'Surabaya, Jawa Timur',
      createdAt: daysAgo(28),
    },
    {
      id: 9009,
      username: 'Studio Sablon Karya Muda',
      email: 'sablon.karya@xpact.demo',
      role: 'UMKM',
      bio: 'Workshop sablon kaos komunitas dan totebag UMKM lokal.',
      avatarUrl: '/ditabg.png',
      coverUrl: '/ditabg.png',
      kategoriBisnis: 'Kreatif',
      lokasi: 'Sidoarjo, Jawa Timur',
      createdAt: daysAgo(22),
    },
    {
      id: 9005,
      username: 'Raka Pratama',
      email: 'raka.siswa@xpact.demo',
      role: 'STUDENT',
      bio: 'Siswa SMK DKV, desain logo dan kemasan cetak untuk kuliner lokal.',
      avatarUrl: '/arya.png',
      coverUrl: null,
      kategoriBisnis: null,
      lokasi: 'Surabaya, Jawa Timur',
      createdAt: daysAgo(52),
    },
    {
      id: 9006,
      username: 'Dimas Saputra',
      email: 'dimas.siswa@xpact.demo',
      role: 'STUDENT',
      bio: 'Siswa SMK Multimedia, video reels dan foto produk.',
      avatarUrl: '/fatih.png',
      coverUrl: null,
      kategoriBisnis: null,
      lokasi: 'Gresik, Jawa Timur',
      createdAt: daysAgo(38),
    },
    {
      id: 9007,
      username: 'Salsa Maharani',
      email: 'salsa.siswa@xpact.demo',
      role: 'STUDENT',
      bio: 'Siswi SMK TKJ & Front-End, membangun landing page katalog cepat.',
      avatarUrl: '/dita-profil.png',
      coverUrl: null,
      kategoriBisnis: null,
      lokasi: 'Surabaya, Jawa Timur',
      createdAt: daysAgo(30),
    },
  ];

  const studentProgress = [
    { id: 1, userId: 9001, skillId: 2, currentXp: 1600, level: 2 },
    { id: 2, userId: 9001, skillId: 3, currentXp: 1200, level: 2 },
    { id: 3, userId: 9001, skillId: 1, currentXp: 850, level: 1 },
    { id: 4, userId: 9001, skillId: 4, currentXp: 0, level: 1 },
    { id: 5, userId: 9005, skillId: 1, currentXp: 2100, level: 3 },
    { id: 6, userId: 9005, skillId: 2, currentXp: 900, level: 1 },
    { id: 7, userId: 9006, skillId: 4, currentXp: 1750, level: 2 },
    { id: 8, userId: 9006, skillId: 1, currentXp: 650, level: 1 },
    { id: 9, userId: 9007, skillId: 3, currentXp: 1450, level: 2 },
  ];

  const quests = [
    {
      id: 501,
      title: 'Redesain Kartu Menu QR untuk Kedai Kopium',
      description:
        'Buat tampilan menu digital mobile-first untuk 18 varian kopi susu dan manual brew. Wajib ringan dibuka lewat scan QR meja tanpa perlu zoom.',
      rewardXp: 900,
      status: 'OPEN',
      creatorId: 9002,
      categoryId: 2,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: 502,
      title: 'Landing Page Katalog Paket Kopi Literan',
      description:
        'Bangun halaman satu layar berisi daftar harga paket 1 liter, formulir pesan langsung ke WhatsApp, dan jadwal pengantaran area Surabaya.',
      rewardXp: 1200,
      status: 'OPEN',
      creatorId: 9002,
      categoryId: 3,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: 503,
      title: 'Identitas Logo & Stiker Gerobak Nasgor Cak Hadi',
      description:
        'Rancang logo bersih yang tetap terbaca dari jarak 15 meter untuk spanduk gerobak malam dan stiker kotak makan ukuran 6x6 cm.',
      rewardXp: 750,
      status: 'OPEN',
      creatorId: 9003,
      categoryId: 1,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4),
    },
    {
      id: 504,
      title: 'Video Reels 30 Detik Proses Masak Bakso Urat',
      description:
        'Edit 6 klip mentah menjadi video vertikal 9:16 berdurasi 30 detik dengan teks harga paket frozen dan tempo potongan yang rapi.',
      rewardXp: 850,
      status: 'OPEN',
      creatorId: 9004,
      categoryId: 4,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: 508,
      title: 'Foto & Daftar Menu Paket Ayam Geprek',
      description:
        'Susun kartu menu cetak A4 dan gambar katalog GoFood/GrabFood untuk 8 paket sambal bawang dan lalapan.',
      rewardXp: 700,
      status: 'OPEN',
      creatorId: 9008,
      categoryId: 1,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: 509,
      title: 'Kalkulator Harga Cetak Sablon Kaos Online',
      description:
        'Buat halaman web ringan untuk menghitung estimasi biaya sablon berdasarkan jumlah kaos, warna tinta, dan ukuran cetak.',
      rewardXp: 1100,
      status: 'OPEN',
      creatorId: 9009,
      categoryId: 3,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 505,
      title: 'Desain Kemasan Botol Cold Brew 250ml',
      description:
        'Susun layout label botol ukuran 12x7 cm dengan komposisi, tanggal sangrai, dan warna hangat khas kedai kopi lokal.',
      rewardXp: 850,
      status: 'IN_PROGRESS',
      creatorId: 9002,
      categoryId: 1,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(1),
    },
    {
      id: 506,
      title: 'Halaman Profil & Jam Buka Kedai Kopium',
      description:
        'Buat halaman informasi lokasi cabang, jam buka harian, dan daftar biji kopi musiman yang mudah diperbarui.',
      rewardXp: 1200,
      status: 'COMPLETED',
      creatorId: 9002,
      categoryId: 3,
      createdAt: daysAgo(14),
      updatedAt: daysAgo(3),
    },
    {
      id: 507,
      title: 'Poster Promo Paket Hemat Makan Siang',
      description:
        'Buat poster ukuran A3 siap cetak dan versi feed Instagram 4:5 untuk promo paket nasi goreng + es teh.',
      rewardXp: 850,
      status: 'COMPLETED',
      creatorId: 9003,
      categoryId: 1,
      createdAt: daysAgo(20),
      updatedAt: daysAgo(10),
    },
  ];

  const submissions = [
    {
      id: 701,
      questId: 505,
      studentId: 9001,
      status: 'PENDING',
      fileUrl: 'https://www.figma.com/community',
      feedback: 'Sudah saya siapkan 2 variasi label cetak CMYK beserta mockup botol ukuran 250ml.',
      umkmReview: null,
      rating: null,
      submittedAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 702,
      questId: 506,
      studentId: 9001,
      status: 'APPROVED',
      fileUrl: 'https://github.com/AryaKhaslana/FICTPACTCUP-Fsociety',
      feedback: 'Halaman sudah diuji di layar ponsel 390px dan desktop.',
      umkmReview: 'Tampilan bersih, tombol arah lokasi dan daftar menu langsung dipakai pelanggan kami.',
      rating: 5,
      submittedAt: daysAgo(4),
      updatedAt: daysAgo(3),
    },
    {
      id: 703,
      questId: 507,
      studentId: 9005,
      status: 'APPROVED',
      fileUrl: 'https://www.behance.net',
      feedback: 'File CMYK dan PNG feed sudah rapi dalam satu folder.',
      umkmReview: 'Huruf terbaca jelas dari jauh dan warna sesuai gerobak kami.',
      rating: 5,
      submittedAt: daysAgo(11),
      updatedAt: daysAgo(10),
    },
  ];

  return {
    skills,
    users,
    studentProgress,
    quests,
    submissions,
    nextQuestId: 600,
    nextSubId: 800,
    nextProgId: 50,
  };
}

export function getDemoStore() {
  if (!globalThis.__xpactDemoStore) {
    globalThis.__xpactDemoStore = createInitialStore();
  }
  return globalThis.__xpactDemoStore;
}

export function demoHydrateQuest(q) {
  const store = getDemoStore();
  const creator = store.users.find((u) => u.id === q.creatorId) || null;
  const category = store.skills.find((s) => s.id === q.categoryId) || store.skills[0];
  const submissions = store.submissions
    .filter((s) => s.questId === q.id)
    .map((s) => ({
      ...s,
      student: store.users.find((u) => u.id === s.studentId) || null,
    }));
  return { ...q, creator, category, submissions };
}

export function demoHydrateSubmission(sub) {
  const store = getDemoStore();
  const quest = store.quests.find((q) => q.id === sub.questId);
  const student = store.users.find((u) => u.id === sub.studentId) || null;
  return {
    ...sub,
    student,
    quest: quest ? demoHydrateQuest(quest) : null,
  };
}

export function demoGetUserWithProgress(userId) {
  const store = getDemoStore();
  const user = store.users.find((u) => u.id === Number(userId));
  if (!user) return null;
  const studentProgress = store.studentProgress
    .filter((p) => p.userId === user.id)
    .map((p) => ({
      ...p,
      skill: store.skills.find((s) => s.id === p.skillId) || store.skills[0],
    }));
  return { ...user, studentProgress };
}

export function demoGetLeaderboard(period = 'all') {
  const store = getDemoStore();
  const now = Date.now();
  let cutoff = null;
  if (period === 'week') cutoff = now - 7 * 24 * 60 * 60 * 1000;
  else if (period === 'month') cutoff = now - 30 * 24 * 60 * 60 * 1000;

  return store.users
    .filter((u) => u.role === 'STUDENT')
    .map((u) => {
      const allTimeXp = store.studentProgress
        .filter((p) => p.userId === u.id)
        .reduce((sum, p) => sum + p.currentXp, 0);
      const approved = store.submissions.filter(
        (s) =>
          s.studentId === u.id &&
          s.status === 'APPROVED' &&
          (!cutoff || new Date(s.updatedAt).getTime() >= cutoff)
      );
      const periodXp = approved.reduce((sum, s) => {
        const q = store.quests.find((item) => item.id === s.questId);
        return sum + (q?.rewardXp || 0);
      }, 0);
      const totalXp = cutoff ? periodXp : allTimeXp;
      return {
        id: u.id,
        name: u.username,
        avatarUrl: u.avatarUrl,
        totalXp,
        xp: totalXp,
        level: Math.floor(allTimeXp / 1000) + 1,
        questsDone: approved.length,
        role: u.bio || 'Siswa SMK',
      };
    })
    .sort((a, b) => b.totalXp - a.totalXp || b.questsDone - a.questsDone);
}
