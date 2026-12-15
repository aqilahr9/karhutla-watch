// Komponen dan kelas UI bersama untuk Karhutla Watch (tema gelap flat, Figma design system).

export const SERIF = 'font-serif';
export const CAP = 'font-mono text-[11px] uppercase tracking-[0.08em] text-[#8FA5AB]';
export const INPUT =
  'h-[44px] min-h-[44px] w-full rounded-[8px] border border-[#23363D] bg-[#0B1418] px-3.5 text-sm text-[#E6EEF0] placeholder:text-[#5E757B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4FD1C5] disabled:opacity-50';
export const BTN =
  'inline-flex h-[44px] min-h-[44px] items-center justify-center rounded-[8px] bg-[#4FD1C5] px-4 text-sm font-semibold text-[#0B1418] hover:bg-[#7EE2D6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4FD1C5] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer';
export const BTN_OUTLINE =
  'inline-flex h-[44px] min-h-[44px] items-center justify-center rounded-[8px] border border-[#23363D] bg-transparent px-4 text-sm font-medium text-[#7EE2D6] hover:border-[#4FD1C5] hover:bg-[#17302F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4FD1C5] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer';
export const BTN_DANGER =
  'inline-flex h-[44px] min-h-[44px] items-center justify-center rounded-[8px] border border-[#FF5A4D]/60 bg-[#FF5A4D] px-4 text-sm font-semibold text-[#0B1418] hover:bg-[#FF7468] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A4D] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer';

export function PageHead({ kicker, title, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className={CAP}>{kicker}</div>
        <h1 className={`${SERIF} text-4xl leading-tight sm:text-5xl text-[#E6EEF0]`}>{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, children, className = '' }) {
  return (
    <section className={`min-w-0 rounded-[10px] border border-[#23363D] bg-[#101D22] p-4 sm:p-5 ${className}`}>
      {title && <h2 className={`${CAP} mb-3.5 font-medium`}>{title}</h2>}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-[10px] border border-[#23363D] bg-[#101D22] p-4 sm:p-5">
      <div className={CAP}>{label}</div>
      <div className={`${SERIF} mt-1 text-5xl leading-none sm:text-6xl text-[#E6EEF0]`}>{value}</div>
      {hint && <div className="mt-1.5 text-xs text-[#8FA5AB]">{hint}</div>}
    </div>
  );
}

const NOTICE = {
  error: 'border-[#FF5A4D]/50 bg-[#FF5A4D]/10 text-[#FFD0CB]',
  info: 'border-[#23363D] bg-[#4FD1C5]/10 text-[#CFF6F1]',
  success: 'border-[#5BC48A]/50 bg-[#5BC48A]/10 text-[#CFF3DF]',
};
export function Notice({ kind = 'info', children }) {
  return (
    <div className={`rounded-[8px] border p-3.5 text-sm ${NOTICE[kind]}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

export function Loading({ children = 'Memuat data…' }) {
  return <p className="text-sm text-[#8FA5AB]" role="status">{children}</p>;
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`flex min-w-0 flex-1 flex-col gap-1.5 ${className}`}>
      <span className={CAP}>{label}</span>
      {children}
      {hint && <span className="text-xs normal-case text-[#8FA5AB]">{hint}</span>}
    </label>
  );
}

const LEVEL_MAP = {
  NORMAL: { n: 1, c: '#5BC48A', shape: 'circle', label: 'Normal' },
  WASPADA: { n: 2, c: '#E5B93C', shape: 'diamond', label: 'Waspada' },
  SIAGA: { n: 3, c: '#F08A3C', shape: 'triangle', label: 'Siaga' },
  AWAS: { n: 4, c: '#FF5A4D', shape: 'hexagon', label: 'Awas' },
};

// LevelMeter (4 varian, meter 4 batang) sesuai desain Figma
export function LevelMeter({ level = 'Normal', showLabel = true }) {
  const key = String(level).toUpperCase();
  const cfg = LEVEL_MAP[key] ?? LEVEL_MAP.NORMAL;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <b
            key={i}
            className="block w-[5px] rounded-[1px]"
            style={{ height: 5 + i * 3, background: i <= cfg.n ? cfg.c : '#23363D' }}
          />
        ))}
      </span>
      {showLabel && (
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em]" style={{ color: cfg.c }}>
          {cfg.label}
        </span>
      )}
    </span>
  );
}

// LevelMarker (4 bentuk di peta: lingkaran, belah ketupat, segitiga, heksagon)
export function LevelMarker({ level = 'Normal', size = 14 }) {
  const key = String(level).toUpperCase();
  const cfg = LEVEL_MAP[key] ?? LEVEL_MAP.NORMAL;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block shrink-0" aria-hidden="true">
      {cfg.shape === 'circle' && <circle cx="12" cy="12" r="7" fill={cfg.c} stroke="#0B1418" strokeWidth="2" />}
      {cfg.shape === 'diamond' && <polygon points="12,3 21,12 12,21 3,12" fill={cfg.c} stroke="#0B1418" strokeWidth="2" />}
      {cfg.shape === 'triangle' && <polygon points="12,3 22,20 2,20" fill={cfg.c} stroke="#0B1418" strokeWidth="2" />}
      {cfg.shape === 'hexagon' && <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill={cfg.c} stroke="#0B1418" strokeWidth="2" />}
    </svg>
  );
}

const SEV = {
  Rendah: { n: 1, c: '#5BC48A' },
  Sedang: { n: 2, c: '#E5B93C' },
  Tinggi: { n: 3, c: '#FF5A4D' },
};
// Meter keparahan kejadian (Rendah/Sedang/Tinggi)
export function SeverityMeter({ severity }) {
  const s = SEV[severity] ?? { n: 0, c: '#23363D' };
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <b key={i} className="block w-[5px] rounded-[1px]" style={{ height: 6 + i * 4, background: i <= s.n ? s.c : '#23363D' }} />
        ))}
      </span>
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em]" style={{ color: s.c }}>
        {severity}
      </span>
    </span>
  );
}

// Segmented untuk pilihan level / keparahan
export function Segmented({ options, value, onChange }) {
  return (
    <div className="grid gap-2 rounded-[8px] border border-[#23363D] bg-[#0B1418] p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt)}
            className={`h-[36px] rounded-[6px] font-mono text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
              active
                ? 'border border-[#4FD1C5] bg-[#17302F] text-[#7EE2D6]'
                : 'border border-transparent text-[#8FA5AB] hover:text-[#E6EEF0]'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

const STATUS = {
  Draf: 'border-dashed border-[#6B8288] text-[#8FA5AB]',
  Dilaporkan: 'border-dashed border-[#6B8288] text-[#8FA5AB]',
  Terverifikasi: 'border-[#4FD1C5] text-[#7EE2D6]',
  Diverifikasi: 'border-[#4FD1C5] text-[#7EE2D6]',
  'Dalam Penanganan': 'border-[#E5B93C] bg-[#E5B93C]/10 text-[#E5B93C]',
  Dipublikasi: 'border-[#4FD1C5] bg-[#4FD1C5] text-[#0B1418] font-medium',
  Selesai: 'border-[#5BC48A] bg-[#5BC48A]/15 text-[#5BC48A]',
  Ditolak: 'border-[#FF5A4D] bg-[#FF5A4D]/10 text-[#FF5A4D]',
};
export function StatusChip({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-3 py-0.5 font-mono text-[11px] tracking-[0.04em] ${STATUS[status] ?? STATUS.Dilaporkan}`}>
      {status}
    </span>
  );
}

const LEVEL_CHIP = {
  Normal: 'border-[#5BC48A] bg-[#5BC48A]/10 text-[#5BC48A]',
  Waspada: 'border-[#E5B93C] bg-[#E5B93C]/10 text-[#E5B93C]',
  Siaga: 'border-[#F08A3C] bg-[#F08A3C]/10 text-[#F08A3C]',
  Awas: 'border-[#FF5A4D] bg-[#FF5A4D]/15 text-[#FF5A4D]',
};
export function AlertLevelChip({ level }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] ${LEVEL_CHIP[level] ?? LEVEL_CHIP.Normal}`}>
      {level}
    </span>
  );
}

export function SimBadge() {
  return null;
}

export function BarRow({ label, value, max, color = '#4FD1C5' }) {
  return (
    <div className="my-2.5 flex items-center gap-3">
      <span className={`${CAP} w-28 flex-none truncate`} title={label}>{label}</span>
      <div className="h-2.5 flex-1 rounded-full bg-[#0B1418] border border-[#23363D]">
        <div className="h-full rounded-full" style={{ width: `${max ? (value / max) * 100 : 0}%`, background: color }} />
      </div>
      <span className="w-8 text-right font-mono text-xs text-[#E6EEF0]">{value}</span>
    </div>
  );
}

export function Pager({ offset, limit, total, onChange }) {
  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + limit, total);
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <span className={CAP}>Menampilkan {from}–{to} dari {total}</span>
      <div className="flex gap-2">
        <button className={BTN_OUTLINE} disabled={offset <= 0} onClick={() => onChange(Math.max(0, offset - limit))}>Sebelumnya</button>
        <button className={BTN_OUTLINE} disabled={offset + limit >= total} onClick={() => onChange(offset + limit)}>Berikutnya</button>
      </div>
    </div>
  );
}
