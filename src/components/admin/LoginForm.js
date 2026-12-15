'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { BTN, CAP, Field, INPUT, Notice, SERIF } from '@/components/admin/ui';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await res.json().catch(() => ({}))
        : { message: await res.text().catch(() => '') };

      if (!res.ok) {
        const msg =
          payload?.error ||
          payload?.message ||
          `Gagal masuk (HTTP ${res.status}).`;
        setError(msg);
        setBusy(false);
        return;
      }

      const safeNext = nextUrl.startsWith('/admin') ? nextUrl : '/admin/dashboard';
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      setError(err?.message || 'Terjadi kesalahan jaringan saat menghubungi server.');
      setBusy(false);
    }
  }

  return (
    <section className="w-full max-w-md rounded-[12px] border border-[#23363D] bg-[#101D22] p-6 sm:p-8">
      <div className={CAP}>Autentikasi Petugas</div>
      <h1 className={`${SERIF} mt-1 text-4xl leading-tight text-[#E6EEF0]`}>
        Masuk Panel Kendali
      </h1>
      <p className="mt-1.5 text-sm text-[#8FA5AB]">
        Gunakan akun petugas terdaftar untuk mengelola titik panas, kejadian, dan peringatan.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        <Field label="Email Petugas">
          <input
            type="email"
            autoComplete="email"
            className={INPUT}
            placeholder="petugas@karhutlawatch.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
          />
        </Field>

        <Field label="Kata Sandi">
          <input
            type="password"
            autoComplete="current-password"
            className={INPUT}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
          />
        </Field>

        {error && <Notice kind="error">{error}</Notice>}

        <button type="submit" className={`${BTN} mt-1 w-full`} disabled={busy}>
          {busy ? 'Memverifikasi…' : 'Masuk ke Panel'}
        </button>
      </form>
    </section>
  );
}