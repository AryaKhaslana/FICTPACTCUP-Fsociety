import { apiOk, apiError } from '@/lib/api';
import { getLeaderboardSafe } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = (searchParams.get('period') || 'all').toLowerCase();
    const validPeriod = ['all', 'month', 'week'].includes(period) ? period : 'all';
    const leaderboard = await getLeaderboardSafe(validPeriod);
    const response = apiOk(leaderboard, 'Data peringkat dimuat.');
    response.headers.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return response;
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return apiError('Gagal memuat data peringkat.', 500, 'LEADERBOARD_ERROR');
  }
}
