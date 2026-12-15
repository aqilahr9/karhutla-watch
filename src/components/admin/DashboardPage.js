'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import KarhutlaMap from '@/components/map/MapLoader';
import MapLegend from '@/components/map/MapLegend';
import { fetchAllPages, fetchJson } from '@/lib/api-client';
import { daysAgoWita } from '@/lib/admin-api';
import { formatDate, formatDateTime } from '@/lib/map-utils';
import { AlertLevelChip, BTN_OUTLINE, CAP, Loading, Notice, PageHead, Panel, SERIF, SeverityMeter, SimBadge, StatCard, StatusChip } from '@/components/admin/ui';

const AKTIF = ['Dilaporkan', 'Diverifikasi', 'Dalam Penanganan'];

export default function DashboardPage() {
  const [state, setState] = useState({ loading: true, error: null, incidents: [], hotspots: [], hotspotTotal: 0, alerts: [] });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [incidents, hotspots, alerts] = await Promise.all([
          fetchAllPages('/api/incidents'),
          fetchJson(`/api/hotspots?start_date=${daysAgoWita(7)}&limit=100`),
          fetchJson('/api/alerts?active=true&limit=100'),
        ]);
        if (!cancelled) {
          setState({ loading: false, error: null, incidents, hotspots: hotspots.data, hotspotTotal: hotspots.total ?? hotspots.data.length, alerts: alerts.data });
        }
      } catch (error) {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { incidents, hotspots, alerts } = state;
  const aktif = incidents.filter((i) => AKTIF.includes(i.status));
  const menunggu = incidents.filter((i) => i.status === 'Dilaporkan');
  const siaga = alerts.filter((a) => a.level === 'Siaga');
  const utama = siaga[0] ?? alerts[0];
  const terbaru = incidents.slice(0, 5);

  return (
    <>
      <PageHead kicker="Pusat pemantauan" title="Situasi hari ini" />
      {state.loading && <Loading />}
      {state.error && <Notice kind="error">{state.error.message}</Notice>}

      {!state.loading && !state.error && (
        <>
          {utama ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#FF5A4D]/50 bg-[#FF5A4D]/10 p-5">
              <div>
                <div className={`${CAP} text-[#FFB1AA]`}>
                  Siaran resmi · {alerts.length} wilayah · berakhir {formatDateTime(utama.end_at)}
                </div>
                <div className={`${SERIF} mt-1 flex flex-wrap items-center gap-3 text-3xl leading-tight text-[#E6EEF0]`}>
                  <AlertLevelChip level={utama.level} /> {utama.title} — {utama.region_name}
                </div>
              </div>
              <Link href="/admin/peringatan" className={BTN_OUTLINE}>Buka siaran</Link>
            </div>
          ) : (
            <Notice kind="info">Tidak ada peringatan yang sedang aktif. Semua wilayah berstatus Normal.</Notice>
          )}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            <StatCard label="Kejadian aktif" value={aktif.length} />
            <StatCard label="Menunggu verifikasi" value={menunggu.length} />
            <StatCard label="Peringatan aktif" value={alerts.length} hint={`${siaga.length} Siaga`} />
            <StatCard label="Hotspot 7 hari" value={state.hotspotTotal} />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Panel title="Peta sebaran hotspot" className="lg:col-span-2">
              <div className="overflow-hidden rounded-[8px] border border-[#23363D]">
                <KarhutlaMap mode="admin" incidents={aktif} hotspots={hotspots} height="26rem" />
              </div>
              <div className="mt-3">
                <MapLegend showHotspot />
              </div>
              <p className="mt-2 text-xs text-[#8FA5AB]">Hotspot adalah indikasi panas, bukan bukti pasti kebakaran. Menampilkan hingga 100 hotspot terbaru.</p>
            </Panel>

            <Panel title="Log kejadian">
              {terbaru.length === 0 && <p className="text-sm text-[#8FA5AB]">Belum ada kejadian.</p>}
              {terbaru.map((i) => (
                <Link key={i.id} href={`/admin/kejadian/${i.id}`} className="flex items-center justify-between gap-3 border-b border-[#23363D] py-3 last:border-0 hover:bg-[#17302F]/40">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-[#E6EEF0]">{i.title}</span>
                    <span className={CAP}>{i.region_name} · {formatDate(i.incident_date)}</span>
                    {i.is_simulation && <span className="ml-1.5"><SimBadge /></span>}
                  </span>
                  <span className="flex flex-none flex-col items-end gap-1.5">
                    <SeverityMeter severity={i.severity} />
                    <StatusChip status={i.status} />
                  </span>
                </Link>
              ))}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
