'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api-client';
import { logout } from '@/lib/admin-api';
import { BTN_OUTLINE, Loading, Notice, SERIF } from '@/components/admin/ui';

const TABS = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/hotspot', label: 'Hotspot' },
  { href: '/admin/kejadian', label: 'Kejadian' },
  { href: '/admin/peringatan', label: 'Peringatan' },
  { href: '/admin/riwayat', label: 'Riwayat' },
  { href: '/admin/statistik', label: 'Statistik' },
];

function getFormattedWitaTime() {
  return `${new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(new Date())
    .replace(':', '.')} WITA`;
}

export default function AdminShell({ children }) {
  const pathname = usePathname() || '';
  const router = useRouter();

  const [authState, setAuthState] = useState({ checkedPath: null, user: null, error: '' });
  const [witaClock, setWitaClock] = useState('08.52 WITA');

  useEffect(() => {
    const initTimer = setTimeout(() => {
      setWitaClock(getFormattedWitaTime());
    }, 0);
    const interval = setInterval(() => {
      setWitaClock(getFormattedWitaTime());
    }, 30000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetchJson('/api/auth/me')
      .then((res) => {
        if (!active) return;
        const currentUser = res?.authenticated && res?.user ? res.user : null;
        if (currentUser && typeof currentUser === 'object') {
          setAuthState({ checkedPath: pathname, user: currentUser, error: '' });
        } else {
          setAuthState({ checkedPath: pathname, user: null, error: '' });
          router.replace(
            `/admin/login?next=${encodeURIComponent(pathname || '/admin/dashboard')}`
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          setAuthState({ checkedPath: pathname, user: null, error: '' });
          router.replace(
            `/admin/login?next=${encodeURIComponent(pathname || '/admin/dashboard')}`
          );
          return;
        }
        setAuthState({
          checkedPath: pathname,
          user: null,
          error: err?.message || 'Gagal memverifikasi sesi petugas.',
        });
      });

    return () => {
      active = false;
    };
  }, [pathname, router]);

  const checking = authState.checkedPath !== pathname;
  const user = authState.user;
  const authError = authState.error;

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // Tetap arahkan ke halaman login meskipun sesi sudah berakhir atau endpoint mengembalikan status gagal
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1418] text-[#E6EEF0]">
      <header className="sticky top-0 z-30 border-b border-[#23363D] bg-[#0B1418]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/admin/dashboard"
              className={`${SERIF} text-2xl leading-none text-[#E6EEF0]`}
            >
              Karhutla Watch
            </Link>

            <nav aria-label="Navigasi Panel Admin" className="flex flex-wrap items-center gap-1.5">
              {TABS.map((tab) => {
                const isActive =
                  pathname === tab.href || pathname.startsWith(`${tab.href}/`);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`rounded-[6px] px-3 py-1.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#16262D] text-[#7EE2D6] ring-1 ring-[#4FD1C5]/40'
                        : 'text-[#8FA5AB] hover:bg-[#101D22] hover:text-[#E6EEF0]'
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
              <span className="inline-flex items-center gap-1.5 text-[#7EE2D6]">
                <span className="h-2 w-2 rounded-full bg-[#4FD1C5]" />
                LIVE
              </span>
              <span>{witaClock}</span>
            </div>

            {user?.email && (
              <span className="hidden text-xs text-[#8FA5AB] xl:inline">
                {user.email}
              </span>
            )}

            <button type="button" onClick={handleLogout} className={BTN_OUTLINE}>
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {authError && (
          <div className="mb-4">
            <Notice kind="error">{authError}</Notice>
          </div>
        )}
        {checking && <Loading />}
        <div className={checking ? 'hidden' : 'block'}>{children}</div>
      </main>
    </div>
  );
}