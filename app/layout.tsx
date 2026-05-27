import type { Metadata } from 'next';
import { Geist, JetBrains_Mono } from 'next/font/google';
import { AppProvider } from '@/contexts/AppContext';
import '@/styles/tokens.css';
import '@/styles/shell.css';
import './globals.css';

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ROOT — Random Observations Of a Tech-nerd',
  description: 'Korte stukken over code, kleine ergernissen en dingen die opvallen tussendoor.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <body className={`${geist.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
