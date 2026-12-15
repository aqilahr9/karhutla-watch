import { SEVERITY_COLORS } from '@/lib/map-utils';
import { LevelMarker } from '@/components/admin/ui';

const SEV_TO_LEVEL = {
  Rendah: 'Normal',
  Sedang: 'Waspada',
  Tinggi: 'Awas',
};

export default function MapLegend({ showHotspot = false }) {
  return (
    <ul
      className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[8px] border border-[#23363D] bg-[#0B1418] px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8FA5AB]"
      aria-label="Legenda peta"
    >
      {Object.entries(SEVERITY_COLORS).map(([label]) => (
        <li key={label} className="flex items-center gap-2">
          <LevelMarker level={SEV_TO_LEVEL[label] || 'Normal'} size={13} />
          <span>Kejadian · {label}</span>
        </li>
      ))}
      {showHotspot && (
        <li className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-full border-2 border-dashed border-[#F08A3C] bg-[#F08A3C]/30"
            aria-hidden="true"
          />
          <span>Hotspot</span>
        </li>
      )}
    </ul>
  );
}
