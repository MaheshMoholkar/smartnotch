import './globals.css';

const title = 'SmartNotch: your words, a glance away';
const description = 'A teleprompter, question cards and notes that live under your MacBook’s notch. Free for Mac. No subscription, no account.';

export const metadata = {
  metadataBase: new URL('https://smartnotch.vercel.app'),
  title,
  description,
  icons: { icon: '/assets/icon.png', apple: '/assets/icon.png' },
  openGraph: { title, description, type: 'website', images: [{ url: '/assets/film-poster.jpg', width: 1280, height: 720, alt: 'SmartNotch' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/assets/film-poster.jpg'] },
};

export const viewport = { colorScheme: 'dark', themeColor: '#08090a' };

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
