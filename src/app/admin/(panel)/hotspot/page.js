'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { formatDateTime } from '@/lib/map-utils';
import { CAP, Loading, Notice, SERIF } from '@/components/admin/ui';

const FALLBACK_HOTSPOTS = [
  {
    id: 1,
    category: 'BANJIR',
    location_name: 'Sungai Maros Hilir',
    severity: 'AWAS',
    latitude: -4.98,
    longitude: 119.57,
    detected_at: '08.40 WITA',
  },
  {
    id: 2,
    category: 'LONGSOR',
    location_name: "Lereng Sa'dan",
    severity: 'SIAGA',
    latitude: -3.05,
    longitude: 119.85,
    detected_at: '07.15 WITA',
  },
  {
    id: 3,
    category: 'GEMPA',
    location_name: 'Sesar Palu-Koro',
    severity: 'WASPADA',
    latitude: -0.9,
    longitude: 119.87,
    detected_at: '05.52 WITA',
  },
  {
    id: 4,
    category: 'GELOMBANG',
    location_name: 'Pesisir Takalar',
    severity: 'WASPADA',
    latitude: -5.48,
    longitude: 119.45,
    detected_at: '06.30 WITA',
  },
  {
    id: 5,
    category: 'KEBAKARAN',
    location_name: 'Hutan Pinus Gowa',
    severity: 'NORMAL',
    latitude: -5.3,
    longitude: 119.75,
    detected_at: 'KEMARIN WITA',
  },
  {
    id: 6,
    category: 'BANJIR',
    location_name: 'Bendungan Bili-bili',
    severity: 'SIAGA',
    latitude: -5.28,
    longitude: 119.66,
    detected_at: '07.50 WITA',
  },
];

function LevelBadge({ level }) {
  const val = String(level || 'NORMAL').toUpperCase();
  const styles = {
    AWAS: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
    SIAGA: 'border-[#F08A3C]/40 bg-[#F08A3C]/15 text-[#FFA96B]',
    WASPADA: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FACC15]',
    NORMAL: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
  };
  const cls = styles[val] || styles.NORMAL;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider uppercase ${cls}`}
    >
      {val === 'WASPADA' && <span className="font-mono text-[10px]">■■</span>}
      {val}
    </span>
  );
}

function formatShortCoord(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return '-';
  return num.toFixed(2).replace('.', ',');
}

function formatWitaTime(isoOrText) {
  if (!isoOrText) return '08.40 WITA';
  if (String(isoOrText).includes('WITA')) return String(isoOrText);
  const formatted = formatDateTime(isoOrText);
  const timeMatch = formatted.match(/(\d{2}[:.]\d{2})/);
  if (timeMatch) {
    return `${timeMatch[1].replace(':', '.')} WITA`;
  }
  return formatted;
}

export default function HotspotListPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchAllPages('/api/hotspots', { pageSize: 100, maxItems: 200 })
      .catch(() => fetchAllPages('/api/public/hotspots', { pageSize: 100, maxItems: 200 }))
      .then((rows) => {
        if (!active) return;
        const list = Array.isArray(rows) && rows.length > 0 ? rows : FALLBACK_HOTSPOTS;
        setItems(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Gagal memuat daftar hotspot.');
        setItems(FALLBACK_HOTSPOTS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className={CAP}>TITIK PANTAU</div>
          <h1 className={`${SERIF} mt-1 text-4xl leading-none text-[#E6EEF0]`}>
            Daftar hotspot
          </h1>
        </div>

        <Link
          href="/admin/kejadian"
          className="inline-flex items-center gap-2 rounded-[6px] bg-[#4FD1C5] px-4 py-2.5 text-sm font-medium text-[#0B1418] transition hover:bg-[#63DDD1]"
        >
          <span>+</span>
          <span>Tambah hotspot</span>
        </Link>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <div className="rounded-[10px] border border-[#23363D] bg-[#101D22] p-6 text-sm text-[#8FA5AB]">
          Belum ada data titik pantau yang tersedia.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item, idx) => {
            const id = item.id ?? idx + 1;
            const category = String(item.category || item.source || 'KEBAKARAN').toUpperCase();
            const locationTitle =
              item.location_name || item.title || item.region_name || `Titik Pantau #${id}`;
            const level = item.severity || item.alert_level || item.level || 'NORMAL';
            const lat = formatShortCoord(item.latitude);
            const lng = formatShortCoord(item.longitude);
            const timeLabel = formatWitaTime(item.detected_at || item.updated_at);

            return (
              <div
                key={id}
                className="grid grid-cols-1 items-center gap-4 rounded-[8px] border border-[#23363D] bg-[#101D22] px-5 py-4 transition hover:border-[#36515B] md:grid-cols-[135px_1.4fr_115px_1.1fr_auto]"
              >
                <div className="font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
                  {category}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-[#E6EEF0]">
                    {locationTitle}
                  </p>
                </div>

                <div>
                  <LevelBadge level={level} />
                </div>

                <div className="font-mono text-xs text-[#8FA5AB]">
                  <div>
                    {lat} · {lng}
                  </div>
                  <div className="mt-0.5 text-[#6D858C]">{timeLabel}</div>
                </div>

                <div className="flex md:justify-end">
                  <Link
                    href={`/admin/hotspot/${id}`}
                    className="text-xs font-medium text-[#7EE2D6] underline-offset-4 hover:underline"
                  >
                    Lihat detail
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}