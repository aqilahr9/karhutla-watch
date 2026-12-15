'use client';

import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useFetch } from '@/lib/use-fetch';
import { createIncident, daysAgoWita } from '@/lib/admin-api';
import { SULSEL_BOUNDS } from '@/lib/map-utils';
import { SEVERITIES } from '@/lib/validators';
import { BTN, BTN_OUTLINE, CAP, Field, INPUT, Notice, Panel, SeverityMeter } from '@/components/admin/ui';

const LocationPicker = dynamic(() => import('./LocationPicker'), {
  ssr: false,
  loading: () => <div className="flex h-72 items-center justify-center rounded-lg border border-[#23363D] text-sm text-[#8FA5AB]" role="status">Memuat peta…</div>,
});

const [[LAT_MIN, LON_MIN], [LAT_MAX, LON_MAX]] = SULSEL_BOUNDS;

export default function IncidentForm() {
  const router = useRouter();
  const params = useSearchParams();
  const hotspotId = params.get('hotspot_id') || '';
  const [f, setF] = useState(() => ({
    title: '', location_name: '', region_id: params.get('region_id') || '', incident_date: params.get('date') || daysAgoWita(0),
    severity: 'Sedang', latitude: params.get('lat') || '', longitude: params.get('lng') || '', description: '', is_simulation: false,
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const regions = useFetch('/api/public/regions');
  const kabKota = (regions.data?.data ?? []).filter((r) => r.type !== 'provinsi');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const lat = f.latitude === '' ? NaN : Number(f.latitude);
  const lng = f.longitude === '' ? NaN : Number(f.longitude);

  function validate() {
    if (!f.title.trim() || f.title.length > 200) return 'Judul wajib diisi (maksimal 200 karakter).';
    if (!f.location_name.trim() || f.location_name.length > 200) return 'Nama lokasi wajib diisi (maksimal 200 karakter).';
    if (!f.region_id) return 'Pilih wilayah kabupaten/kota.';
    if (!f.incident_date || f.incident_date > daysAgoWita(0)) return 'Tanggal kejadian wajib diisi dan tidak boleh di masa depan.';
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return 'Isi koordinat atau klik titik pada peta.';
    if (lat < LAT_MIN || lat > LAT_MAX || lng < LON_MIN || lng > LON_MAX) return `Koordinat harus di dalam Sulawesi Selatan (lintang ${LAT_MIN} s.d. ${LAT_MAX}, bujur ${LON_MIN} s.d. ${LON_MAX}).`;
    return '';
  }

  async function submit(e) {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setError('');
    setBusy(true);
    try {
      const body = await createIncident({
        title: f.title.trim(),
        location_name: f.location_name.trim(),
        region_id: Number(f.region_id),
        incident_date: f.incident_date,
        severity: f.severity,
        latitude: lat,
        longitude: lng,
        is_simulation: f.is_simulation,
        ...(f.description.trim() && { description: f.description.trim() }),
        ...(hotspotId && { source_hotspot_id: Number(hotspotId) }),
      });
      router.push(`/admin/kejadian/${body.data.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-3" noValidate>
      <Panel className="flex flex-col gap-4 lg:col-span-2">
        {hotspotId && <Notice kind="info">Kejadian ini dibuat dari hotspot #{hotspotId}. Wilayah harus sama dengan wilayah hotspot, dan satu hotspot hanya dapat dipakai satu kejadian.</Notice>}
        <Field label="Judul kejadian"><input className={INPUT} value={f.title} maxLength={200} onChange={(e) => set('title', e.target.value)} placeholder="Contoh: Kebakaran lahan di Desa Mattirobulu" /></Field>
        <div className="flex flex-wrap gap-3">
          <Field label="Nama lokasi"><input className={INPUT} value={f.location_name} maxLength={200} onChange={(e) => set('location_name', e.target.value)} placeholder="Desa / kecamatan" /></Field>
          <Field label="Wilayah (kab/kota)">
            <select className={INPUT} value={f.region_id} onChange={(e) => set('region_id', e.target.value)}>
              <option value="">Pilih wilayah</option>
              {kabKota.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-3">
          <Field label="Tanggal kejadian"><input className={INPUT} type="date" max={daysAgoWita(0)} value={f.incident_date} onChange={(e) => set('incident_date', e.target.value)} /></Field>
          <Field label="Lintang"><input className={INPUT} type="number" step="any" value={f.latitude} onChange={(e) => set('latitude', e.target.value)} placeholder="-4.98" /></Field>
          <Field label="Bujur"><input className={INPUT} type="number" step="any" value={f.longitude} onChange={(e) => set('longitude', e.target.value)} placeholder="119.57" /></Field>
        </div>
        <fieldset>
          <legend className={`${CAP} mb-1.5`}>Tingkat keparahan</legend>
          <div className="grid grid-cols-3 gap-2">
            {SEVERITIES.map((s) => (
              <button key={s} type="button" aria-pressed={f.severity === s} onClick={() => set('severity', s)}
                className={`flex min-h-12 items-center justify-center rounded-lg border ${f.severity === s ? 'border-[#4FD1C5] bg-[#17302F]' : 'border-[#2B4249] bg-[#0B1418]'}`}>
                <SeverityMeter severity={s} />
              </button>
            ))}
          </div>
        </fieldset>
        <Field label="Deskripsi internal" hint="Hanya terlihat petugas. Ringkasan untuk publik diisi saat publikasi.">
          <textarea className={`${INPUT} min-h-24 py-2`} value={f.description} maxLength={10000} onChange={(e) => set('description', e.target.value)} />
        </Field>

        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className={BTN_OUTLINE} onClick={() => router.back()}>Batal</button>
          <button type="submit" className={BTN} disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan kejadian'}</button>
        </div>
        <p className="text-xs text-[#8FA5AB]">Status awal selalu <b>Dilaporkan</b>. Verifikasi dan publikasi dilakukan di halaman detail kejadian.</p>
      </Panel>

      <Panel title="Pilih titik di peta">
        <LocationPicker lat={lat} lng={lng} onPick={(a, b) => setF((p) => ({ ...p, latitude: a.toFixed(5), longitude: b.toFixed(5) }))} />
        <p className="mt-2 text-xs text-[#8FA5AB]">Klik peta untuk mengisi koordinat otomatis.</p>
      </Panel>
    </form>
  );
}
