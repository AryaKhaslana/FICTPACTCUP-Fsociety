import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';
import {
  getDemoStore,
  isDbUnreachable,
  demoHydrateQuest,
  demoHydrateSubmission,
  demoGetUserWithProgress,
  demoGetLeaderboard,
} from '@/lib/demoStore';

// Construct navbar user from verified JWT cookie with ZERO database roundtrip
export function sessionToNavUser(session) {
  if (!session || !session.id) return null;
  return {
    id: Number(session.id),
    username: session.username || 'Pengguna',
    email: session.email || '',
    role: session.role || 'STUDENT',
    avatarUrl: session.avatarUrl || null,
  };
}

export async function getUserSafe(userId) {
  if (!userId) return null;
  try {
    return await prisma.user.findUnique({
      where: { id: Number(userId) },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        bio: true,
        avatarUrl: true,
        coverUrl: true,
        kategoriBisnis: true,
        lokasi: true,
      },
    });
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    const u = getDemoStore().users.find((item) => item.id === Number(userId));
    return u ? { ...u } : null;
  }
}

const fetchOpenQuestsCached = unstable_cache(
  async (limit) => {
    return prisma.quest.findMany({
      where: { status: 'OPEN' },
      take: limit,
      orderBy: { id: 'desc' },
      include: {
        creator: {
          select: { id: true, username: true, avatarUrl: true, lokasi: true, kategoriBisnis: true },
        },
        category: true,
      },
    });
  },
  ['xpact-open-quests'],
  { revalidate: 60, tags: ['quests'] }
);

export async function getOpenQuestsSafe(limit = 24) {
  try {
    return await fetchOpenQuestsCached(limit);
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    return getDemoStore()
      .quests.filter((q) => q.status === 'OPEN')
      .map(demoHydrateQuest)
      .sort((a, b) => b.id - a.id)
      .slice(0, limit);
  }
}

const fetchQuestDetailCached = unstable_cache(
  async (questId) => {
    return prisma.quest.findUnique({
      where: { id: Number(questId) },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            lokasi: true,
            kategoriBisnis: true,
            bio: true,
          },
        },
        category: true,
        submissions: {
          include: {
            student: { select: { id: true, username: true, avatarUrl: true } },
          },
        },
      },
    });
  },
  ['xpact-quest-detail'],
  { revalidate: 45, tags: ['quests'] }
);

export async function getQuestDetailSafe(questId) {
  try {
    return await fetchQuestDetailCached(Number(questId));
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    const found = getDemoStore().quests.find((q) => q.id === Number(questId));
    return found ? demoHydrateQuest(found) : null;
  }
}

const fetchLeaderboardCached = unstable_cache(
  async (period) => {
    const now = Date.now();
    let cutoff = null;
    if (period === 'week') cutoff = new Date(now - 7 * 24 * 60 * 60 * 1000);
    else if (period === 'month') cutoff = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        username: true,
        bio: true,
        avatarUrl: true,
        studentProgress: { select: { currentXp: true } },
        submissions: {
          where: {
            status: 'APPROVED',
            ...(cutoff ? { submittedAt: { gte: cutoff } } : {}),
          },
          select: { id: true, quest: { select: { rewardXp: true } } },
        },
      },
    });

    return students
      .map((user) => {
        const allTimeXp = user.studentProgress.reduce((sum, p) => sum + (p.currentXp || 0), 0);
        const periodXp = user.submissions.reduce((sum, s) => sum + (s.quest?.rewardXp || 0), 0);
        const xp = cutoff ? periodXp : allTimeXp;
        return {
          id: user.id,
          name: user.username || 'Siswa SMK',
          role: user.bio || 'Siswa SMK',
          questsDone: user.submissions.length,
          xp,
          totalXp: xp,
          level: Math.floor(allTimeXp / 1000) + 1,
          avatarUrl: user.avatarUrl,
        };
      })
      .sort((a, b) => b.xp - a.xp || b.questsDone - a.questsDone)
      .slice(0, 20);
  },
  ['xpact-leaderboard'],
  { revalidate: 60, tags: ['leaderboard'] }
);

export async function getLeaderboardSafe(period = 'all') {
  try {
    return await fetchLeaderboardCached(period);
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    return demoGetLeaderboard(period);
  }
}

export async function getStudentDashboardData(userId) {
  const uid = Number(userId);
  try {
    // All 4 queries run concurrently in 1 single wave (no sequential waterfall!)
    const [userData, openQuests, activeSubmissions, approvedSubmissions] = await Promise.all([
      prisma.user.findUnique({
        where: { id: uid },
        include: {
          studentProgress: { include: { skill: true } },
        },
      }),
      getOpenQuestsSafe(12),
      prisma.submission.findMany({
        where: {
          studentId: uid,
          status: { in: ['PENDING', 'REJECTED'] },
        },
        include: {
          quest: {
            include: {
              creator: { select: { id: true, username: true, avatarUrl: true } },
              category: true,
            },
          },
        },
        orderBy: { submittedAt: 'desc' },
      }),
      prisma.submission.findMany({
        where: {
          studentId: uid,
          status: 'APPROVED',
        },
        include: {
          quest: {
            include: {
              creator: { select: { username: true } },
              category: true,
            },
          },
        },
        orderBy: { submittedAt: 'desc' },
        take: 10,
      }),
    ]);

    if (!userData) return null;

    return {
      userData,
      openQuests,
      activeSubmissions,
      approvedSubmissions,
      isDemoFallback: false,
    };
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    const store = getDemoStore();
    const userData = demoGetUserWithProgress(uid);
    if (!userData) return null;

    const openQuests = store.quests
      .filter((q) => q.status === 'OPEN')
      .map(demoHydrateQuest)
      .sort((a, b) => b.id - a.id);

    const activeSubmissions = store.submissions
      .filter((s) => s.studentId === uid && (s.status === 'PENDING' || s.status === 'REJECTED'))
      .map(demoHydrateSubmission)
      .sort((a, b) => b.id - a.id);

    const approvedSubmissions = store.submissions
      .filter((s) => s.studentId === uid && s.status === 'APPROVED')
      .map(demoHydrateSubmission)
      .sort((a, b) => b.id - a.id);

    return {
      userData,
      openQuests,
      activeSubmissions,
      approvedSubmissions,
      isDemoFallback: true,
    };
  }
}

export async function getUmkmDashboardData(userId) {
  const uid = Number(userId);
  try {
    // All 4 queries run concurrently in 1 single wave (reusing cached leaderboard!)
    const [userData, submissions, quests, leaderboard] = await Promise.all([
      prisma.user.findUnique({ where: { id: uid } }),
      prisma.submission.findMany({
        where: { quest: { creatorId: uid } },
        include: {
          quest: { include: { category: true } },
          student: { select: { id: true, username: true, avatarUrl: true, bio: true } },
        },
        orderBy: { submittedAt: 'desc' },
      }),
      prisma.quest.findMany({
        where: { creatorId: uid },
        include: {
          category: true,
          submissions: {
            include: {
              student: { select: { id: true, username: true, avatarUrl: true } },
            },
          },
        },
        orderBy: { id: 'desc' },
      }),
      getLeaderboardSafe('all'),
    ]);

    if (!userData) return null;

    const topStudents = leaderboard.slice(0, 6).map((s) => ({
      id: s.id,
      name: s.name,
      role: s.role,
      avatarUrl: s.avatarUrl,
      xp: s.totalXp,
      totalMisi: s.questsDone,
    }));

    return { userData, submissions, quests, topStudents, isDemoFallback: false };
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    const store = getDemoStore();
    const userData = store.users.find((u) => u.id === uid);
    if (!userData) return null;

    const quests = store.quests
      .filter((q) => q.creatorId === uid)
      .map(demoHydrateQuest)
      .sort((a, b) => b.id - a.id);

    const questIds = new Set(quests.map((q) => q.id));
    const submissions = store.submissions
      .filter((s) => questIds.has(s.questId))
      .map(demoHydrateSubmission)
      .sort((a, b) => b.id - a.id);

    const topStudents = demoGetLeaderboard('all')
      .slice(0, 6)
      .map((s) => ({
        id: s.id,
        name: s.name,
        role: s.role,
        avatarUrl: s.avatarUrl,
        xp: s.totalXp,
        totalMisi: s.questsDone,
      }));

    return { userData, submissions, quests, topStudents, isDemoFallback: true };
  }
}

export async function getSubmissionByQuestForStudentSafe(questId, studentId) {
  try {
    return await prisma.submission.findFirst({
      where: {
        questId: Number(questId),
        studentId: Number(studentId),
      },
      include: {
        quest: {
          include: {
            creator: { select: { id: true, username: true, avatarUrl: true } },
            category: true,
          },
        },
      },
    });
  } catch (err) {
    if (!isDbUnreachable(err)) throw err;
    const found = getDemoStore().submissions.find(
      (s) => s.questId === Number(questId) && s.studentId === Number(studentId)
    );
    return found ? demoHydrateSubmission(found) : null;
  }
}
