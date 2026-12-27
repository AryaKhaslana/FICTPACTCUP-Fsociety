import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth } from '@/lib/api';
import { getDemoStore, isDbUnreachable, demoHydrateSubmission } from '@/lib/demoStore';

function formatTimeId(dateInput: Date | string) {
  return new Date(dateInput).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function GET(request: Request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const currentUserId = Number(session.id);
    const role = String(session.role || '').toUpperCase();

    if (role === 'UMKM') {
      const incoming = await prisma.submission.findMany({
        where: { quest: { creatorId: currentUserId } },
        include: {
          quest: { select: { title: true, rewardXp: true } },
          student: { select: { username: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 15,
      });

      const notifications = incoming.map((sub) => {
        const siswa = sub.student?.username || 'Siswa SMK';
        const judul = sub.quest?.title || 'Misi';
        const hasLink = Boolean(sub.fileUrl && sub.fileUrl.trim());

        if (sub.status === 'PENDING' && hasLink) {
          return {
            id: sub.id,
            type: 'quest',
            text: `${siswa} mengumpulkan hasil untuk misi "${judul}" dan menunggu penilaian Anda.`,
            highlight: 'Siap dinilai',
            time: formatTimeId(sub.updatedAt || sub.submittedAt),
            unread: true,
            isRedText: false,
            isDimmed: false,
          };
        }
        if (sub.status === 'APPROVED') {
          return {
            id: sub.id,
            type: 'success',
            text: `Anda menyetujui pengerjaan ${siswa} pada misi "${judul}".`,
            highlight: `+${sub.quest?.rewardXp || 0} XP`,
            time: formatTimeId(sub.updatedAt || sub.submittedAt),
            unread: false,
            isRedText: false,
            isDimmed: true,
          };
        }
        if (sub.status === 'REJECTED') {
          return {
            id: sub.id,
            type: 'warning',
            text: `Permintaan revisi terkirim ke ${siswa} untuk misi "${judul}".`,
            highlight: 'Revisi',
            time: formatTimeId(sub.updatedAt || sub.submittedAt),
            unread: false,
            isRedText: true,
            isDimmed: false,
          };
        }
        return {
          id: sub.id,
          type: 'quest',
          text: `${siswa} mengambil misi "${judul}" dan sedang mengerjakannya.`,
          highlight: 'Berjalan',
          time: formatTimeId(sub.submittedAt),
          unread: false,
          isRedText: false,
          isDimmed: false,
        };
      });

      return apiOk(notifications, 'Notifikasi UMKM dimuat.');
    }

    const submissions = await prisma.submission.findMany({
      where: { studentId: currentUserId },
      include: {
        quest: {
          include: {
            creator: { select: { username: true, avatarUrl: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 15,
    });

    const notifications = submissions.map((sub) => {
      const namaUMKM = sub.quest?.creator?.username || 'Mitra UMKM';
      const judul = sub.quest?.title || 'Misi';
      const xpReward = sub.quest?.rewardXp || 0;

      if (sub.status === 'APPROVED') {
        return {
          id: sub.id,
          type: 'success',
          text: `${namaUMKM} menyetujui hasil Anda pada misi "${judul}".`,
          highlight: `+${xpReward} XP`,
          time: formatTimeId(sub.updatedAt || sub.submittedAt),
          unread: true,
          isRedText: false,
          isDimmed: false,
        };
      }
      if (sub.status === 'REJECTED') {
        return {
          id: sub.id,
          type: 'warning',
          text: `${namaUMKM} meminta revisi untuk misi "${judul}": ${sub.umkmReview || 'Periksa catatan brief.'}`,
          highlight: 'Perlu revisi',
          time: formatTimeId(sub.updatedAt || sub.submittedAt),
          unread: true,
          isRedText: true,
          isDimmed: false,
        };
      }
      return {
        id: sub.id,
        type: 'quest',
        text: sub.fileUrl
          ? `Hasil misi "${judul}" sedang ditinjau oleh ${namaUMKM}.`
          : `Misi "${judul}" dari ${namaUMKM} sedang aktif Anda kerjakan.`,
        highlight: sub.fileUrl ? 'Menunggu review' : 'Aktif',
        time: formatTimeId(sub.submittedAt),
        unread: false,
        isRedText: false,
        isDimmed: false,
      };
    });

    return apiOk(notifications, 'Notifikasi siswa dimuat.');
  } catch (error) {
    if (isDbUnreachable(error)) {
      const { session } = await requireAuth(request);
      const store = getDemoStore();
      const uid = Number(session.id);
      const role = String(session.role || '').toUpperCase();
      const list = store.submissions
        .map(demoHydrateSubmission)
        .filter((s) => (role === 'UMKM' ? s.quest?.creatorId === uid : s.studentId === uid))
        .map((sub) => ({
          id: sub.id,
          type: sub.status === 'APPROVED' ? 'success' : sub.status === 'REJECTED' ? 'warning' : 'quest',
          text:
            role === 'UMKM'
              ? `${sub.student?.username || 'Siswa'} mengirim hasil pada misi "${sub.quest?.title || 'Misi'}".`
              : `Status misi "${sub.quest?.title || 'Misi'}": ${sub.status === 'APPROVED' ? 'disetujui' : sub.status === 'REJECTED' ? 'butuh revisi' : 'menunggu penilaian'}.`,
          highlight: sub.status === 'APPROVED' ? `+${sub.quest?.rewardXp || 0} XP` : sub.status === 'REJECTED' ? 'Perlu revisi' : 'Menunggu',
          time: formatTimeId(sub.updatedAt || sub.submittedAt),
          unread: sub.status !== 'APPROVED',
          isRedText: sub.status === 'REJECTED',
          isDimmed: sub.status === 'APPROVED',
        }));
      return apiOk(list, 'Notifikasi dimuat.');
    }
    console.error('Error fetching notifications:', error);
    return apiError('Gagal memuat notifikasi.', 500, 'NOTIFICATIONS_ERROR');
  }
}
