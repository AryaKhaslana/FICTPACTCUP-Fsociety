import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe, getOpenQuestsSafe } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const session = await getSessionUser();
  const [user, openQuests] = await Promise.all([
    session?.id ? getUserSafe(session.id) : Promise.resolve(null),
    getOpenQuestsSafe(5),
  ]);

  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0]">
      <Navbar user={user} />
      <LandingPage initialQuests={openQuests} />
    </div>
  );
}
