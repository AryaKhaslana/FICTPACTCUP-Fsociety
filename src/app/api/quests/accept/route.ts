import { revalidateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth, parsePositiveInt } from '@/lib/api';
import { getDemoStore, isDbUnreachable } from '@/lib/demoStore';

export async function POST(request: Request) {
  const { session, error } = await requireAuth(request, ['STUDENT']);
  if (error) return error;

  const currentUserId = Number(session.id);
  const body = await request.json().catch(() => null);
  const questId = parsePositiveInt(body?.questId);

  if (!questId) {
    return apiError('ID misi tidak valid.', 400, 'INVALID_QUEST_ID');
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const quest = await tx.quest.findUnique({ where: { id: questId } });
      if (!quest) return { kind: 'NOT_FOUND' as const };
      if (quest.status !== 'OPEN') return { kind: 'ALREADY_TAKEN' as const };

      const existing = await tx.submission.findFirst({
        where: {
          questId,
          studentId: currentUserId,
          status: { in: ['PENDING', 'APPROVED'] },
        },
      });
      if (existing) return { kind: 'DUPLICATE' as const };

      const updated = await tx.quest.updateMany({
        where: { id: questId, status: 'OPEN' },
        data: { status: 'IN_PROGRESS' },
      });
      if (updated.count === 0) return { kind: 'ALREADY_TAKEN' as const };

      const submission = await tx.submission.create({
        data: {
          questId,
          studentId: currentUserId,
          status: 'PENDING',
          fileUrl: '',
        },
      });
      return { kind: 'OK' as const, submission };
    });

    if (outcome.kind === 'NOT_FOUND') return apiError('Misi tidak ditemukan.', 404, 'QUEST_NOT_FOUND');
    if (outcome.kind === 'ALREADY_TAKEN') return apiError('Misi ini sudah diambil atau ditutup.', 409, 'QUEST_UNAVAILABLE');
    if (outcome.kind === 'DUPLICATE') return apiError('Anda sudah mengambil misi ini.', 409, 'ALREADY_ACCEPTED');

    revalidateTag('quests', { expire: 0 });
    return apiOk(outcome.submission, 'Misi berhasil diambil. Mulai kerjakan dan kumpulkan hasilnya.', 201);
  } catch (err) {
    if (isDbUnreachable(err)) {
      const store = getDemoStore();
      const quest = store.quests.find((q) => q.id === questId);
      if (!quest) return apiError('Misi tidak ditemukan.', 404, 'QUEST_NOT_FOUND');
      if (quest.status !== 'OPEN') return apiError('Misi ini sudah diambil atau ditutup.', 409, 'QUEST_UNAVAILABLE');
      quest.status = 'IN_PROGRESS';
      quest.updatedAt = new Date();
      const sub = {
        id: store.nextSubId++,
        questId: quest.id,
        studentId: currentUserId,
        status: 'PENDING',
        fileUrl: '',
        feedback: '',
        umkmReview: null,
        rating: null,
        submittedAt: new Date(),
        updatedAt: new Date(),
      };
      store.submissions.push(sub);
      return apiOk(sub, 'Misi berhasil diambil. Mulai kerjakan dan kumpulkan hasilnya.', 201);
    }
    console.error('Error accepting quest:', err);
    return apiError('Gagal memproses pengambilan misi.', 500, 'QUEST_ACCEPT_ERROR');
  }
}
