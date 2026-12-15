import './globals.css';

export const metadata = {
  title: 'KARHUTLA WATCH – Sistem Monitoring & Peringatan Dini Karhutla Sulsel',
  description:
    'Platform pemantauan titik panas, manajemen kejadian, dan peringatan dini kebakaran hutan dan lahan wilayah Sulawesi Selatan.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Instrument+Serif&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#0B1418] text-[#E6EEF0] font-sans">
        {children}
      </body>
    </html>
  );
}
