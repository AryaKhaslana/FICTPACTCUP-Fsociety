import { revalidateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth, parsePositiveInt } from '@/lib/api';
import { getDemoStore, isDbUnreachable } from '@/lib/demoStore';

export async function POST(req: Request) {
  const { session, error } = await requireAuth(req, ['UMKM', 'ADMIN']);
  if (error) return error;

  const currentUserId = Number(session.id);
  const body = await req.json().catch(() => null);
  const submissionId = parsePositiveInt(body?.submissionId);

  if (!submissionId) {
    return apiError('ID pengumpulan tidak valid.', 400, 'INVALID_SUBMISSION_ID');
  }

  const note =
    typeof body?.rejectMessage === 'string' && body.rejectMessage.trim()
      ? body.rejectMessage.trim().slice(0, 1000)
      : 'Mohon sesuaikan kembali dengan catatan brief misi.';

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const submission = await tx.submission.findUnique({
        where: { id: submissionId },
        include: { quest: true },
      });

      if (!submission) return { kind: 'NOT_FOUND' as const };
      if (submission.quest.creatorId !== currentUserId) return { kind: 'FORBIDDEN' as const };
      if (submission.status === 'APPROVED') return { kind: 'ALREADY_APPROVED' as const };

      const updated = await tx.submission.update({
        where: { id: submission.id },
        data: { status: 'REJECTED', umkmReview: note },
      });

      await tx.quest.update({
        where: { id: submission.questId },
        data: { status: 'IN_PROGRESS' },
      });

      return { kind: 'OK' as const, updated };
    });

    if (outcome.kind === 'NOT_FOUND') return apiError('Data pengumpulan tidak ditemukan.', 404, 'SUBMISSION_NOT_FOUND');
    if (outcome.kind === 'FORBIDDEN') return apiError('Hanya UMKM pembuat misi yang dapat meminta revisi.', 403, 'FORBIDDEN');
    if (outcome.kind === 'ALREADY_APPROVED') return apiError('Misi yang sudah disetujui tidak dapat diminta revisi.', 409, 'ALREADY_APPROVED');

    revalidateTag('quests', { expire: 0 });
    return apiOk(outcome.updated, 'Catatan revisi terkirim ke siswa.');
  } catch (err) {
    if (isDbUnreachable(err)) {
      const store = getDemoStore();
      const sub = store.submissions.find((s) => s.id === submissionId);
      if (!sub) return apiError('Data pengumpulan tidak ditemukan.', 404, 'SUBMISSION_NOT_FOUND');
      const quest = store.quests.find((q) => q.id === sub.questId);
      if (!quest || quest.creatorId !== currentUserId) return apiError('Hanya UMKM pembuat misi yang dapat meminta revisi.', 403, 'FORBIDDEN');
      if (sub.status === 'APPROVED') return apiError('Misi yang sudah disetujui tidak dapat diminta revisi.', 409, 'ALREADY_APPROVED');
      sub.status = 'REJECTED';
      sub.umkmReview = note;
      sub.updatedAt = new Date();
      quest.status = 'IN_PROGRESS';
      return apiOk(sub, 'Catatan revisi terkirim ke siswa.');
    }
    console.error('Error rejecting submission:', err);
    return apiError('Gagal memproses permintaan revisi.', 500, 'REJECT_ERROR');
  }
}
