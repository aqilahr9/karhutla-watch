'use client';

import Link from 'next/link';
import KarhutlaMap from '@/components/map/MapLoader';
import MapLegend from '@/components/map/MapLegend';
import { useFetch } from '@/lib/use-fetch';
import { CAP, Panel, SERIF } from '@/components/admin/ui';
import AlertBanner from './AlertBanner';
import RegionAwarenessPanel from './RegionAwarenessPanel';
import IncidentCard from './IncidentCard';
import { ErrorBox, LoadingBox } from './Common';

export default function PublicHome() {
  const alerts = useFetch('/api/public/alerts');
  const regions = useFetch('/api/public/regions');
  const incidents = useFetch('/api/public/incidents?limit=100');

  const incidentList = incidents.data?.data ?? [];
  const latest = incidentList.slice(0, 4);

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <div className={CAP}>Pemantauan publik · Sulawesi Selatan</div>
        <h1 className={`${SERIF} text-4xl leading-tight sm:text-5xl text-[#E6EEF0]`}>
          Informasi Kebakaran Hutan dan Lahan
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#8FA5AB]">
          KARHUTLA WATCH menyajikan kejadian dan peringatan kebakaran hutan dan lahan di Sulawesi
          Selatan yang telah diverifikasi dan dipublikasikan petugas. Titik koordinat pada peta
          dibulatkan agar tidak menunjukkan lokasi persis.
        </p>
      </section>

      <section aria-labelledby="h-peringatan" className="space-y-3">
        <h2 id="h-peringatan" className={CAP}>Peringatan Aktif</h2>
        {alerts.loading && <LoadingBox />}
        {alerts.error && <ErrorBox error={alerts.error} />}
        {alerts.data && <AlertBanner alerts={alerts.data.data} />}
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel className="space-y-3 lg:col-span-2">
          <h2 id="h-peta" className={CAP}>Peta Kejadian Terpublikasi</h2>
          {incidents.loading && <LoadingBox>Memuat data peta…</LoadingBox>}
          {incidents.error && <ErrorBox error={incidents.error} />}
          {incidents.data && (
            <>
              <div className="overflow-hidden rounded-[8px] border border-[#23363D]">
                <KarhutlaMap
                  mode="public"
                  incidents={incidentList}
                  height="26rem"
                  incidentHref={(i) => `/publik/kejadian/${i.id}`}
                />
              </div>
              <MapLegend />
              <p className="text-xs text-[#8FA5AB]">
                {incidents.data.total} kejadian terpublikasi. Hanya kejadian yang telah diverifikasi
                dan dipublikasikan yang tampil; hotspot mentah tidak ditampilkan.
              </p>
            </>
          )}
        </Panel>

        <div>
          {(regions.loading || alerts.loading) && <LoadingBox />}
          {regions.error && <ErrorBox error={regions.error} />}
          {regions.data && alerts.data && (
            <RegionAwarenessPanel regions={regions.data.data} alerts={alerts.data.data} />
          )}
        </div>
      </div>

      <section aria-labelledby="h-terbaru" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 id="h-terbaru" className={`${SERIF} text-3xl text-[#E6EEF0]`}>Kejadian Terbaru</h2>
          <Link
            href="/publik/kejadian"
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7EE2D6] underline underline-offset-4 hover:text-[#4FD1C5]"
          >
            Lihat semua
          </Link>
        </div>
        {incidents.data && latest.length === 0 && (
          <p className="text-sm text-[#8FA5AB]">Belum ada kejadian yang dipublikasikan.</p>
        )}
        <ul className="grid gap-4 sm:grid-cols-2">
          {latest.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </ul>
      </section>
    </div>
  );
}
