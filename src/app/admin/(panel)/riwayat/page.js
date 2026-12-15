'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { downloadText, toCsv } from '@/lib/admin-api';
import { formatDate } from '@/lib/map-utils';
import { CAP, Loading, Notice, Panel, SERIF, StatusChip } from '@/components/admin/ui';

const PAGE_SIZE = 7;

function HistoryLevelBadge({ level }) {
  const val = String(level || 'Rendah').toUpperCase();
  const styles = {
    TINGGI: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
    AWAS: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
    SEDANG: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FACC15]',
    WASPADA: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FACC15]',
    RENDAH: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
    NORMAL: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
        styles[val] || styles.RENDAH
      }`}
    >
      {val}
    </span>
  );
}

export default function RiwayatPage() {
  const [state, setState] = useState({ loading: true, rows: [], error: '' });
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;

    fetchAllPages('/api/incidents', { pageSize: 100, maxItems: 500 })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        const mapped = list.map((item) => ({
          id: item.id,
          date: item.incident_date ? formatDate(item.incident_date).toUpperCase() : '-',
          event: item.title || item.disaster_type || 'Kejadian',
          location: item.region_name || item.location_name || '-',
          level: item.severity || 'Rendah',
          status: item.status || 'Dilaporkan',
          isPublished: Boolean(item.is_published),
        }));
        setState({ loading: false, rows: mapped, error: '' });
      })
      .catch((err) => {
        if (!active) return;
        setState({ loading: false, rows: [], error: err?.message || 'Gagal memuat riwayat kejadian.' });
      });

    return () => {
      active = false;
    };
  }, []);

  const { loading, rows, error } = state;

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
      { key: 'level', label: 'KEPARAHAN' },
      { key: 'status', label: 'STATUS' },
    ]);
    downloadText('riwayat-kejadian-karhutla-watch.csv', csv);
  }

  const startNum = rows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endNum = Math.min(rows.length, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className={CAP}>ARSIP</div>
          <h1 className={`${SERIF} mt-1 text-4xl leading-none text-[#E6EEF0]`}>
            Riwayat kejadian
          </h1>
        </div>
        <Link
          href="/admin/kejadian"
          className="rounded-[6px] bg-[#4FD1C5] px-4 py-2 text-sm font-medium text-[#0B1418] transition hover:bg-[#63DDD1]"
        >
          + Catat kejadian
        </Link>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {loading ? (
        <Loading />
      ) : !error && rows.length === 0 ? (
        <Panel>
          <p className="text-sm text-[#8FA5AB]">Belum ada data kejadian tercatat di database.</p>
        </Panel>
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#23363D] font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
                  <th className="py-3 pr-4">TANGGAL</th>
                  <th className="py-3 pr-4">KEJADIAN</th>
                  <th className="py-3 pr-4">WILAYAH</th>
                  <th className="py-3 pr-4">KEPARAHAN</th>
                  <th className="py-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23363D]/70 text-[#E6EEF0]">
                {currentRows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#16262D]/50">
                    <td className="py-3.5 pr-4 font-mono text-xs text-[#8FA5AB]">{r.date}</td>
                    <td className="py-3.5 pr-4 font-medium">
                      <Link
                        href={`/admin/kejadian/${r.id}`}
                        className="text-[#E6EEF0] underline-offset-4 hover:text-[#7EE2D6] hover:underline"
                      >
                        {r.event}
                      </Link>
                    </td>
                    <td className="py-3.5 pr-4 text-[#E6EEF0]/90">{r.location}</td>
                    <td className="py-3.5 pr-4">
                      <HistoryLevelBadge level={r.level} />
                    </td>
                    <td className="py-3.5 text-xs">
                      <StatusChip status={r.status} />
                    </td>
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
                disabled={rows.length === 0}
                className="rounded-[6px] border border-[#23363D] bg-[#0B1418] px-3.5 py-1.5 text-xs font-medium text-[#E6EEF0] transition hover:border-[#4FD1C5] hover:text-[#7EE2D6] disabled:opacity-40"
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