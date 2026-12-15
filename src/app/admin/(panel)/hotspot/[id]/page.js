'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import KarhutlaMap from '@/components/map/MapLoader';
import MapLegend from '@/components/map/MapLegend';
import { fetchAllPages } from '@/lib/api-client';
import { formatDateTime } from '@/lib/map-utils';
import { BTN_OUTLINE, CAP, Loading, Notice, Panel, SERIF } from '@/components/admin/ui';

function getConfidenceMeta(confidence) {
  if (confidence == null) {
    return {
      label: 'CONF N/A',
      cls: 'border-[#23363D] bg-[#0B1418] text-[#8FA5AB]',
    };
  }
  const num = Number(confidence);
  if (num >= 80) {
    return {
      label: `TINGGI · ${num}%`,
      cls: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
    };
  }
  if (num >= 50) {
    return {
      label: `SEDANG · ${num}%`,
      cls: 'border-[#F08A3C]/40 bg-[#F08A3C]/15 text-[#FFA96B]',
    };
  }
  return {
    label: `RENDAH · ${num}%`,
    cls: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
  };
}

function toWitaDate(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

export default function HotspotDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [state, setState] = useState({ settledId: null, hotspot: null, error: '' });

  const numericId = Number(id);
  const validId = Boolean(id) && Number.isSafeInteger(numericId) && numericId > 0;

  useEffect(() => {
    if (!validId) return;
    let active = true;

    fetchAllPages('/api/hotspots', { pageSize: 100, maxItems: 500 })
      .then((rows) => {
        if (!active) return;
        const found = (Array.isArray(rows) ? rows : []).find((h) => Number(h.id) === numericId) || null;
        setState({
          settledId: id,
          hotspot: found,
          error: found ? '' : 'Data hotspot tidak ditemukan di database.',
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          settledId: id,
          hotspot: null,
          error: err?.message || 'Gagal memuat detail hotspot.',
        });
      });

    return () => {
      active = false;
    };
  }, [id, numericId, validId]);

  const loading = validId && state.settledId !== id;
  const hotspot = validId && state.settledId === id ? state.hotspot : null;
  const error = !validId ? 'ID hotspot tidak valid.' : state.settledId === id ? state.error : '';

  const mapHotspots = useMemo(() => {
    if (!hotspot || hotspot.latitude == null || hotspot.longitude == null) return [];
    return [hotspot];
  }, [hotspot]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="border-b border-[#23363D] pb-4">
          <Link href="/admin/hotspot" className={`${CAP} hover:text-[#E6EEF0]`}>
            ← Kembali ke daftar hotspot
          </Link>
        </div>
        <Loading />
      </div>
    );
  }

  if (error || !hotspot) {
    return (
      <div className="flex flex-col gap-6">
        <div className="border-b border-[#23363D] pb-4">
          <Link href="/admin/hotspot" className={`${CAP} hover:text-[#E6EEF0]`}>
            ← Kembali ke daftar hotspot
          </Link>
        </div>
        <Notice kind="error">{error || 'Data hotspot tidak ditemukan.'}</Notice>
      </div>
    );
  }

  const badge = getConfidenceMeta(hotspot.confidence);
  const coordText = `${Number(hotspot.latitude).toFixed(4)} · ${Number(hotspot.longitude).toFixed(4)}`;
  const detectedDateWita = toWitaDate(hotspot.detected_at);
  const createIncidentUrl = `/admin/kejadian?hotspot_id=${hotspot.id}&region_id=${hotspot.region_id}&date=${encodeURIComponent(detectedDateWita)}&lat=${hotspot.latitude}&lng=${hotspot.longitude}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
            <Link href="/admin/hotspot" className="hover:text-[#E6EEF0]">
              HOTSPOT
            </Link>
            <span>/</span>
            <span className="text-[#E6EEF0]">#{hotspot.id} · {hotspot.region_name}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className={`${SERIF} text-4xl leading-none text-[#E6EEF0]`}>
              {hotspot.region_name}
            </h1>
            <span className={`rounded-[4px] border px-2.5 py-0.5 font-mono text-xs font-semibold ${badge.cls}`}>
              {badge.label}
            </span>
          </div>
        </div>

        <Link href={createIncidentUrl} className={BTN_OUTLINE}>
          Catat sebagai kejadian
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
        <Panel>
          <div className={CAP}>LOKASI</div>
          <div className="mt-3">
            <KarhutlaMap hotspots={mapHotspots} incidents={[]} mode="admin" height="22rem" />
          </div>
          <div className="mt-4 border-t border-[#23363D] pt-3">
            <MapLegend showHotspot />
          </div>
        </Panel>

        <Panel>
          <div className={CAP}>LEMBAR DATA</div>
          <dl className="mt-4 divide-y divide-[#23363D] text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">SUMBER</dt>
              <dd className="font-medium text-[#E6EEF0]">{hotspot.source}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">WILAYAH</dt>
              <dd className="font-medium text-[#E6EEF0]">{hotspot.region_name}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">KOORDINAT</dt>
              <dd className="font-mono text-xs text-[#E6EEF0]">{coordText}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">TERDETEKSI</dt>
              <dd className="font-mono text-xs text-[#E6EEF0]">{formatDateTime(hotspot.detected_at)}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">CONFIDENCE</dt>
              <dd>
                <span className="rounded-full border border-[#4FD1C5]/35 bg-[#4FD1C5]/10 px-2.5 py-0.5 text-xs font-medium text-[#7EE2D6]">
                  {hotspot.confidence != null ? `${hotspot.confidence}%` : 'Tidak tersedia'}
                </span>
              </dd>
            </div>
          </dl>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <div className={CAP}>KETERANGAN DATA HOTSPOT</div>
          <p className="mt-3 text-sm leading-relaxed text-[#E6EEF0]/90">
            Titik panas terdeteksi oleh sumber <strong className="text-[#7EE2D6]">{hotspot.source}</strong> pada wilayah{' '}
            <strong>{hotspot.region_name}</strong>. Hotspot merupakan indikasi anomali panas satelit dan
            memerlukan verifikasi lapangan sebelum dijadikan kejadian karhutla resmi.
          </p>
        </Panel>

        <Panel>
          <div className={CAP}>JEJAK PENCATATAN</div>
          <div className="mt-3 divide-y divide-[#23363D] text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#E6EEF0]">Waktu deteksi satelit</span>
              <span className="font-mono text-xs text-[#8FA5AB]">{formatDateTime(hotspot.detected_at)}</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#E6EEF0]">Masuk ke basis data</span>
              <span className="font-mono text-xs text-[#8FA5AB]">{formatDateTime(hotspot.created_at)}</span>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}