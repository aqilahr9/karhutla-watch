import Link from 'next/link';
import { formatDate } from '@/lib/map-utils';
import { CAP, SERIF } from '@/components/admin/ui';
import { SeverityBadge, SimulationBadge, StatusBadge } from './Common';

export default function IncidentCard({ incident }) {
  return (
    <li>
      <Link
        href={`/publik/kejadian/${incident.id}`}
        className="block rounded-[10px] border border-[#23363D] bg-[#101D22] p-5 transition-colors hover:border-[#4FD1C5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4FD1C5]"
      >
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          {incident.is_simulation && <SimulationBadge />}
        </div>
        <h3 className={`${SERIF} mt-3 text-2xl leading-snug text-[#E6EEF0]`}>{incident.title}</h3>
        <p className={`${CAP} mt-1.5`}>
          {incident.location_name} · {incident.region_name} · {formatDate(incident.incident_date)}
        </p>
        {incident.public_summary && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#8FA5AB]">
            {incident.public_summary}
          </p>
        )}
      </Link>
    </li>
  );
}
