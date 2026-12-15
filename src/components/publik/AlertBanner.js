'use client';

import { ALERT_LEVEL_STYLES, formatDateTime } from '@/lib/map-utils';
import { CAP, LevelMeter, SERIF } from '@/components/admin/ui';
import { SimulationBadge } from './Common';

// Banner peringatan aktif untuk pengunjung publik (BR-11, BR-13).
export default function AlertBanner({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div
        className={`rounded-[10px] border p-4 text-sm ${ALERT_LEVEL_STYLES.Normal}`}
        role="status"
      >
        <strong className="font-semibold text-[#5BC48A]">Tidak ada peringatan aktif.</strong>{' '}
        <span className="text-[#E6EEF0]">Seluruh wilayah berstatus Normal.</span>
      </div>
    );
  }

  return (
    <section aria-label="Peringatan aktif" className="space-y-3">
      {alerts.map((alert) => (
        <article
          key={alert.id}
          className={`rounded-[10px] border p-5 ${ALERT_LEVEL_STYLES[alert.level] ?? ALERT_LEVEL_STYLES.Normal}`}
          role="alert"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <LevelMeter level={alert.level} />
              <span className={CAP}>{alert.region_name}</span>
              {alert.is_simulation && <SimulationBadge />}
            </div>
            <span className={CAP}>Berlaku hingga {formatDateTime(alert.end_at)}</span>
          </div>
          <h3 className={`${SERIF} mt-2.5 text-2xl leading-snug text-[#E6EEF0]`}>{alert.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#E6EEF0]/90">{alert.message}</p>
        </article>
      ))}
    </section>
  );
}
