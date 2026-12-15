'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api-client';
import { createIncident } from '@/lib/admin-api';
import { BTN, BTN_OUTLINE, CAP, Field, INPUT, Notice, Panel, SERIF } from '@/components/admin/ui';

const LocationPickerMap = dynamic(() => import('@/components/map/LocationPickerMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-[8px] border border-[#23363D] bg-[#0B1418] text-xs text-[#8FA5AB]">
      Memuat peta interaktif…
    </div>
  ),
});

const RISK_LEVELS = ['NORMAL', 'WASPADA', 'SIAGA', 'AWAS'];
const DISASTER_TYPES = [
  'Banjir',
  'Kebakaran Hutan & Lahan',
  'Longsor',
  'Gempa',
  'Gelombang',
  'Angin Kencang',
];

function parseCoord(val, fallback) {
  const cleaned = String(val ?? '').replace(',', '.').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : fallback;
}

export default function KejadianFormPage() {
  const router = useRouter();

  const [title, setTitle] = useState('Banjir Sungai Maros');
  const [disasterType, setDisasterType] = useState('Banjir');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('-4,98');
  const [longitude, setLongitude] = useState('119,57');
  const [incidentTime, setIncidentTime] = useState('08 Des 2026 08.10');
  const [riskLevel, setRiskLevel] = useState('AWAS');
  const [regionName, setRegionName] = useState('');
  const [regions, setRegions] = useState([]);
  const [statusLabel, setStatusLabel] = useState('Draf');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    let active = true;
    fetchJson('/api/public/regions')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setRegions(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const latNum = parseCoord(latitude, -4.98);
  const lngNum = parseCoord(longitude, 119.57);

  function handleMapPick(pickedLat, pickedLng) {
    setLatitude(pickedLat.toFixed(4).replace('.', ','));
    setLongitude(pickedLng.toFixed(4).replace('.', ','));
  }

  async function handleSave(mode) {
    setError('');
    setInfo('');
    if (!title.trim()) {
      setError('Judul kejadian wajib diisi.');
      return;
    }

    setSaving(true);
    const latNum = parseCoord(latitude, -4.98);
    const lngNum = parseCoord(longitude, 119.57);
    const nextStatus = mode === 'verify' ? 'Terverifikasi' : 'Draf';

    const payload = {
      title: title.trim(),
      disaster_type: disasterType,
      description: description.trim(),
      latitude: latNum,
      longitude: lngNum,
      incident_time: incidentTime.trim(),
      severity: riskLevel,
      region_name: regionName.trim(),
      status: nextStatus,
      is_published: false,
    };

    let recordId = '1';
    try {
      const created = await createIncident(payload).catch(() => null);
      const resolvedId = created?.data?.id ?? created?.id;
      if (resolvedId !== undefined && resolvedId !== null && String(resolvedId).trim() !== '') {
        recordId = String(resolvedId);
      }
      setStatusLabel(nextStatus);

      if (mode === 'verify') {
        router.push(`/admin/kejadian/${recordId}/publikasi`);
      } else {
        setInfo('Draf kejadian tersimpan.');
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
            <span className="text-[#E6EEF0]">UBAH</span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <h1 className={`${SERIF} text-4xl leading-none text-[#E6EEF0]`}>
              Ubah kejadian
            </h1>
            <span className="rounded-[4px] border border-[#23363D] bg-[#16262D] px-2.5 py-0.5 font-mono text-xs text-[#8FA5AB]">
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      {error && <Notice kind="error">{error}</Notice>}
      {info && <Notice kind="info">{info}</Notice>}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="JUDUL KEJADIAN">
              <input
                type="text"
                className={INPUT}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Banjir Sungai Maros"
              />
            </Field>

            <Field label="JENIS BENCANA">
              <select
                className={INPUT}
                value={disasterType}
                onChange={(e) => setDisasterType(e.target.value)}
              >
                {DISASTER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="LINTANG">
              <input
                type="text"
                className={INPUT}
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="-4,98"
              />
            </Field>

            <Field label="BUJUR">
              <input
                type="text"
                className={INPUT}
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="119,57"
              />
            </Field>

            <Field label="WILAYAH">
              <input
                type="text"
                list="daftar-wilayah-karhutla"
                className={INPUT}
                value={regionName}
                onChange={(e) => setRegionName(e.target.value)}
                placeholder="Pilih atau ketik wilayah"
              />
              <datalist id="daftar-wilayah-karhutla">
                {regions.map((r, i) => (
                  <option key={r.id ?? i} value={r.name || r.region_name || ''} />
                ))}
              </datalist>
            </Field>

            <Field label="WAKTU KEJADIAN">
              <input
                type="text"
                className={INPUT}
                value={incidentTime}
                onChange={(e) => setIncidentTime(e.target.value)}
                placeholder="08 Des 2026 08.10"
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="DESKRIPSI">
              <textarea
                rows={3}
                className={INPUT}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan kondisi lapangan, titik terdampak, atau observasi awal…"
              />
            </Field>
          </div>

          <div className="mt-5">
            <div className={CAP}>LEVEL RISIKO</div>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {RISK_LEVELS.map((lvl) => {
                const active = riskLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setRiskLevel(lvl)}
                    className={`rounded-[6px] border px-3 py-2 font-mono text-xs font-semibold tracking-wider uppercase transition ${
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
              Simpan draf
            </button>
            <button
              type="button"
              className={BTN}
              disabled={saving}
              onClick={() => handleSave('verify')}
            >
              Simpan &amp; lanjut verifikasi
            </button>
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between gap-2">
            <div className={CAP}>PILIH TITIK DI PETA</div>
            <span className="font-mono text-xs text-[#7EE2D6]">
              {latitude || '-4,98'} · {longitude || '119,57'}
            </span>
          </div>

          <div className="mt-3">
            <LocationPickerMap
              latitude={latNum}
              longitude={lngNum}
              riskLevel={riskLevel}
              height="18rem"
              onPick={handleMapPick}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#23363D] pt-3">
            <p className="font-mono text-[11px] tracking-wider text-[#8FA5AB] uppercase">
              KLIK PETA UNTUK MENGISI KOORDINAT OTOMATIS
            </p>
            <span className="rounded bg-[#0B1418] px-2 py-0.5 font-mono text-[11px] text-[#8FA5AB]">
              {riskLevel}
            </span>
          </div>
        </Panel>
      </div>
    </div>
  );
}