'use client';

// Peta monitoring INTERNAL (area petugas): hotspot + semua kejadian.
// Data diambil dari endpoint administratif; server tetap memeriksa sesi (BR-14).

import { useEffect, useState } from 'react';
import Link from 'next/link';
import KarhutlaMap from '@/components/map/MapLoader';
import MapLegend from '@/components/map/MapLegend';
import { fetchAllPages, fetchJson } from '@/lib/api-client';
import { useFetch } from '@/lib/use-fetch';
import { formatDateTime } from '@/lib/map-utils';
import { CAP, Field, INPUT, Notice, PageHead, Panel } from '@/components/admin/ui';

export default function AdminMapPage() {
  const [filters, setFilters] = useState({ region_id: '', layer: 'all', start_date: '', end_date: '' });
  const [state, setState] = useState({ key: null, incidents: [], hotspots: [], error: null });

  const regions = useFetch('/api/public/regions');
  const kabKota = (regions.data?.data ?? []).filter((r) => r.type !== 'provinsi');

  const key = JSON.stringify(filters);

  useEffect(() => {
    let cancelled = false;
    const f = JSON.parse(key);

    const qs = new URLSearchParams();
    if (f.region_id) qs.set('region_id', f.region_id);
    if (f.start_date) qs.set('start_date', f.start_date);
    if (f.end_date) qs.set('end_date', f.end_date);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';

    (async () => {
      try {
        const me = await fetchJson('/api/auth/me');
        if (!me.authenticated) {
          const err = new Error('Anda belum login sebagai petugas.');
          err.status = 401;
          throw err;
        }
        const [incidents, hotspots] = await Promise.all([
          f.layer === 'hotspot' ? [] : fetchAllPages(`/api/incidents${suffix}`),
          f.layer === 'incident' ? [] : fetchAllPages(`/api/hotspots${suffix}`),
        ]);
        if (!cancelled) setState({ key, incidents, hotspots, error: null });
      } catch (error) {
        if (!cancelled) setState({ key, incidents: [], hotspots: [], error });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [key]);

  const loading = state.key !== key;
  const unauthorized = state.error?.status === 401;

  function update(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div className="min-h-screen bg-[#0B1418] text-[#E6EEF0]">
      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-8 sm:py-7">
        <PageHead kicker="Akses internal petugas" title="Peta Monitoring Internal">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[#4FD1C5] bg-[#17302F] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#7EE2D6]">
              Khusus petugas
            </span>
            <Link href="/admin/dashboard" className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8FA5AB] hover:text-[#7EE2D6]">
              ← Dashboard
            </Link>
          </div>
        </PageHead>

        <Panel>
          <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filter peta" onSubmit={(e) => e.preventDefault()}>
            <Field label="Wilayah">
              <select className={INPUT} value={filters.region_id} onChange={(e) => update('region_id', e.target.value)}>
                <option value="">Semua wilayah</option>
                {kabKota.map((r) => (<option key={r.id} value={r.id}>{r.name}</option>))}
              </select>
            </Field>
            <Field label="Jenis data">
              <select className={INPUT} value={filters.layer} onChange={(e) => update('layer', e.target.value)}>
                <option value="all">Hotspot dan kejadian</option>
                <option value="hotspot">Hanya hotspot</option>
                <option value="incident">Hanya kejadian</option>
              </select>
            </Field>
            <Field label="Dari tanggal">
              <input type="date" className={INPUT} value={filters.start_date} onChange={(e) => update('start_date', e.target.value)} />
            </Field>
            <Field label="Sampai tanggal">
              <input type="date" className={INPUT} value={filters.end_date} onChange={(e) => update('end_date', e.target.value)} />
            </Field>
          </form>
        </Panel>

        {unauthorized && (
          <Notice kind="error">
            Sesi tidak valid. Silakan{' '}
            <Link href="/admin/login" className="font-semibold text-[#7EE2D6] underline">login sebagai petugas</Link>.
          </Notice>
        )}
        {state.error && !unauthorized && !loading && (
          <Notice kind="error">{state.error.message}</Notice>
        )}
        {loading && <p className="text-sm text-[#8FA5AB]" role="status">Memuat data peta…</p>}

        {state.key !== null && !state.error && (
          <Panel title="Sebaran hotspot & kejadian">
            <div className="overflow-hidden rounded-[8px] border border-[#23363D]">
              <KarhutlaMap mode="admin" incidents={state.incidents} hotspots={state.hotspots} height="32rem" />
            </div>
            <div className="mt-3">
              <MapLegend showHotspot />
            </div>
            <p className={`${CAP} mt-3 normal-case tracking-normal text-xs`}>
              {state.hotspots.length} hotspot dan {state.incidents.length} kejadian ditampilkan
              {' '}(maks. 500 per jenis). Hotspot adalah indikasi panas, bukan bukti pasti kebakaran.
              Data diperbarui {formatDateTime(new Date())}.
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}
