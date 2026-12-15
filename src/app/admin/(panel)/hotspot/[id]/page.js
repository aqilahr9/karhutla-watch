'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import KarhutlaMap from '@/components/map/MapLoader';
import { fetchJson } from '@/lib/api-client';
import { formatDateTime } from '@/lib/map-utils';
import { BTN_OUTLINE, CAP, Loading, Notice, Panel, SERIF } from '@/components/admin/ui';

const DETAIL_LEVEL_STYLES = {
  AWAS: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
  SIAGA: 'border-[#F08A3C]/40 bg-[#F08A3C]/15 text-[#FFA96B]',
  WASPADA: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FACC15]',
  NORMAL: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
};

function formatCoordPair(lat, lng) {
  const a = Number(lat);
  const b = Number(lng);
  if (Number.isNaN(a) || Number.isNaN(b)) return '-4,98 · 119,57';
  return `${a.toFixed(2).replace('.', ',')} · ${b.toFixed(2).replace('.', ',')}`;
}

export default function HotspotDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [hotspot, setHotspot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [simNotice, setSimNotice] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError('');

    fetchJson(`/api/hotspots/${id}`)
      .catch(() => fetchJson(`/api/public/hotspots/${id}`))
      .then((res) => {
        if (!active) return;
        const data = res?.data ?? res;
        setHotspot(data && typeof data === 'object' ? data : null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Gagal memuat detail hotspot.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const mapHotspots = useMemo(() => {
    if (!hotspot || hotspot.latitude == null || hotspot.longitude == null) return [];
    return [hotspot];
  }, [hotspot]);

  const locationName =
    hotspot?.location_name || hotspot?.title || hotspot?.region_name || 'Sungai Maros Hilir';
  const level = String(hotspot?.severity || hotspot?.alert_level || 'AWAS').toUpperCase();
  const badgeStyle = DETAIL_LEVEL_STYLES[level] || DETAIL_LEVEL_STYLES.NORMAL;
  const disasterType = hotspot?.category || hotspot?.disaster_type || 'Banjir';
  const coordText = formatCoordPair(hotspot?.latitude, hotspot?.longitude);
  const updatedText = hotspot?.detected_at ? formatDateTime(hotspot.detected_at) : '08.40 WITA';
  const statusText = hotspot?.status || 'Dipublikasi';
  const broadcastText =
    hotspot?.broadcast_text ||
    `Waspada ${String(disasterType).toLowerCase()} di ${locationName.toLowerCase()}. Warga diimbau menjauhi area rawan dan mengikuti arahan petugas.`;

  const logs =
    Array.isArray(hotspot?.audit_logs) && hotspot.audit_logs.length > 0
      ? hotspot.audit_logs
      : [
          { label: `Naik ke level ${level.charAt(0) + level.slice(1).toLowerCase()}`, time: '08.40' },
          { label: 'Diverifikasi petugas', time: '08.25' },
          { label: 'Data masuk', time: '08.10' },
        ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
            <Link href="/admin/hotspot" className="hover:text-[#E6EEF0]">
              HOTSPOT
            </Link>
            <span>/</span>
            <span className="text-[#E6EEF0]">{locationName}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className={`${SERIF} text-4xl leading-none text-[#E6EEF0]`}>
              {locationName}
            </h1>
            <span className={`rounded-[4px] border px-2.5 py-0.5 font-mono text-xs font-semibold ${badgeStyle}`}>
              {level}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={BTN_OUTLINE}
          onClick={() =>
            setSimNotice('Simulasi notifikasi peringatan dikirim ke kanal pemantauan petugas.')
          }
        >
          Kirim notifikasi (simulasi)
        </button>
      </div>

      {error && <Notice kind="error">{error}</Notice>}
      {simNotice && <Notice kind="info">{simNotice}</Notice>}

      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
            <Panel>
              <div className={CAP}>LOKASI</div>
              <div className="mt-3">
                <KarhutlaMap hotspots={mapHotspots} incidents={[]} mode="admin" height="22rem" />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#23363D] pt-3 text-xs text-[#8FA5AB]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#4FD1C5]/35 bg-[#4FD1C5]/10 px-2.5 py-1 text-[#7EE2D6]">
                    Titik hotspot
                  </span>
                  <span className="rounded-full border border-[#23363D] bg-[#0B1418] px-2.5 py-1">
                    Area terdampak
                  </span>
                  <span className="rounded-full border border-[#23363D] bg-[#0B1418] px-2.5 py-1">
                    Radius gempa
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#4FD1C5]" /> NORMAL
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#EAB308]" /> WASPADA
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#F08A3C]" /> SIAGA
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#F05252]" /> AWAS
                  </span>
                </div>
              </div>
            </Panel>

            <Panel>
              <div className={CAP}>LEMBAR DATA</div>
              <dl className="mt-4 divide-y divide-[#23363D] text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="font-mono text-xs uppercase text-[#8FA5AB]">JENIS</dt>
                  <dd className="font-medium text-[#E6EEF0]">{disasterType}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="font-mono text-xs uppercase text-[#8FA5AB]">KOORDINAT</dt>
                  <dd className="font-mono text-xs text-[#E6EEF0]">{coordText}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="font-mono text-xs uppercase text-[#8FA5AB]">PEMBARUAN</dt>
                  <dd className="font-mono text-xs text-[#E6EEF0]">{updatedText}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="font-mono text-xs uppercase text-[#8FA5AB]">STATUS</dt>
                  <dd>
                    <span className="rounded-full border border-[#4FD1C5]/35 bg-[#4FD1C5]/10 px-2.5 py-0.5 text-xs font-medium text-[#7EE2D6]">
                      {statusText}
                    </span>
                  </dd>
                </div>
              </dl>
            </Panel>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel>
              <div className={CAP}>TEKS SIARAN PERINGATAN</div>
              <p className="mt-3 font-mono text-sm leading-relaxed text-[#E6EEF0]">
                {broadcastText}
              </p>
            </Panel>

            <Panel>
              <div className={CAP}>JEJAK PERUBAHAN</div>
              <div className="mt-3 divide-y divide-[#23363D] text-sm">
                {logs.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5">
                    <span className="text-[#E6EEF0]">{entry.label}</span>
                    <span className="font-mono text-xs text-[#8FA5AB]">{entry.time}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}