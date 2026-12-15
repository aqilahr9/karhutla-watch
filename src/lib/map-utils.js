// Utilitas peta & tampilan (Anggota 4 - GIS). Tanpa dependensi server.

// Pusat dan batas Sulawesi Selatan (sama dengan validasi server: lat -8.0..-1.5, lon 116.5..123.5).
export const SULSEL_CENTER = [-3.8, 120.0];
export const SULSEL_BOUNDS = [
  [-8.0, 116.5],
  [-1.5, 123.5],
];

// Palet warna sesuai sistem desain Karhutla Watch
export const SEVERITY_COLORS = {
  Rendah: '#5BC48A',
  Sedang: '#E5B93C',
  Tinggi: '#FF5A4D',
};

export const LEVEL_COLORS = {
  Normal: '#5BC48A',
  Waspada: '#E5B93C',
  Siaga: '#F08A3C',
  Awas: '#FF5A4D',
};

export const ALERT_LEVEL_STYLES = {
  Awas: 'border-[#FF5A4D]/60 bg-[#FF5A4D]/10 text-[#FFD0CB]',
  Siaga: 'border-[#F08A3C]/60 bg-[#F08A3C]/10 text-[#FCD4B4]',
  Waspada: 'border-[#E5B93C]/60 bg-[#E5B93C]/10 text-[#F5E09B]',
  Normal: 'border-[#5BC48A]/40 bg-[#5BC48A]/10 text-[#B8EBD0]',
};

export const LEVEL_RANK = { Normal: 0, Waspada: 1, Siaga: 2, Awas: 3 };

// Peta publik: koordinat dibulatkan 2 desimal (~1 km) sesuai dokumen acuan 6.4.
export function roundCoord(value) {
  return Math.round(Number(value) * 100) / 100;
}

export function formatDate(value) {
  if (!value) return '-';
  // incident_date dikirim sebagai tengah malam UTC -> tampilkan sebagai tanggal kalender.
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return '-';
  return (
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Makassar',
    }).format(new Date(value)) + ' WITA'
  );
}

// Level kewaspadaan tiap wilayah = level tertinggi dari peringatan aktif (BR-12).
export function computeRegionLevels(regions, alerts) {
  const levels = new Map();
  for (const region of regions) {
    levels.set(region.id, { region, level: 'Normal', alerts: [] });
  }
  for (const alert of alerts) {
    const entry = levels.get(alert.region_id);
    if (!entry) continue;
    entry.alerts.push(alert);
    if ((LEVEL_RANK[alert.level] ?? 0) > (LEVEL_RANK[entry.level] ?? 0)) {
      entry.level = alert.level;
    }
  }
  return [...levels.values()].sort(
    (a, b) =>
      (LEVEL_RANK[b.level] ?? 0) - (LEVEL_RANK[a.level] ?? 0) ||
      a.region.name.localeCompare(b.region.name)
  );
}
