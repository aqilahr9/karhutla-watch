'use client';

import { use } from 'react';
import Link from 'next/link';
import KarhutlaMap from '@/components/map/MapLoader';
import MapLegend from '@/components/map/MapLegend';
import { useFetch } from '@/lib/use-fetch';
import { formatDate, formatDateTime, roundCoord } from '@/lib/map-utils';
import { CAP, Panel, SERIF } from '@/components/admin/ui';
import { EmptyBox, ErrorBox, LoadingBox, SeverityBadge, SimulationBadge, StatusBadge } from './Common';

export default function IncidentDetail({ params }) {
  const { id } = use(params);
  const { data, error, loading } = useFetch(`/api/public/incidents/${encodeURIComponent(id)}`);

  return (
    <div className="space-y-6">
      <Link
        href="/publik/kejadian"
        className="inline-block font-mono text-[11px] uppercase tracking-[0.08em] text-[#7EE2D6] underline underline-offset-4 hover:text-[#4FD1C5]"
      >
        ← Kembali ke daftar
      </Link>

      {loading && <LoadingBox />}

      {error && error.status === 404 && (
        <EmptyBox>Kejadian tidak ditemukan atau tidak dipublikasikan.</EmptyBox>
      )}
      {error && error.status !== 404 && <ErrorBox error={error} />}

      {data && (
        <article className="space-y-5">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={data.data.severity} />
              <StatusBadge status={data.data.status} />
              {data.data.is_simulation && <SimulationBadge />}
            </div>
            <h1 className={`${SERIF} text-4xl leading-tight sm:text-5xl text-[#E6EEF0]`}>
              {data.data.title}
            </h1>
          </header>

          <Panel title="Lembar data">
            <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className={CAP}>Lokasi</dt>
                <dd className="mt-1 text-[#E6EEF0]">{data.data.location_name}</dd>
              </div>
              <div>
                <dt className={CAP}>Wilayah</dt>
                <dd className="mt-1 text-[#E6EEF0]">{data.data.region_name}</dd>
              </div>
              <div>
                <dt className={CAP}>Tanggal kejadian</dt>
                <dd className="mt-1 text-[#E6EEF0]">{formatDate(data.data.incident_date)}</dd>
              </div>
              <div>
                <dt className={CAP}>Dipublikasikan</dt>
                <dd className="mt-1 text-[#E6EEF0]">{formatDateTime(data.data.published_at)}</dd>
              </div>
              <div>
                <dt className={CAP}>Koordinat (dibulatkan)</dt>
                <dd className="mt-1 font-mono text-xs text-[#7EE2D6]">
                  {roundCoord(data.data.latitude)}, {roundCoord(data.data.longitude)}
                </dd>
              </div>
              <div>
                <dt className={CAP}>Jenis</dt>
                <dd className="mt-1 text-[#E6EEF0]">{data.data.disaster_type}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Ringkasan">
            <p className="text-sm leading-relaxed text-[#E6EEF0]/90">
              {data.data.public_summary || 'Belum ada ringkasan publik untuk kejadian ini.'}
            </p>
          </Panel>

          <Panel title="Lokasi pada Peta" className="space-y-3">
            <div className="overflow-hidden rounded-[8px] border border-[#23363D]">
              <KarhutlaMap mode="public" incidents={[data.data]} height="20rem" />
            </div>
            <MapLegend />
          </Panel>
        </article>
      )}
    </div>
  );
}
