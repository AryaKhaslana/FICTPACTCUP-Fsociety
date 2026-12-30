import GuestNav from './GuestNav';
import AuthNav from './AuthNav';
import NavbarUMKM from '../NavbarUMKM/NavbarUMKM';

export default function Navbar({ user = null, isAuthenticated = false }) {
  if (user) {
    if (user.role === 'UMKM') {
      return <NavbarUMKM userName={user.username} userAvatar={user.avatarUrl} />;
    }
    return <AuthNav userName={user.username} userAvatar={user.avatarUrl} />;
  }
  return isAuthenticated ? <AuthNav /> : <GuestNav />;
}
