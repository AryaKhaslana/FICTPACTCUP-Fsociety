import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

export const DEMO_ACCOUNTS = {
  STUDENT: {
    email: 'nadia.siswa@xpact.demo',
    password: 'demo-xpact-2026',
    username: 'Nadia Kusuma',
    role: 'STUDENT',
    bio: 'Siswi SMK RPL & Desain UI/UX, fokus website katalog UMKM dan identitas visual.',
    lokasi: 'Surabaya, Jawa Timur',
    avatarUrl: '/dita-profil.png',
  },
  UMKM: {
    email: 'kopium.umkm@xpact.demo',
    password: 'demo-xpact-2026',
    username: 'Kedai Kopi Kopium',
    role: 'UMKM',
    bio: 'Kedai kopi lokal racikan biji Jawa Timur. Membuka misi desain kemasan, menu digital, dan konten media sosial.',
    kategoriBisnis: 'F&B',
    lokasi: 'Surabaya, Jawa Timur',
    avatarUrl: '/kopium-profil1.png',
  },
};

const CORE_SKILLS = [
  { name: 'Desain Grafis', iconUrl: '/desain.png' },
  { name: 'UI/UX Design', iconUrl: '/ss-dashboard-siswa.png' },
  { name: 'Web Development', iconUrl: '/web-umkm.png' },
  { name: 'Video Editing', iconUrl: '/banner.png' },
];

export async function ensureSkills() {
  const map = {};
  for (const item of CORE_SKILLS) {
    let skill = await prisma.skill.findFirst({ where: { name: item.name } });
    if (!skill) {
      skill = await prisma.skill.create({ data: item });
    }
    map[item.name] = skill;
  }
  return map;
}

let cachedDemoPair = null;

export async function ensureDemoEnvironment() {
  if (cachedDemoPair) {
    return cachedDemoPair;
  }

  // Fast path: 1 parallel lookup skips 20+ sequential seed queries once demo users exist
  const [existingStudent, existingUmkm] = await Promise.all([
    prisma.user.findUnique({
      where: { email: DEMO_ACCOUNTS.STUDENT.email },
      select: { id: true, username: true, email: true, role: true, avatarUrl: true },
    }),
    prisma.user.findUnique({
      where: { email: DEMO_ACCOUNTS.UMKM.email },
      select: { id: true, username: true, email: true, role: true, avatarUrl: true },
    }),
  ]);

  if (existingStudent && existingUmkm) {
    cachedDemoPair = { demoStudent: existingStudent, demoUmkm: existingUmkm };
    return cachedDemoPair;
  }

  const skills = await ensureSkills();
  const hashedPassword = await bcrypt.hash(DEMO_ACCOUNTS.STUDENT.password, 10);

  const demoStudent = await prisma.user.upsert({
    where: { email: DEMO_ACCOUNTS.STUDENT.email },
    update: {
      username: DEMO_ACCOUNTS.STUDENT.username,
      bio: DEMO_ACCOUNTS.STUDENT.bio,
      lokasi: DEMO_ACCOUNTS.STUDENT.lokasi,
      avatarUrl: DEMO_ACCOUNTS.STUDENT.avatarUrl,
    },
    create: {
      ...DEMO_ACCOUNTS.STUDENT,
      password: hashedPassword,
    },
  });

  const demoUmkm = await prisma.user.upsert({
    where: { email: DEMO_ACCOUNTS.UMKM.email },
    update: {
      username: DEMO_ACCOUNTS.UMKM.username,
      bio: DEMO_ACCOUNTS.UMKM.bio,
      kategoriBisnis: DEMO_ACCOUNTS.UMKM.kategoriBisnis,
      lokasi: DEMO_ACCOUNTS.UMKM.lokasi,
      avatarUrl: DEMO_ACCOUNTS.UMKM.avatarUrl,
    },
    create: {
      ...DEMO_ACCOUNTS.UMKM,
      password: hashedPassword,
    },
  });

  // Secondary realistic partner UMKM & peer students so leaderboard and quest board look complete
  const umkmNasgor = await prisma.user.upsert({
    where: { email: 'nasgor.cak@xpact.demo' },
    update: {},
    create: {
      email: 'nasgor.cak@xpact.demo',
      username: 'Warung Nasgor Cak Hadi',
      password: hashedPassword,
      role: 'UMKM',
      bio: 'Warung nasi goreng legendaris pinggir jalan yang sedang merapikan branding gerobak dan katalog menu online.',
      kategoriBisnis: 'Kuliner',
      lokasi: 'Sidoarjo, Jawa Timur',
      avatarUrl: '/nasgor-profil.png',
    },
  });

  const umkmBakso = await prisma.user.upsert({
    where: { email: 'bakso.murni@xpact.demo' },
    update: {},
    create: {
      email: 'bakso.murni@xpact.demo',
      username: 'Bakso Urat Murni',
      password: hashedPassword,
      role: 'UMKM',
      bio: 'Usaha bakso rumahan dengan layanan katering dan paket frozen siap kirim.',
      kategoriBisnis: 'Kuliner',
      lokasi: 'Malang, Jawa Timur',
      avatarUrl: '/foto-bakso.png',
    },
  });

  const peerStudents = [
    {
      email: 'raka.siswa@xpact.demo',
      username: 'Raka Pratama',
      bio: 'Siswa SMK DKV, desain logo dan kemasan cetak.',
      avatarUrl: '/arya.png',
      xpBySkill: { 'Desain Grafis': 2200, 'UI/UX Design': 1100 },
    },
    {
      email: 'dimas.siswa@xpact.demo',
      username: 'Dimas Saputra',
      bio: 'Siswa SMK Multimedia, video reels dan motion produk.',
      avatarUrl: '/fatih.png',
      xpBySkill: { 'Video Editing': 1950, 'Desain Grafis': 700 },
    },
  ];

  for (const peer of peerStudents) {
    const u = await prisma.user.upsert({
      where: { email: peer.email },
      update: {},
      create: {
        email: peer.email,
        username: peer.username,
        password: hashedPassword,
        role: 'STUDENT',
        bio: peer.bio,
        lokasi: 'Surabaya, Jawa Timur',
        avatarUrl: peer.avatarUrl,
      },
    });
    for (const [skillName, xp] of Object.entries(peer.xpBySkill)) {
      const sk = skills[skillName];
      if (!sk) continue;
      const existing = await prisma.studentProgress.findFirst({
        where: { userId: u.id, skillId: sk.id },
      });
      if (!existing) {
        await prisma.studentProgress.create({
          data: { userId: u.id, skillId: sk.id, currentXp: xp, level: Math.floor(xp / 1000) + 1 },
        });
      }
    }
  }

  // Ensure demoStudent has real progress matching seeded completed missions
  const demoStudentXp = {
    'UI/UX Design': 1600,
    'Web Development': 1200,
    'Desain Grafis': 850,
    'Video Editing': 0,
  };
  for (const [skillName, xp] of Object.entries(demoStudentXp)) {
    const sk = skills[skillName];
    if (!sk) continue;
    const existing = await prisma.studentProgress.findFirst({
      where: { userId: demoStudent.id, skillId: sk.id },
    });
    if (!existing) {
      await prisma.studentProgress.create({
        data: {
          userId: demoStudent.id,
          skillId: sk.id,
          currentXp: xp,
          level: Math.floor(xp / 1000) + 1,
        },
      });
    }
  }

  // Seed realistic missions only if Demo UMKM has none yet (idempotent!)
  const existingDemoQuests = await prisma.quest.count({
    where: { creatorId: demoUmkm.id },
  });

  if (existingDemoQuests === 0) {
    // 1. Open quests ready to pick up on Quest Board & Dashboard Siswa
    await prisma.quest.createMany({
      data: [
        {
          title: 'Redesain Kartu Menu QR untuk Kedai Kopium',
          description:
            'Buat tampilan menu digital mobile-first untuk 18 varian kopi susu dan manual brew. Wajib ringan dibuka lewat scan QR meja tanpa perlu zoom.',
          rewardXp: 900,
          status: 'OPEN',
          creatorId: demoUmkm.id,
          categoryId: skills['UI/UX Design'].id,
        },
        {
          title: 'Landing Page Katalog Paket Kopi Literan',
          description:
            'Bangun halaman satu layar berisi daftar harga paket 1 liter, formulir pesan langsung ke WhatsApp, dan jadwal pengantaran area Surabaya.',
          rewardXp: 1200,
          status: 'OPEN',
          creatorId: demoUmkm.id,
          categoryId: skills['Web Development'].id,
        },
        {
          title: 'Identitas Logo & Stiker Gerobak Nasgor Cak Hadi',
          description:
            'Rancang logo bersih yang tetap terbaca dari jarak 15 meter untuk spanduk gerobak malam dan stiker kotak makan ukuran 6x6 cm.',
          rewardXp: 750,
          status: 'OPEN',
          creatorId: umkmNasgor.id,
          categoryId: skills['Desain Grafis'].id,
        },
        {
          title: 'Video Reels 30 Detik Proses Masak Bakso Urat',
          description:
            'Edit 6 klip mentah menjadi video vertikal 9:16 berdurasi 30 detik dengan teks harga paket frozen dan tempo potongan yang rapi.',
          rewardXp: 850,
          status: 'OPEN',
          creatorId: umkmBakso.id,
          categoryId: skills['Video Editing'].id,
        },
      ],
    });

    // 2. Active mission waiting for review (gives BOTH Demo Siswa & Demo UMKM immediate live flow!)
    const activeQuest = await prisma.quest.create({
      data: {
        title: 'Desain Kemasan Botol Cold Brew 250ml',
        description:
          'Susun layout label botol ukuran 12x7 cm dengan komposisi, tanggal sangrai, dan warna hangat khas kedai kopi lokal.',
        rewardXp: 850,
        status: 'IN_PROGRESS',
        creatorId: demoUmkm.id,
        categoryId: skills['Desain Grafis'].id,
      },
    });
    await prisma.submission.create({
      data: {
        questId: activeQuest.id,
        studentId: demoStudent.id,
        status: 'PENDING',
        fileUrl: 'https://www.figma.com/community',
        feedback: 'Sudah saya siapkan 2 variasi label cetak CMYK beserta mockup botol ukuran 250ml.',
      },
    });

    // 3. Completed mission with real UMKM review (shows in Feedback & Portfolio & Leaderboard!)
    const doneQuest = await prisma.quest.create({
      data: {
        title: 'Halaman Profil & Jam Buka Kedai Kopium',
        description:
          'Buat halaman informasi lokasi cabang, jam buka harian, dan daftar biji kopi musiman yang mudah diperbarui.',
        rewardXp: 1200,
        status: 'COMPLETED',
        creatorId: demoUmkm.id,
        categoryId: skills['Web Development'].id,
      },
    });
    await prisma.submission.create({
      data: {
        questId: doneQuest.id,
        studentId: demoStudent.id,
        status: 'APPROVED',
        fileUrl: 'https://github.com/AryaKhaslana/FICTPACTCUP-Fsociety',
        feedback: 'Halaman sudah diuji di layar ponsel 390px dan desktop.',
        umkmReview: 'Tampilan bersih, tombol arah lokasi dan daftar menu langsung dipakai pelanggan kami.',
        rating: 5,
      },
    });
  }

  cachedDemoPair = { demoStudent, demoUmkm };
  return cachedDemoPair;
}
