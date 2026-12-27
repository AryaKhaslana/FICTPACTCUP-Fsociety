import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[seed] Memulai seeding data XPACT...');
  const hashedPassword = await bcrypt.hash('demo-xpact-2026', 10);

  const skillDefs = [
    { name: 'Desain Grafis', iconUrl: '/desain.png' },
    { name: 'UI/UX Design', iconUrl: '/ss-dashboard-siswa.png' },
    { name: 'Web Development', iconUrl: '/web-umkm.png' },
    { name: 'Video Editing', iconUrl: '/banner.png' },
  ];

  const skills: Record<string, { id: number; name: string }> = {};
  for (const s of skillDefs) {
    let found = await prisma.skill.findFirst({ where: { name: s.name } });
    if (!found) {
      found = await prisma.skill.create({ data: s });
    }
    skills[s.name] = found;
  }

  const demoUmkm = await prisma.user.upsert({
    where: { email: 'kopium.umkm@xpact.demo' },
    update: {},
    create: {
      username: 'Kedai Kopi Kopium',
      email: 'kopium.umkm@xpact.demo',
      password: hashedPassword,
      role: 'UMKM',
      kategoriBisnis: 'F&B',
      lokasi: 'Surabaya, Jawa Timur',
      avatarUrl: '/kopium-profil1.png',
      bio: 'Kedai kopi lokal racikan biji Jawa Timur. Membuka misi desain kemasan, menu digital, dan konten media sosial.',
    },
  });

  const umkmNasgor = await prisma.user.upsert({
    where: { email: 'nasgor.cak@xpact.demo' },
    update: {},
    create: {
      username: 'Warung Nasgor Cak Hadi',
      email: 'nasgor.cak@xpact.demo',
      password: hashedPassword,
      role: 'UMKM',
      kategoriBisnis: 'Kuliner',
      lokasi: 'Sidoarjo, Jawa Timur',
      avatarUrl: '/nasgor-profil.png',
      bio: 'Warung nasi goreng legendaris yang memperbarui tampilan gerobak dan katalog menu pesan antar.',
    },
  });

  const demoStudent = await prisma.user.upsert({
    where: { email: 'nadia.siswa@xpact.demo' },
    update: {},
    create: {
      username: 'Nadia Kusuma',
      email: 'nadia.siswa@xpact.demo',
      password: hashedPassword,
      role: 'STUDENT',
      lokasi: 'Surabaya, Jawa Timur',
      avatarUrl: '/dita-profil.png',
      bio: 'Siswi SMK RPL & Desain UI/UX, fokus katalog UMKM dan identitas visual.',
    },
  });

  const existingProgress = await prisma.studentProgress.count({ where: { userId: demoStudent.id } });
  if (existingProgress === 0) {
    await prisma.studentProgress.createMany({
      data: [
        { userId: demoStudent.id, skillId: skills['UI/UX Design'].id, currentXp: 1600, level: 2 },
        { userId: demoStudent.id, skillId: skills['Web Development'].id, currentXp: 1200, level: 2 },
        { userId: demoStudent.id, skillId: skills['Desain Grafis'].id, currentXp: 850, level: 1 },
        { userId: demoStudent.id, skillId: skills['Video Editing'].id, currentXp: 0, level: 1 },
      ],
    });
  }

  const existingQuests = await prisma.quest.count({ where: { creatorId: demoUmkm.id } });
  if (existingQuests === 0) {
    await prisma.quest.createMany({
      data: [
        {
          title: 'Redesain Kartu Menu QR untuk Kedai Kopium',
          description:
            'Buat tampilan menu digital mobile-first untuk 18 varian kopi susu dan manual brew agar nyaman dibuka lewat scan QR meja.',
          rewardXp: 900,
          status: 'OPEN',
          creatorId: demoUmkm.id,
          categoryId: skills['UI/UX Design'].id,
        },
        {
          title: 'Landing Page Katalog Paket Kopi Literan',
          description:
            'Bangun halaman satu layar berisi harga paket 1 liter, formulir pesan ke WhatsApp, dan jadwal antar area Surabaya.',
          rewardXp: 1200,
          status: 'OPEN',
          creatorId: demoUmkm.id,
          categoryId: skills['Web Development'].id,
        },
        {
          title: 'Identitas Logo & Stiker Gerobak Nasgor Cak Hadi',
          description:
            'Rancang logo bersih yang terbaca dari jarak 15 meter untuk spanduk gerobak malam dan stiker kotak makan 6x6 cm.',
          rewardXp: 750,
          status: 'OPEN',
          creatorId: umkmNasgor.id,
          categoryId: skills['Desain Grafis'].id,
        },
      ],
    });
  }

  console.log('[seed] Seeding XPACT selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
