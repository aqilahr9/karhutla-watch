import Link from 'next/link';
import { SERIF } from '@/components/admin/ui';

export const metadata = {
  title: 'KARHUTLA WATCH – Pemantauan Kebakaran Hutan & Lahan Sulsel',
  description:
    'Portal informasi kejadian dan peringatan dini kebakaran hutan dan lahan wilayah Sulawesi Selatan.',
};

export default function PublikLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B1418] text-[#E6EEF0]">
      <div className="border-b border-[#23363D] bg-[#101D22] px-4 py-2 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#8FA5AB]">
        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#4FD1C5] align-middle" />
        Pemantauan Aktif · Wilayah Sulawesi Selatan · Data Terverifikasi Posko
      </div>

      <header className="sticky top-0 z-30 border-b border-[#23363D] bg-[#0B1418]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/publik"
            className={`${SERIF} flex items-center gap-2.5 text-2xl text-[#E6EEF0]`}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              stroke="#4FD1C5"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="3" fill="#4FD1C5" stroke="none" />
              <circle cx="14" cy="14" r="8" strokeOpacity=".7" />
              <circle cx="14" cy="14" r="13" strokeOpacity=".35" />
            </svg>
            Karhutla Watch
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center gap-2 text-sm">
            <Link
              href="/publik"
              className="rounded-full border border-transparent px-3.5 py-1.5 text-[#8FA5AB] transition-colors hover:border-[#23363D] hover:bg-[#101D22] hover:text-[#E6EEF0]"
            >
              Beranda
            </Link>
            <Link
              href="/publik/kejadian"
              className="rounded-full border border-transparent px-3.5 py-1.5 text-[#8FA5AB] transition-colors hover:border-[#23363D] hover:bg-[#101D22] hover:text-[#E6EEF0]"
            >
              Daftar Kejadian
            </Link>
            <Link
              href="/admin/login"
              className="rounded-full border border-[#23363D] bg-[#101D22] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#7EE2D6] transition-colors hover:border-[#4FD1C5]"
            >
              Portal Petugas
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-[#23363D] bg-[#0B1418] px-4 py-5 text-center text-xs text-[#8FA5AB]">
        © 2026 KARHUTLA WATCH · Pusat Pemantauan dan Informasi Kebakaran Hutan &amp; Lahan Sulawesi Selatan.
      </footer>
    </div>
  );
}
