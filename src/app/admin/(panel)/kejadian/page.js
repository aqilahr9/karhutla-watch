'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api-client';
import { createIncident, daysAgoWita } from '@/lib/admin-api';
import { SULSEL_BOUNDS } from '@/lib/map-utils';
import { SEVERITIES } from '@/lib/validators';
import { BTN, BTN_OUTLINE, CAP, Field, INPUT, Notice, Panel, SERIF } from '@/components/admin/ui';

const LocationPickerMap = dynamic(() => import('@/components/map/LocationPickerMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-[8px] border border-[#23363D] bg-[#0B1418] text-xs text-[#8FA5AB]">
      Memuat peta interaktif…
    </div>
  ),
});

const [[LAT_MIN, LON_MIN], [LAT_MAX, LON_MAX]] = SULSEL_BOUNDS;

const SEVERITY_TO_RISK = {
  Rendah: 'NORMAL',
  Sedang: 'WASPADA',
  Tinggi: 'AWAS',
};

function parseCoord(val, fallback) {
  const cleaned = String(val ?? '').replace(',', '.').trim();
  if (!cleaned) return fallback;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : fallback;
}

function KejadianFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const hotspotId = params.get('hotspot_id') || '';

  const [title, setTitle] = useState('');
  const [locationName, setLocationName] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState(() => params.get('lat') || '-5.1400');
  const [longitude, setLongitude] = useState(() => params.get('lng') || '119.4300');
  const [incidentDate, setIncidentDate] = useState(() => params.get('date') || daysAgoWita(0));
  const [severity, setSeverity] = useState('Sedang');
  const [regionId, setRegionId] = useState(() => params.get('region_id') || '');
  const [regions, setRegions] = useState([]);
  const [regionsError, setRegionsError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [createdId, setCreatedId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchJson('/api/public/regions')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setRegions(list.filter((r) => r.type !== 'provinsi'));
      })
      .catch((err) => {
        if (!active) return;
        setRegionsError(err?.message || 'Gagal memuat daftar wilayah.');
      });
    return () => {
      active = false;
    };
  }, []);

  const latNum = parseCoord(latitude, -5.14);
  const lngNum = parseCoord(longitude, 119.43);

  function handleMapPick(pickedLat, pickedLng) {
    setLatitude(pickedLat.toFixed(5));
    setLongitude(pickedLng.toFixed(5));
  }

  async function handleSave(mode) {
    setError('');
    setCreatedId(null);

    const parsedLat = parseCoord(latitude, NaN);
    const parsedLng = parseCoord(longitude, NaN);
    const today = daysAgoWita(0);

    if (!title.trim() || title.trim().length > 200) {
      setError('Judul kejadian wajib diisi (maksimal 200 karakter).');
      return;
    }
    if (!locationName.trim() || locationName.trim().length > 200) {
      setError('Nama lokasi wajib diisi (maksimal 200 karakter).');
      return;
    }
    if (!regionId) {
      setError('Wilayah kabupaten/kota wajib dipilih.');
      return;
    }
    if (!incidentDate || incidentDate > today) {
      setError('Tanggal kejadian wajib diisi dan tidak boleh melebihi hari ini.');
      return;
    }
    if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
      setError('Koordinat lintang dan bujur harus berupa angka yang valid.');
      return;
    }
    if (parsedLat < LAT_MIN || parsedLat > LAT_MAX || parsedLng < LON_MIN || parsedLng > LON_MAX) {
      setError(
        `Koordinat harus berada dalam cakupan Sulawesi Selatan (lintang ${LAT_MIN} s.d. ${LAT_MAX}, bujur ${LON_MIN} s.d. ${LON_MAX}).`
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        location_name: locationName.trim(),
        region_id: Number(regionId),
        incident_date: incidentDate,
        severity,
        latitude: parsedLat,
        longitude: parsedLng,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(hotspotId ? { source_hotspot_id: Number(hotspotId) } : {}),
      };

      const created = await createIncident(payload);
      const newId = created?.data?.id;

      if (mode === 'verify' && newId) {
        router.push(`/admin/kejadian/${newId}/publikasi`);
        return;
      }

      if (newId) {
        setCreatedId(newId);
      }
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan data kejadian.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
            <span>MANAJEMEN KEJADIAN</span>
            <span>/</span>
            <span className="text-[#E6EEF0]">CATAT BARU</span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <h1 className={`${SERIF} text-4xl leading-none text-[#E6EEF0]`}>
              Catat kejadian karhutla
            </h1>
            <span className="rounded-[4px] border border-[#23363D] bg-[#16262D] px-2.5 py-0.5 font-mono text-xs text-[#8FA5AB]">
              Dilaporkan
            </span>
          </div>
        </div>

        <Link href="/admin/riwayat" className={BTN_OUTLINE}>
          Lihat daftar kejadian
        </Link>
      </div>

      {hotspotId && (
        <Notice kind="info">
          Kejadian ini ditautkan dari Hotspot #{hotspotId}. Wilayah harus sama dengan wilayah hotspot sumber.
        </Notice>
      )}
      {regionsError && <Notice kind="error">{regionsError}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {createdId && (
        <Notice kind="success">
          Kejadian #{createdId} berhasil disimpan dengan status Dilaporkan.{' '}
          <Link href={`/admin/kejadian/${createdId}`} className="font-semibold underline">
            Buka detail &amp; verifikasi →
          </Link>
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="JUDUL KEJADIAN">
              <input
                type="text"
                className={INPUT}
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kebakaran lahan semak Parangloe"
              />
            </Field>

            <Field label="NAMA LOKASI">
              <input
                type="text"
                className={INPUT}
                maxLength={200}
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Desa / kecamatan"
              />
            </Field>

            <Field label="LINTANG">
              <input
                type="text"
                className={INPUT}
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="-5.1400"
              />
            </Field>

            <Field label="BUJUR">
              <input
                type="text"
                className={INPUT}
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="119.4300"
              />
            </Field>

            <Field label="WILAYAH (KAB/KOTA)">
              <select
                className={INPUT}
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
              >
                <option value="">Pilih wilayah</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="TANGGAL KEJADIAN">
              <input
                type="date"
                className={INPUT}
                max={daysAgoWita(0)}
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="DESKRIPSI INTERNAL" hint="Catatan internal petugas (tidak tampil pada halaman publik).">
              <textarea
                rows={3}
                maxLength={10000}
                className={INPUT}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan kondisi lapangan, titik terdampak, atau observasi awal…"
              />
            </Field>
          </div>

          <div className="mt-5">
            <div className={CAP}>TINGKAT KEPARAHAN</div>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {SEVERITIES.map((lvl) => {
                const active = severity === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverity(lvl)}
                    className={`rounded-[6px] border px-3 py-2 font-mono text-xs font-semibold tracking-wider uppercase transition cursor-pointer ${
                      active
                        ? 'border-[#4FD1C5] bg-[#4FD1C5]/15 text-[#7EE2D6]'
                        : 'border-[#23363D] bg-[#0B1418] text-[#8FA5AB] hover:border-[#36515B]'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#23363D] pt-4">
            <Link href="/admin/dashboard" className={BTN_OUTLINE}>
              Batal
            </Link>
            <button
              type="button"
              className={BTN_OUTLINE}
              disabled={saving}
              onClick={() => handleSave('draft')}
            >
              {saving ? 'Menyimpan…' : 'Simpan laporan'}
            </button>
            <button
              type="button"
              className={BTN}
              disabled={saving}
              onClick={() => handleSave('verify')}
            >
              {saving ? 'Menyimpan…' : 'Simpan & lanjut verifikasi'}
            </button>
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between gap-2">
            <div className={CAP}>PILIH TITIK DI PETA</div>
            <span className="font-mono text-xs text-[#7EE2D6]">
              {latitude || '-5.1400'} · {longitude || '119.4300'}
            </span>
          </div>

          <div className="mt-3">
            <LocationPickerMap
              latitude={latNum}
              longitude={lngNum}
              riskLevel={SEVERITY_TO_RISK[severity] || 'WASPADA'}
              height="18rem"
              onPick={handleMapPick}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#23363D] pt-3">
            <p className="font-mono text-[11px] tracking-wider text-[#8FA5AB] uppercase">
              KLIK PETA UNTUK MENGISI KOORDINAT OTOMATIS
            </p>
            <span className="rounded bg-[#0B1418] px-2 py-0.5 font-mono text-[11px] text-[#8FA5AB]">
              {severity}
            </span>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export default function KejadianFormPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#8FA5AB]">Memuat form kejadian…</p>}>
      <KejadianFormInner />
    </Suspense>
  );
}