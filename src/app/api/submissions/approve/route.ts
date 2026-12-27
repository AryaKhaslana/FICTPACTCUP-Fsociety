import { revalidateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth, parsePositiveInt } from '@/lib/api';
import { getDemoStore, isDbUnreachable } from '@/lib/demoStore';

export async function POST(request: Request) {
  const { session, error } = await requireAuth(request, ['UMKM', 'ADMIN']);
  if (error) return error;

  const currentUserId = Number(session.id);
  const body = await request.json().catch(() => null);
  const submissionId = parsePositiveInt(body?.submissionId);

  if (!submissionId) {
    return apiError('ID pengumpulan tidak valid.', 400, 'INVALID_SUBMISSION_ID');
  }

  const rawRating = Number(body?.rating ?? 5);
  const reviewRating = Number.isFinite(rawRating)
    ? Math.min(5, Math.max(1, Math.round(rawRating)))
    : 5;
  const reviewText =
    typeof body?.feedback === 'string' && body.feedback.trim()
      ? body.feedback.trim().slice(0, 1000)
      : 'Hasil pengerjaan sesuai kebutuhan usaha kami.';

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const submission = await tx.submission.findUnique({
        where: { id: submissionId },
        include: { quest: true },
      });

      if (!submission) return { kind: 'NOT_FOUND' as const };
      if (submission.quest.creatorId !== currentUserId) return { kind: 'FORBIDDEN' as const };
      if (submission.status === 'APPROVED') return { kind: 'ALREADY_APPROVED' as const };
      if (!submission.fileUrl) return { kind: 'NO_DELIVERABLE' as const };

      await tx.submission.update({
        where: { id: submissionId },
        data: { status: 'APPROVED', umkmReview: reviewText, rating: reviewRating },
      });

      await tx.quest.update({
        where: { id: submission.questId },
        data: { status: 'COMPLETED' },
      });

      const xpReward = submission.quest.rewardXp || 500;
      const existingProgress = await tx.studentProgress.findFirst({
        where: { userId: submission.studentId, skillId: submission.quest.categoryId },
      });

      if (existingProgress) {
        const totalXp = existingProgress.currentXp + xpReward;
        await tx.studentProgress.update({
          where: { id: existingProgress.id },
          data: { currentXp: totalXp, level: Math.floor(totalXp / 1000) + 1 },
        });
      } else {
        await tx.studentProgress.create({
          data: {
            userId: submission.studentId,
            skillId: submission.quest.categoryId,
            currentXp: xpReward,
            level: Math.floor(xpReward / 1000) + 1,
          },
        });
      }

      return { kind: 'OK' as const, xpReward };
    });

    if (outcome.kind === 'NOT_FOUND') return apiError('Data pengumpulan tidak ditemukan.', 404, 'SUBMISSION_NOT_FOUND');
    if (outcome.kind === 'FORBIDDEN') return apiError('Hanya UMKM pembuat misi yang dapat menyetujui hasil ini.', 403, 'FORBIDDEN');
    if (outcome.kind === 'ALREADY_APPROVED') return apiError('Hasil misi ini sudah disetujui sebelumnya.', 409, 'ALREADY_APPROVED');
    if (outcome.kind === 'NO_DELIVERABLE') return apiError('Siswa belum melampirkan tautan hasil karya.', 409, 'NO_DELIVERABLE');

    revalidateTag('quests', { expire: 0 });
    revalidateTag('leaderboard', { expire: 0 });
    return apiOk(
      { submissionId, xpAwarded: outcome.xpReward },
      `Hasil disetujui dan +${outcome.xpReward} XP diberikan ke siswa.`
    );
  } catch (err) {
    if (isDbUnreachable(err)) {
      const store = getDemoStore();
      const sub = store.submissions.find((s) => s.id === submissionId);
      if (!sub) return apiError('Data pengumpulan tidak ditemukan.', 404, 'SUBMISSION_NOT_FOUND');
      const quest = store.quests.find((q) => q.id === sub.questId);
      if (!quest || quest.creatorId !== currentUserId) return apiError('Hanya UMKM pembuat misi yang dapat menyetujui hasil ini.', 403, 'FORBIDDEN');
      if (sub.status === 'APPROVED') return apiError('Hasil misi ini sudah disetujui.', 409, 'ALREADY_APPROVED');
      sub.status = 'APPROVED';
      sub.umkmReview = reviewText;
      sub.rating = reviewRating;
      sub.updatedAt = new Date();
      quest.status = 'COMPLETED';
      quest.updatedAt = new Date();
      const xpReward = quest.rewardXp || 500;
      const prog = store.studentProgress.find((p) => p.userId === sub.studentId && p.skillId === quest.categoryId);
      if (prog) {
        prog.currentXp += xpReward;
        prog.level = Math.floor(prog.currentXp / 1000) + 1;
      } else {
        store.studentProgress.push({
          id: store.nextProgId++,
          userId: sub.studentId,
          skillId: quest.categoryId,
          currentXp: xpReward,
          level: Math.floor(xpReward / 1000) + 1,
        });
      }
      return apiOk({ submissionId, xpAwarded: xpReward }, `Hasil disetujui dan +${xpReward} XP diberikan ke siswa.`);
    }
    console.error('Error approving submission:', err);
    return apiError('Gagal menyetujui hasil misi.', 500, 'APPROVE_ERROR');
  }
}
