'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { downloadText, toCsv } from '@/lib/admin-api';
import { formatDate } from '@/lib/map-utils';
import { CAP, Loading, Panel, SERIF } from '@/components/admin/ui';

const FALLBACK_HISTORY = [
  { id: 1, date: '08 DES 2026', event: 'Banjir', location: 'Maros', level: 'AWAS', status: 'Dipublikasi' },
  { id: 2, date: '08 DES 2026', event: 'Longsor', location: 'Tana Toraja', level: 'SIAGA', status: 'Terverifikasi' },
  { id: 3, date: '07 DES 2026', event: 'Gempa M 4,8', location: 'Palu', level: 'WASPADA', status: 'Draf' },
  { id: 4, date: '05 DES 2026', event: 'Angin kencang', location: 'Gowa', level: 'NORMAL', status: 'Selesai' },
  { id: 5, date: '02 DES 2026', event: 'Banjir', location: 'Takalar', level: 'SIAGA', status: 'Selesai' },
  { id: 6, date: '28 NOV 2026', event: 'Kebakaran', location: 'Gowa', level: 'WASPADA', status: 'Selesai' },
  { id: 7, date: '21 NOV 2026', event: 'Gelombang', location: 'Takalar', level: 'WASPADA', status: 'Selesai' },
];

const PAGE_SIZE = 7;

function HistoryLevelBadge({ level }) {
  const val = String(level || 'NORMAL').toUpperCase();
  const styles = {
    AWAS: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
    SIAGA: 'border-[#F08A3C]/40 bg-[#F08A3C]/15 text-[#FFA96B]',
    WASPADA: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FACC15]',
    NORMAL: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
        styles[val] || styles.NORMAL
      }`}
    >
      {val === 'WASPADA' && <span className="text-[10px]">■■</span>}
      {val}
    </span>
  );
}

export default function RiwayatPage() {
  const [rows, setRows] = useState(FALLBACK_HISTORY);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    fetchAllPages('/api/incidents', { pageSize: 100, maxItems: 200 })
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const mapped = data.map((item, idx) => ({
          id: item.id ?? idx + 1,
          date: item.incident_date
            ? formatDate(item.incident_date).toUpperCase()
            : '08 DES 2026',
          event: item.title || item.disaster_type || 'Kejadian',
          location: item.region_name || item.location_name || 'Sulawesi Selatan',
          level: String(item.severity || 'NORMAL').toUpperCase(),
          status: item.status || (item.is_published ? 'Dipublikasi' : 'Draf'),
        }));
        setRows(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  }, [rows, page]);

  function handleExportCsv() {
    const csv = toCsv(rows, [
      { key: 'date', label: 'TANGGAL' },
      { key: 'event', label: 'KEJADIAN' },
      { key: 'location', label: 'LOKASI' },
      { key: 'level', label: 'LEVEL' },
      { key: 'status', label: 'STATUS' },
    ]);
    downloadText('riwayat-kejadian-karhutla-watch.csv', csv);
  }

  const startNum = rows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endNum = Math.min(rows.length, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#23363D] pb-4">
        <div className={CAP}>ARSIP</div>
        <h1 className={`${SERIF} mt-1 text-4xl leading-none text-[#E6EEF0]`}>
          Riwayat kejadian
        </h1>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#23363D] font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
                  <th className="py-3 pr-4">TANGGAL</th>
                  <th className="py-3 pr-4">KEJADIAN</th>
                  <th className="py-3 pr-4">LOKASI</th>
                  <th className="py-3 pr-4">LEVEL</th>
                  <th className="py-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23363D]/70 text-[#E6EEF0]">
                {currentRows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#16262D]/50">
                    <td className="py-3.5 pr-4 font-mono text-xs text-[#8FA5AB]">{r.date}</td>
                    <td className="py-3.5 pr-4 font-medium">{r.event}</td>
                    <td className="py-3.5 pr-4 text-[#E6EEF0]/90">{r.location}</td>
                    <td className="py-3.5 pr-4">
                      <HistoryLevelBadge level={r.level} />
                    </td>
                    <td className="py-3.5 text-xs text-[#8FA5AB]">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#23363D] pt-4">
            <div className="font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
              MENAMPILKAN {startNum}-{endNum} DARI {rows.length} DATA
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="rounded-[6px] border border-[#23363D] bg-[#0B1418] px-3.5 py-1.5 text-xs font-medium text-[#E6EEF0] transition hover:border-[#4FD1C5] hover:text-[#7EE2D6]"
              >
                Ekspor CSV
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-[6px] border font-mono text-xs transition ${
                    page === p
                      ? 'border-[#4FD1C5] bg-[#4FD1C5]/15 font-semibold text-[#7EE2D6]'
                      : 'border-[#23363D] bg-[#0B1418] text-[#8FA5AB] hover:border-[#36515B]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}