'use client';

// Kerangka area petugas: memeriksa sesi lewat /api/auth/me, menampilkan navigasi,
// dan mengarahkan ke halaman login bila belum masuk.

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api-client';
import { logout } from '@/lib/admin-api';
import { BTN_OUTLINE, Loading, Notice, SERIF } from '@/components/admin/ui';

const TABS = [
  ['/admin/dashboard', 'Dashboard'],
  ['/admin/hotspot', 'Hotspot'],
  ['/admin/kejadian', 'Kejadian'],
  ['/admin/peringatan', 'Peringatan'],
  ['/admin/riwayat', 'Riwayat'],
  ['/admin/statistik', 'Statistik'],
  ['/admin/peta', 'Peta'],
];

export default function AdminShell({ fontClass = '', children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState({ status: 'loading', user: null, error: null });
  const [jam, setJam] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchJson('/api/auth/me')
      .then((body) => {
        if (cancelled) return;
        if (body.authenticated) setSession({ status: 'ok', user: body.user, error: null });
        else router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
      })
      .catch((error) => {
        if (!cancelled) setSession({ status: 'error', user: null, error });
      });
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  useEffect(() => {
    const tick = () =>
      setJam(
        new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Makassar' })
          .format(new Date())
          .replace(':', '.')
      );
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, []);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace('/admin/login');
    }
  }

  return (
    <div className={`${fontClass} min-h-screen bg-[#0B1418] font-sans text-sm text-[#E6EEF0]`}>
      <header className="sticky top-0 z-30 border-b border-[#23363D] bg-[#0B1418]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 lg:h-16 lg:py-0">
          <Link href="/admin/dashboard" className={`${SERIF} flex items-center gap-2.5 text-2xl text-[#E6EEF0]`}>
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="#4FD1C5" strokeWidth="1.5" aria-hidden="true">
              <circle cx="14" cy="14" r="3" fill="#4FD1C5" stroke="none" />
              <circle cx="14" cy="14" r="8" strokeOpacity=".7" />
              <circle cx="14" cy="14" r="13" strokeOpacity=".35" />
            </svg>
            Karhutla Watch
          </Link>

          <nav aria-label="Navigasi petugas" className="order-3 flex w-full gap-1.5 overflow-x-auto lg:order-none lg:w-auto">
            {TABS.map(([href, label]) => {
              const on = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={on ? 'page' : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${
                    on
                      ? 'border border-[#23363D] bg-[#101D22] text-[#7EE2D6]'
                      : 'border border-transparent text-[#8FA5AB] hover:text-[#E6EEF0]'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8FA5AB]">
            <span className="hidden items-center gap-2 rounded-full border border-[#23363D] bg-[#101D22] px-3 py-1.5 text-[#7EE2D6] sm:inline-flex">
              <span className="inline-block h-2 w-2 rounded-full bg-[#4FD1C5]" />
              LIVE {jam || '--.--'} WITA
            </span>
            {session.status === 'ok' && (
              <>
                <span className="hidden normal-case font-sans text-xs text-[#8FA5AB] md:inline">{session.user.name}</span>
                <button className={`${BTN_OUTLINE} !h-9 !min-h-9 !px-3 text-xs`} onClick={handleLogout}>Keluar</button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-8 sm:py-7">
        {session.status === 'loading' && <Loading>Memeriksa sesi…</Loading>}
        {session.status === 'error' && <Notice kind="error">{session.error.message}</Notice>}
        {session.status === 'ok' && children}
      </main>

      <footer className="border-t border-[#23363D] px-4 py-5 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#8FA5AB]">
        KARHUTLA WATCH · Pusat Kendali Pemantauan & Pengendalian Karhutla Sulawesi Selatan
      </footer>
    </div>
  );
}
