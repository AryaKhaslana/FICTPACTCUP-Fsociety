import { revalidateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth } from '@/lib/api';
import { getDemoStore, isDbUnreachable, demoHydrateQuest } from '@/lib/demoStore';

const CATEGORY_MAP: Record<string, string> = {
  'Video Editing': 'Video Editing',
  Editing: 'Video Editing',
  'Web Dev': 'Web Development',
  'Web Development': 'Web Development',
  'UI/UX': 'UI/UX Design',
  'UI/UX Design': 'UI/UX Design',
  'Desain / UI UX': 'UI/UX Design',
  'Desain Grafis': 'Desain Grafis',
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status')?.toUpperCase();
  const search = searchParams.get('search')?.trim();
  const category = searchParams.get('category')?.trim();
  const limitParam = Number(searchParams.get('limit'));
  const take = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 100 ? limitParam : 50;

  try {
    const where: Record<string, unknown> = {};
    if (status && ['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CLOSED'].includes(status)) {
      where.status = status;
    }
    if (category && category !== 'All' && category !== 'Semua') {
      where.category = { name: { contains: category } };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { creator: { username: { contains: search } } },
      ];
    }

    const quests = await prisma.quest.findMany({
      where,
      take,
      orderBy: { id: 'desc' },
      include: {
        creator: {
          select: { id: true, username: true, avatarUrl: true, lokasi: true, kategoriBisnis: true },
        },
        category: true,
        submissions: {
          select: {
            id: true,
            status: true,
            studentId: true,
            student: { select: { id: true, username: true, avatarUrl: true } },
          },
        },
      },
    });

    const response = apiOk(quests, 'Daftar misi dimuat.');
    if (!search) {
      response.headers.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    }
    return response;
  } catch (error) {
    if (isDbUnreachable(error)) {
      let items = getDemoStore().quests.map(demoHydrateQuest);
      if (status) items = items.filter((q) => q.status === status);
      if (category && category !== 'All' && category !== 'Semua') {
        const cLow = category.toLowerCase();
        items = items.filter((q) => (q.category?.name || '').toLowerCase().includes(cLow));
      }
      if (search) {
        const sLow = search.toLowerCase();
        items = items.filter(
          (q) =>
            q.title.toLowerCase().includes(sLow) ||
            q.description.toLowerCase().includes(sLow) ||
            (q.creator?.username || '').toLowerCase().includes(sLow)
        );
      }
      return apiOk(items.sort((a, b) => b.id - a.id).slice(0, take), 'Daftar misi dimuat.');
    }
    console.error('Error fetching quests:', error);
    return apiError('Gagal memuat daftar misi.', 500, 'QUESTS_FETCH_ERROR');
  }
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(req, ['UMKM', 'ADMIN']);
  if (error) return error;

  const body = await req.json().catch(() => null);
  if (!body) {
    return apiError('Format permintaan tidak valid.', 400, 'INVALID_JSON');
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const rawXp = Number(body.rewardXp ?? body.xp ?? 500);
  const rewardXp = Number.isFinite(rawXp) ? Math.min(5000, Math.max(100, Math.round(rawXp))) : 500;
  const categoryName = CATEGORY_MAP[String(body.kategori || '').trim()] || 'Desain Grafis';

  if (title.length < 4) {
    return apiError('Judul misi minimal 4 karakter.', 422, 'INVALID_TITLE');
  }
  if (description.length < 10) {
    return apiError('Deskripsi misi minimal 10 karakter agar jelas bagi siswa.', 422, 'INVALID_DESCRIPTION');
  }

  try {
    let skill = await prisma.skill.findFirst({
      where: { name: { contains: categoryName.split(' ')[0] } },
    });
    if (!skill) {
      skill = await prisma.skill.create({
        data: { name: categoryName, iconUrl: '/desain.png' },
      });
    }

    const newQuest = await prisma.quest.create({
      data: {
        title,
        description,
        rewardXp,
        status: 'OPEN',
        creatorId: Number(session.id),
        categoryId: skill.id,
      },
      include: {
        category: true,
        creator: { select: { id: true, username: true, avatarUrl: true } },
      },
    });

    revalidateTag('quests', { expire: 0 });
    return apiOk(newQuest, 'Misi berhasil dipublikasikan.', 201);
  } catch (err) {
    if (isDbUnreachable(err)) {
      const store = getDemoStore();
      const skill =
        store.skills.find((s) =>
          s.name.toLowerCase().includes(categoryName.split(' ')[0].toLowerCase())
        ) || store.skills[0];
      const created = {
        id: store.nextQuestId++,
        title,
        description,
        rewardXp,
        status: 'OPEN',
        creatorId: Number(session.id),
        categoryId: skill.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.quests.push(created);
      return apiOk(demoHydrateQuest(created), 'Misi berhasil dipublikasikan.', 201);
    }
    console.error('Error creating quest:', err);
    return apiError('Gagal mempublikasikan misi.', 500, 'QUEST_CREATE_ERROR');
  }
}
