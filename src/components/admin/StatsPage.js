'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { downloadText, toCsv } from '@/lib/admin-api';
import { SEVERITY_COLORS } from '@/lib/map-utils';
import { INCIDENT_STATUSES, SEVERITIES } from '@/lib/validators';
import LineChart from '@/components/admin/LineChart';
import { BTN_OUTLINE, BarRow, CAP, Loading, Notice, PageHead, Panel, StatCard } from '@/components/admin/ui';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MAX = 500;

function count(items, pick) {
  const m = new Map();
  for (const it of items) m.set(pick(it), (m.get(pick(it)) ?? 0) + 1);
  return m;
}

function formatDurasi(menit) {
  if (menit == null) return '—';
  if (menit < 60) return `${Math.round(menit)} mnt`;
  const jam = menit / 60;
  return jam < 48 ? `${jam.toFixed(1).replace('.', ',')} jam` : `${Math.round(jam / 24)} hari`;
}

export default function StatsPage() {
  const [state, setState] = useState({ loading: true, error: null, incidents: [], alerts: [] });

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchAllPages('/api/incidents', { maxItems: MAX }), fetchAllPages('/api/alerts')])
      .then(([incidents, alerts]) => !cancelled && setState({ loading: false, error: null, incidents, alerts }))
      .catch((error) => !cancelled && setState((s) => ({ ...s, loading: false, error })));
    return () => {
      cancelled = true;
    };
  }, []);

  const s = useMemo(() => {
    const { incidents, alerts } = state;
    const now = new Date();
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1));
      return { key: d.toISOString().slice(0, 7), label: BULAN[d.getUTCMonth()] };
    });
    const perBulan = count(incidents, (i) => String(i.incident_date).slice(0, 7));
    const perStatus = count(incidents, (i) => i.status);
    const perSev = count(incidents, (i) => i.severity);
    const perRegion = [...count(incidents, (i) => i.region_name)].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const terbit = incidents.filter((i) => i.is_published && i.published_at && i.created_at);
    const rata = terbit.length ? terbit.reduce((sum, i) => sum + (new Date(i.published_at) - new Date(i.created_at)) / 60000, 0) / terbit.length : null;
    return {
      months, perBulan, perStatus, perSev, perRegion, rata,
      terbitCount: incidents.filter((i) => i.is_published).length,
      alertAktif: alerts.filter((a) => a.is_currently_active).length,
      alertSiaga: alerts.filter((a) => a.level === 'Siaga').length,
    };
  }, [state]);

  function exportCsv() {
    const cols = [
      { key: 'id', label: 'ID' }, { key: 'title', label: 'Judul' }, { key: 'location_name', label: 'Lokasi' }, { key: 'region_name', label: 'Wilayah' },
      { key: 'incident_date', label: 'Tanggal' }, { key: 'severity', label: 'Keparahan' }, { key: 'status', label: 'Status' },
      { key: 'is_published', label: 'Terbit' }, { key: 'is_simulation', label: 'Simulasi' },
    ];
    const rows = state.incidents.map((i) => ({ ...i, incident_date: String(i.incident_date).slice(0, 10) }));
    downloadText('laporan-kejadian-karhutla.csv', toCsv(rows, cols));
  }

  const total = state.incidents.length;
  const maxStatus = Math.max(1, ...INCIDENT_STATUSES.map((x) => s.perStatus.get(x) ?? 0));
  const maxSev = Math.max(1, ...SEVERITIES.map((x) => s.perSev.get(x) ?? 0));
  const maxRegion = Math.max(1, ...s.perRegion.map(([, v]) => v));

  return (
    <>
      <PageHead kicker="Laporan" title="Statistik & grafik">
        <button className={BTN_OUTLINE} disabled={state.loading || total === 0} onClick={exportCsv}>Unduh CSV</button>
      </PageHead>
      {state.loading && <Loading />}
      {state.error && <Notice kind="error">{state.error.message}</Notice>}
      {!state.loading && !state.error && (
        <>
          {total >= MAX && <Notice kind="info">Menampilkan ringkasan statistik dari {MAX} kejadian terbaru.</Notice>}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            <StatCard label="Total kejadian" value={total} />
            <StatCard label="Sudah terbit" value={s.terbitCount} />
            <StatCard label="Rata-rata ke publikasi" value={formatDurasi(s.rata)} hint="dari dicatat sampai terbit" />
            <StatCard label="Peringatan aktif" value={s.alertAktif} hint={`${s.alertSiaga} Siaga dari seluruh riwayat`} />
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-3">
            <Panel title="Kejadian per bulan (12 bulan terakhir)" className="lg:col-span-2">
              <LineChart values={s.months.map((m) => s.perBulan.get(m.key) ?? 0)} labels={s.months.map((m) => m.label)} />
            </Panel>
            <Panel title="Per status">
              {INCIDENT_STATUSES.map((x) => <BarRow key={x} label={x} value={s.perStatus.get(x) ?? 0} max={maxStatus} />)}
            </Panel>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Panel title="Per tingkat keparahan">
              {SEVERITIES.map((x) => <BarRow key={x} label={x} value={s.perSev.get(x) ?? 0} max={maxSev} color={SEVERITY_COLORS[x]} />)}
            </Panel>
            <Panel title="Wilayah terbanyak">
              {s.perRegion.length === 0 && <p className={CAP}>Belum ada data.</p>}
              {s.perRegion.map(([name, v]) => <BarRow key={name} label={name} value={v} max={maxRegion} />)}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
