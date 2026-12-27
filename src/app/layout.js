import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from './components/ThemeProvider';

const displayFont = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  title: 'XPACT | Misi UMKM Nyata untuk Siswa SMK',
  description:
    'Platform kolaborasi yang menghubungkan siswa SMK dengan kebutuhan desain, website, dan konten UMKM lokal Indonesia.',
  icons: {
    icon: '/dragon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${displayFont.variable} ${bodyFont.variable} dark`}
      suppressHydrationWarning
    >
      <body className="bg-[#0E0D0C] text-[#F2F2F0] antialiased selection:bg-[#E8A317] selection:text-[#0E0D0C]">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
