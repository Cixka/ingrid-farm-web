import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'INGRIDGREEN LIMITED - Fresh Farm Products & Chinese Food Kenya',
  description: 'Shop 500+ fresh farm products, vegetables, fruits, grains, authentic Chinese sauces, noodles and spices. Delivered across Kenya. Pay with M-Pesa.',
  icons: {
    icon: '/ingrid-logo.png',
    apple: '/ingrid-logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </div>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
