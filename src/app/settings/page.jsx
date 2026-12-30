export const dynamic = 'force-dynamic';

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe } from '@/lib/dataService';
import NavbarUMKM from '../components/NavbarUMKM/NavbarUMKM';
import AuthNav from '../components/Navbar/AuthNav';
import PublicProfileForm from './PublicProfileForm';
import SecurityForm from './SecurityForm';

export const metadata = {
  title: 'Pengaturan Akun | XPACT',
};

export default async function SettingsPage() {
  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const user = await getUserSafe(session.id);
  if (!user) {
    redirect('/login');
  }

  const avatarSrc =
    user.avatarUrl ||
    `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(user.username || 'XPACT')}&backgroundColor=transparent`;

  return (
    <main className="min-h-screen bg-[#040414] text-white pb-20 font-poppins">
      {user.role === 'UMKM' ? (
        <NavbarUMKM userName={user.username} userAvatar={user.avatarUrl} />
      ) : (
        <AuthNav userName={user.username} userAvatar={user.avatarUrl} />
      )}

      <div className="max-w-5xl mx-auto px-6 mt-8">
        <div className="flex items-center gap-6 mb-12 border-b border-[#1e293b] pb-8">
          <img
            src={avatarSrc}
            alt="Profile"
            className="w-24 h-24 rounded-full object-cover border-4 border-[#1e293b] shadow-xl bg-[#0F172A]"
          />
          <div>
            <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-wider">
              {user.username}
            </h1>
            <p className="text-gray-400 text-sm tracking-widest mt-2 uppercase">
              YOUR PERSONAL ACCOUNT • <span className="text-[#f59e0b] font-bold">{user.role}</span>
            </p>
          </div>
        </div>

        <PublicProfileForm userRole={user.role} />
        <SecurityForm userRole={user.role} />
      </div>
    </main>
  );
}
