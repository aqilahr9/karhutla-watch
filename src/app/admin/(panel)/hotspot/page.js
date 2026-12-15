'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { formatDateTime } from '@/lib/map-utils';
import { CAP, Loading, Notice, SERIF } from '@/components/admin/ui';

function ConfidenceBadge({ confidence }) {
  if (confidence == null) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#23363D] bg-[#0B1418] px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#8FA5AB] uppercase">
        CONF N/A
      </span>
    );
  }

  const val = Number(confidence);
  let cls = 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]';
  if (val >= 80) {
    cls = 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]';
  } else if (val >= 50) {
    cls = 'border-[#F08A3C]/40 bg-[#F08A3C]/15 text-[#FFA96B]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider uppercase ${cls}`}
    >
      CONF {val}%
    </span>
  );
}

function formatShortCoord(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return '-';
  return num.toFixed(4);
}

export default function HotspotListPage() {
  const [state, setState] = useState({ loading: true, items: [], error: '' });

  useEffect(() => {
    let active = true;

    fetchAllPages('/api/hotspots', { pageSize: 100, maxItems: 500 })
      .then((rows) => {
        if (!active) return;
        setState({ loading: false, items: Array.isArray(rows) ? rows : [], error: '' });
      })
      .catch((err) => {
        if (!active) return;
        setState({ loading: false, items: [], error: err?.message || 'Gagal memuat daftar hotspot.' });
      });

    return () => {
      active = false;
    };
  }, []);

  const { loading, items, error } = state;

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
          <span>Catat kejadian</span>
        </Link>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {loading ? (
        <Loading />
      ) : !error && items.length === 0 ? (
        <div className="rounded-[10px] border border-[#23363D] bg-[#101D22] p-6 text-sm text-[#8FA5AB]">
          Belum ada data hotspot yang tersedia di database.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const sourceLabel = String(item.source || 'HOTSPOT').toUpperCase();
            const regionTitle = item.region_name
              ? `${item.region_name} · Hotspot #${item.id}`
              : `Hotspot #${item.id}`;
            const lat = formatShortCoord(item.latitude);
            const lng = formatShortCoord(item.longitude);
            const timeLabel = formatDateTime(item.detected_at);

            return (
              <div
                key={item.id}
                className="grid grid-cols-1 items-center gap-4 rounded-[8px] border border-[#23363D] bg-[#101D22] px-5 py-4 transition hover:border-[#36515B] md:grid-cols-[150px_1.4fr_125px_1.2fr_auto]"
              >
                <div className="font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
                  {sourceLabel}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-[#E6EEF0]">
                    {regionTitle}
                  </p>
                </div>

                <div>
                  <ConfidenceBadge confidence={item.confidence} />
                </div>

                <div className="font-mono text-xs text-[#8FA5AB]">
                  <div>
                    {lat} · {lng}
                  </div>
                  <div className="mt-0.5 text-[#6D858C]">{timeLabel}</div>
                </div>

                <div className="flex md:justify-end">
                  <Link
                    href={`/admin/hotspot/${item.id}`}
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