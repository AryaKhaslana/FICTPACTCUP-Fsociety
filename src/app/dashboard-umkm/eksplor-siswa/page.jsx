export const dynamic = 'force-dynamic';

import EksplorSiswaPage from './EksplorSiswa';
import NavbarUMKM from '../../components/NavbarUMKM/NavbarUMKM';
import { getSessionUser } from '@/lib/auth';
import { getLeaderboardSafe, sessionToNavUser } from '@/lib/dataService';

export const metadata = {
  title: 'Eksplor Pahlawan | XPACT',
};

export default async function EksplorPage() {
  const [session, students] = await Promise.all([
    getSessionUser(),
    getLeaderboardSafe('all'),
  ]);

  const navUser = sessionToNavUser(session);

  return (
    <div className="min-h-screen bg-[#05050A]">
      <NavbarUMKM
        userName={navUser?.username || 'Mitra UMKM'}
        userAvatar={navUser?.avatarUrl || null}
      />
      <div className="pt-12">
        <EksplorSiswaPage students={students} />
      </div>
    </div>
  );
}
