'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useFetch } from '@/lib/use-fetch';
import { BTN, BTN_OUTLINE, CAP, Field, INPUT, Panel, SERIF } from '@/components/admin/ui';
import IncidentCard from './IncidentCard';
import { EmptyBox, ErrorBox, LoadingBox } from './Common';

const PAGE_SIZE = 10;
const FILTER_KEYS = ['region_id', 'status', 'severity', 'start_date', 'end_date'];

export default function IncidentListPage() {
  const router = useRouter();
  const params = useSearchParams();

  const offset = Math.max(0, Number.parseInt(params.get('offset') ?? '0', 10) || 0);

  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  query.set('limit', String(PAGE_SIZE));
  query.set('offset', String(offset));

  const regions = useFetch('/api/public/regions');
  const incidents = useFetch(`/api/public/incidents?${query.toString()}`);

  function applyFilters(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    for (const key of FILTER_KEYS) {
      const value = form.get(key);
      if (value) next.set(key, String(value));
    }
    router.push(`/publik/kejadian?${next.toString()}`);
  }

  function goTo(newOffset) {
    const next = new URLSearchParams(params.toString());
    if (newOffset > 0) next.set('offset', String(newOffset));
    else next.delete('offset');
    router.push(`/publik/kejadian?${next.toString()}`);
  }

  const total = incidents.data?.total ?? 0;
  const kabKota = (regions.data?.data ?? []).filter((r) => r.type !== 'provinsi');

  return (
    <div className="space-y-6">
      <div>
        <div className={CAP}>Arsip publik</div>
        <h1 className={`${SERIF} text-4xl leading-tight sm:text-5xl text-[#E6EEF0]`}>
          Daftar Kejadian Terpublikasi
        </h1>
      </div>

      {/* key = query string agar form ikut ter-reset saat URL berubah */}
      <Panel>
        <form
          key={query.toString()}
          onSubmit={applyFilters}
          className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5"
          aria-label="Filter kejadian"
        >
          <Field label="Wilayah">
            <select name="region_id" defaultValue={params.get('region_id') ?? ''} className={INPUT}>
              <option value="">Semua</option>
              {kabKota.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" defaultValue={params.get('status') ?? ''} className={INPUT}>
              <option value="">Semua</option>
              <option>Diverifikasi</option>
              <option>Dalam Penanganan</option>
              <option>Selesai</option>
            </select>
          </Field>
          <Field label="Tingkat keparahan">
            <select name="severity" defaultValue={params.get('severity') ?? ''} className={INPUT}>
              <option value="">Semua</option>
              <option>Rendah</option>
              <option>Sedang</option>
              <option>Tinggi</option>
            </select>
          </Field>
          <Field label="Dari tanggal">
            <input type="date" name="start_date" defaultValue={params.get('start_date') ?? ''} className={INPUT} />
          </Field>
          <Field label="Sampai tanggal">
            <input type="date" name="end_date" defaultValue={params.get('end_date') ?? ''} className={INPUT} />
          </Field>
          <div className="flex flex-wrap gap-2.5 sm:col-span-2 lg:col-span-5">
            <button type="submit" className={BTN}>
              Terapkan
            </button>
            <button
              type="button"
              onClick={() => router.push('/publik/kejadian')}
              className={BTN_OUTLINE}
            >
              Reset
            </button>
          </div>
        </form>
      </Panel>

      {incidents.loading && <LoadingBox />}
      {incidents.error && <ErrorBox error={incidents.error} />}

      {incidents.data && (
        <>
          <p className={CAP} aria-live="polite">{total} kejadian ditemukan.</p>
          {incidents.data.data.length === 0 ? (
            <EmptyBox>Tidak ada kejadian terpublikasi yang sesuai filter.</EmptyBox>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {incidents.data.data.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))}
            </ul>
          )}

          <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Halaman">
            <button
              type="button"
              disabled={offset === 0}
              onClick={() => goTo(Math.max(0, offset - PAGE_SIZE))}
              className={BTN_OUTLINE}
            >
              ← Sebelumnya
            </button>
            <span className={CAP}>
              Halaman {Math.floor(offset / PAGE_SIZE) + 1} dari {Math.max(1, Math.ceil(total / PAGE_SIZE))}
            </span>
            <button
              type="button"
              disabled={offset + PAGE_SIZE >= total}
              onClick={() => goTo(offset + PAGE_SIZE)}
              className={BTN_OUTLINE}
            >
              Berikutnya →
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
