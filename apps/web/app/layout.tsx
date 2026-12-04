import type { Metadata } from 'next';
import { ColorSchemeScript } from '@mantine/core';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: 'ANGLICAN CHURCH OF RWANDA REMERA PARISH | Christian Registry & Portal',
  description:
    'Official Christian registration, homecell fellowship, parish communications, and membership management portal for Anglican Church of Rwanda — Remera Parish (EAR Remera).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
      </head>
      <body className="bg-slate-50 text-slate-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

