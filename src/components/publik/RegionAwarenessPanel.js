'use client';

import { useState } from 'react';
import { computeRegionLevels } from '@/lib/map-utils';
import { CAP, SERIF } from '@/components/admin/ui';
import { LevelBadge } from './Common';

// Panel kewaspadaan wilayah: level tertinggi dari peringatan aktif; default Normal (BR-12).
export default function RegionAwarenessPanel({ regions, alerts }) {
  const [showNormal, setShowNormal] = useState(false);

  const kabKota = regions.filter((r) => r.type !== 'provinsi');
  const entries = computeRegionLevels(kabKota, alerts);
  const elevated = entries.filter((e) => e.level !== 'Normal');
  const normal = entries.filter((e) => e.level === 'Normal');

  return (
    <section
      aria-label="Kewaspadaan wilayah"
      className="rounded-[10px] border border-[#23363D] bg-[#101D22] p-5"
    >
      <div className={CAP}>Status wilayah</div>
      <h2 className={`${SERIF} mt-1 text-2xl text-[#E6EEF0]`}>Kewaspadaan Wilayah</h2>
      <p className="mt-1.5 text-xs text-[#8FA5AB]">
        {elevated.length} dari {entries.length} kabupaten/kota berstatus Waspada atau Siaga.
      </p>

      {elevated.length > 0 && (
        <ul className="mt-4 divide-y divide-[#23363D]">
          {elevated.map(({ region, level }) => (
            <li key={region.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <span className="text-[#E6EEF0]">{region.name}</span>
              <LevelBadge level={level} />
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setShowNormal((v) => !v)}
        aria-expanded={showNormal}
        className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#7EE2D6] underline underline-offset-4 hover:text-[#4FD1C5] cursor-pointer"
      >
        {showNormal ? 'Sembunyikan' : 'Tampilkan'} wilayah berstatus Normal ({normal.length})
      </button>

      {showNormal && (
        <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
          {normal.map(({ region }) => (
            <li
              key={region.id}
              className="flex items-center justify-between gap-2 rounded-[8px] border border-[#23363D] bg-[#0B1418] px-2.5 py-1.5"
            >
              <span className="text-[#E6EEF0]">{region.name}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#5BC48A]">Normal</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
