'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { downloadText, toCsv } from '@/lib/admin-api';
import { INCIDENT_STATUSES, SEVERITIES } from '@/lib/validators';
import LineChart from '@/components/admin/LineChart';
import { CAP, Loading, Notice, Panel, SERIF } from '@/components/admin/ui';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatDurasi(menit) {
  if (menit == null) return '—';
  if (menit < 60) return `${Math.round(menit)} mnt`;
  const jam = menit / 60;
  return jam < 48 ? `${jam.toFixed(1).replace('.', ',')} jam` : `${Math.round(jam / 24)} hari`;
}

export default function StatistikPage() {
  const [state, setState] = useState({ loading: true, incidents: [], alerts: [], error: '' });

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchAllPages('/api/incidents', { pageSize: 100, maxItems: 500 }),
      fetchAllPages('/api/alerts', { pageSize: 100, maxItems: 500 }),
    ])
      .then(([incRows, alertRows]) => {
        if (!active) return;
        setState({
          loading: false,
          incidents: Array.isArray(incRows) ? incRows : [],
          alerts: Array.isArray(alertRows) ? alertRows : [],
          error: '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          incidents: [],
          alerts: [],
          error: err?.message || 'Gagal memuat data statistik.',
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const { loading, incidents, alerts, error } = state;

  const stats = useMemo(() => {
    const now = new Date();
    const monthBuckets = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1));
      return {
        key: d.toISOString().slice(0, 7),
        label: BULAN[d.getUTCMonth()],
      };
    });

    const perMonth = new Map();
    for (const item of incidents) {
      const k = String(item.incident_date || '').slice(0, 7);
      if (k) perMonth.set(k, (perMonth.get(k) ?? 0) + 1);
    }

    const monthlySeries = monthBuckets.map((m) => ({
      label: m.label,
      value: perMonth.get(m.key) ?? 0,
    }));

    const severityCounts = Object.fromEntries(
      SEVERITIES.map((sev) => [
        sev,
        incidents.filter((i) => i.severity === sev).length,
      ])
    );

    const statusCounts = INCIDENT_STATUSES.map((st) => ({
      name: st,
      count: incidents.filter((i) => i.status === st).length,
    }));

    const regionMap = new Map();
    for (const item of incidents) {
      const key = item.region_name || item.location_name || 'Tidak diketahui';
      regionMap.set(key, (regionMap.get(key) || 0) + 1);
    }
    const topRegions = Array.from(regionMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const published = incidents.filter((i) => i.is_published && i.published_at && i.created_at);
    const avgMinutes = published.length
      ? published.reduce(
          (sum, i) => sum + Math.max(0, (new Date(i.published_at) - new Date(i.created_at)) / 60000),
          0
        ) / published.length
      : null;

    const activeAlerts = alerts.filter((a) => a.is_currently_active).length;

    return {
      totalIncidents: incidents.length,
      avgPublishTime: formatDurasi(avgMinutes),
      activeAlerts,
      monthlySeries,
      severityCounts,
      topRegions,
      statusCounts,
    };
  }, [incidents, alerts]);

  function handleDownloadReport() {
    const csv = toCsv(
      incidents.map((i) => ({
        id: i.id,
        title: i.title,
        region_name: i.region_name,
        incident_date: String(i.incident_date).slice(0, 10),
        severity: i.severity,
        status: i.status,
        is_published: i.is_published,
      })),
      [
        { key: 'id', label: 'ID' },
        { key: 'title', label: 'JUDUL' },
        { key: 'region_name', label: 'WILAYAH' },
        { key: 'incident_date', label: 'TANGGAL' },
        { key: 'severity', label: 'KEPARAHAN' },
        { key: 'status', label: 'STATUS' },
        { key: 'is_published', label: 'TERBIT' },
      ]
    );
    downloadText('laporan-statistik-karhutla-watch.csv', csv);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className={CAP}>LAPORAN</div>
          <h1 className={`${SERIF} mt-1 text-4xl leading-none text-[#E6EEF0]`}>
            Statistik &amp; grafik
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          disabled={loading || incidents.length === 0}
          className="rounded-[6px] border border-[#23363D] bg-[#101D22] px-4 py-2 text-sm font-medium text-[#E6EEF0] transition hover:border-[#4FD1C5] hover:text-[#7EE2D6] disabled:opacity-40"
        >
          Unduh laporan
        </button>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Panel>
              <div className={CAP}>TOTAL KEJADIAN</div>
              <div className="mt-2 font-mono text-3xl font-semibold text-[#E6EEF0]">
                {stats.totalIncidents.toLocaleString('id-ID')}
              </div>
            </Panel>

            <Panel>
              <div className={CAP}>RATA-RATA WAKTU PUBLIKASI</div>
              <div className="mt-2 font-mono text-3xl font-semibold text-[#7EE2D6]">
                {stats.avgPublishTime}
              </div>
            </Panel>

            <Panel>
              <div className={CAP}>PERINGATAN AKTIF</div>
              <div className="mt-2 font-mono text-3xl font-semibold text-[#E6EEF0]">
                {stats.activeAlerts.toLocaleString('id-ID')}
              </div>
            </Panel>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
            <Panel>
              <div className={CAP}>KEJADIAN PER BULAN (12 BULAN TERAKHIR)</div>
              <div className="mt-4">
                <LineChart
                  data={stats.monthlySeries}
                  xKey="label"
                  yKey="value"
                  label="Kejadian"
                  color="#4FD1C5"
                  height={230}
                />
              </div>
            </Panel>

            <Panel>
              <div className={CAP}>PER TINGKAT KEPARAHAN</div>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                {[
                  { label: 'RENDAH', val: stats.severityCounts.Rendah ?? 0, color: 'text-[#7EE2D6]' },
                  { label: 'SEDANG', val: stats.severityCounts.Sedang ?? 0, color: 'text-[#FACC15]' },
                  { label: 'TINGGI', val: stats.severityCounts.Tinggi ?? 0, color: 'text-[#FF8A8A]' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between border-b border-[#23363D]/70 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-xs tracking-wider text-[#8FA5AB]">
                      {row.label}
                    </span>
                    <span className={`font-mono text-base font-semibold ${row.color}`}>
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel>
              <div className={CAP}>WILAYAH TERBANYAK</div>
              {stats.topRegions.length === 0 ? (
                <p className="mt-4 text-sm text-[#8FA5AB]">Belum ada data wilayah.</p>
              ) : (
                <div className="mt-4 flex flex-col gap-3 text-sm">
                  {stats.topRegions.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between border-b border-[#23363D]/70 pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <span className="font-medium text-[#E6EEF0]">{item.name}</span>
                      <span className="font-mono text-sm text-[#7EE2D6]">| {item.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel>
              <div className={CAP}>PER STATUS KEJADIAN</div>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                {stats.statusCounts.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between border-b border-[#23363D]/70 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
                      {item.name}
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#E6EEF0]">
                      {item.count}
                    </span>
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