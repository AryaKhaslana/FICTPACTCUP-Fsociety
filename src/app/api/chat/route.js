import Pusher from 'pusher';
import { apiOk, apiError, requireAuth } from '@/lib/api';

let pusherInstance = null;

if (
  process.env.PUSHER_APP_ID &&
  process.env.NEXT_PUBLIC_PUSHER_KEY &&
  process.env.PUSHER_SECRET &&
  process.env.NEXT_PUBLIC_PUSHER_CLUSTER
) {
  try {
    pusherInstance = new Pusher({
      appId: process.env.PUSHER_APP_ID,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY,
      secret: process.env.PUSHER_SECRET,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
      useTLS: true,
    });
  } catch (e) {
    console.warn('Pusher initialization warning:', e);
  }
}

export async function POST(req) {
  try {
    const { session, error } = await requireAuth(req);
    if (error) return error;

    const body = await req.json().catch(() => null);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';

    if (!text) {
      return apiError('Pesan tidak boleh kosong.', 400, 'EMPTY_MESSAGE');
    }
    if (text.length > 500) {
      return apiError('Pesan maksimal 500 karakter.', 422, 'MESSAGE_TOO_LONG');
    }

    const messagePayload = {
      id: Date.now(),
      text,
      sender: session.username || 'Pengguna',
      senderId: Number(session.id),
      senderRole: session.role,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    let realtimeDelivered = false;
    if (pusherInstance) {
      try {
        await pusherInstance.trigger('chat-room', 'new-message', messagePayload);
        realtimeDelivered = true;
      } catch (pusherErr) {
        console.warn('Pusher trigger skipped:', pusherErr?.message || 'unreachable');
      }
    }

    return apiOk({ ...messagePayload, realtimeDelivered }, 'Pesan terkirim.', 201);
  } catch (error) {
    console.error('Error sending chat message:', error);
    return apiError('Gagal mengirim pesan.', 500, 'CHAT_SEND_ERROR');
  }
}
