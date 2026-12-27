import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import { getSessionUser } from '@/lib/auth';
import { sessionToNavUser, getOpenQuestsSafe } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [session, openQuests] = await Promise.all([
    getSessionUser(),
    getOpenQuestsSafe(5),
  ]);
  const user = sessionToNavUser(session);

  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0]">
      <Navbar user={user} />
      <LandingPage initialQuests={openQuests} />
    </div>
  );
}
