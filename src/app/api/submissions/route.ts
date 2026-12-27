import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth, parsePositiveInt, isSafeHttpUrl } from '@/lib/api';
import { getDemoStore, isDbUnreachable } from '@/lib/demoStore';

export async function POST(request: Request) {
  const { session, error } = await requireAuth(request, ['STUDENT']);
  if (error) return error;

  const currentUserId = Number(session.id);
  const body = await request.json().catch(() => null);
  const submissionId = parsePositiveInt(body?.submissionId);
  const fileUrl = typeof body?.fileUrl === 'string' ? body.fileUrl.trim() : '';
  const pesanUMKM = typeof body?.pesanUMKM === 'string' ? body.pesanUMKM.trim().slice(0, 1000) : '';

  if (!submissionId) {
    return apiError('ID pengumpulan tidak valid.', 400, 'INVALID_SUBMISSION_ID');
  }
  if (!isSafeHttpUrl(fileUrl)) {
    return apiError('Masukkan tautan hasil yang valid diawali https:// atau http://.', 422, 'INVALID_URL');
  }

  try {
    const targetSub = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!targetSub) return apiError('Data pengerjaan misi tidak ditemukan.', 404, 'SUBMISSION_NOT_FOUND');
    if (targetSub.studentId !== currentUserId) return apiError('Anda tidak berhak mengubah pengumpulan misi ini.', 403, 'FORBIDDEN');
    if (targetSub.status === 'APPROVED') return apiError('Misi ini sudah disetujui UMKM dan tidak dapat diubah lagi.', 409, 'ALREADY_APPROVED');

    const updatedSubmission = await prisma.submission.update({
      where: { id: submissionId },
      data: { fileUrl, status: 'PENDING', feedback: pesanUMKM },
    });

    return apiOk(updatedSubmission, 'Hasil karya terkirim dan menunggu penilaian UMKM.', 200);
  } catch (err) {
    if (isDbUnreachable(err)) {
      const store = getDemoStore();
      const target = store.submissions.find((s) => s.id === submissionId);
      if (!target) return apiError('Data pengerjaan misi tidak ditemukan.', 404, 'SUBMISSION_NOT_FOUND');
      if (target.studentId !== currentUserId) return apiError('Anda tidak berhak mengubah pengumpulan misi ini.', 403, 'FORBIDDEN');
      if (target.status === 'APPROVED') return apiError('Misi sudah disetujui.', 409, 'ALREADY_APPROVED');
      target.fileUrl = fileUrl;
      target.status = 'PENDING';
      target.feedback = pesanUMKM;
      target.updatedAt = new Date();
      return apiOk(target, 'Hasil karya terkirim dan menunggu penilaian UMKM.', 200);
    }
    console.error('Error submitting quest result:', err);
    return apiError('Gagal mengirim hasil misi ke server.', 500, 'SUBMISSION_ERROR');
  }
}
