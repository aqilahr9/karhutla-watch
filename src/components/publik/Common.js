import { AlertLevelChip, SeverityMeter, StatusChip } from '@/components/admin/ui';

export function SimulationBadge() {
  return null;
}

export function LevelBadge({ level }) {
  return <AlertLevelChip level={level} />;
}

export function SeverityBadge({ severity }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[#23363D] bg-[#0B1418] px-2.5 py-0.5">
      <SeverityMeter severity={severity} />
    </span>
  );
}

export function StatusBadge({ status }) {
  return <StatusChip status={status} />;
}

export function LoadingBox({ children = 'Memuat data…' }) {
  return (
    <div className="rounded-[10px] border border-[#23363D] bg-[#101D22] p-4 text-sm text-[#8FA5AB]" role="status">
      {children}
    </div>
  );
}

export function ErrorBox({ error }) {
  return (
    <div className="rounded-[10px] border border-[#FF5A4D]/50 bg-[#FF5A4D]/10 p-4 text-sm text-[#FFD0CB]" role="alert">
      {error?.message || 'Terjadi kesalahan.'}
    </div>
  );
}

export function EmptyBox({ children }) {
  return (
    <div className="rounded-[10px] border border-dashed border-[#23363D] bg-[#101D22] p-6 text-center text-sm text-[#8FA5AB]">
      {children}
    </div>
  );
}
