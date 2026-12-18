import type { Metadata, Viewport } from 'next';
import { Prata, Geologica, Marck_Script } from 'next/font/google';
import { asset } from '@/lib/asset';
import './globals.css';

const prata = Prata({ weight: '400', subsets: ['cyrillic', 'latin'], variable: '--font-prata', display: 'swap' });
const geologica = Geologica({ subsets: ['cyrillic', 'latin'], variable: '--font-geologica', display: 'swap' });
const marck = Marck_Script({ weight: '400', subsets: ['cyrillic', 'latin'], variable: '--font-marck', display: 'swap' });

const SITE = process.env.GITHUB_PAGES === 'true' ? 'https://purich755.github.io' : 'http://localhost:8741';
const title = 'Красолоджи · маникюр и педикюр в Уфе с 2013 года';
const description = 'Две студии на Гагарина и Софьи Перовской. Маникюр, педикюр, наращивание, работа в 4 руки, детская зона. Ежедневно с 10 до 21, онлайн-запись.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  openGraph: {
    title, description, type: 'website', locale: 'ru_RU', siteName: 'Красолоджи',
    images: [{ url: asset('/og.jpg'), width: 1200, height: 630, alt: 'Малиновая стена с неоновой надписью «Красолоджи»' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [asset('/og.jpg')] },
  icons: { icon: [{ url: asset('/favicon.svg'), type: 'image/svg+xml' }, { url: asset('/favicon.png'), sizes: '64x64' }], apple: asset('/apple-touch-icon.png') },
};

export const viewport: Viewport = { themeColor: '#b3134f', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className={`${prata.variable} ${geologica.variable} ${marck.variable}`}>
        <style>{`body{--tile:url(${asset('/rosette-tile.svg')})}`}</style>
        {children}
      </body>
    </html>
  );
}
