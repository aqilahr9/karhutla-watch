'use client';

import { useEffect, useState } from 'react';
import { fetchAllPages } from '@/lib/api-client';
import { CAP, Loading, Notice, Panel, SERIF } from '@/components/admin/ui';

const FALLBACK_ALERTS = [
  {
    id: 'a-1',
    level: 'AWAS',
    title: 'Banjir di Maros bagian hilir',
    regions: 'MANDAI, MARUSU, LAU, TURIKALE',
    message: 'Jauhi bantaran sungai, siapkan tas darurat, ikuti arahan petugas.',
    validUntil: 'BERLAKU S.D. 08 DES 18.00',
    status: 'Aktif',
  },
  {
    id: 'a-2',
    level: 'SIAGA',
    title: "Potensi longsor di lereng Sa'dan",
    regions: "SA'DAN, RANTETAYO",
    message: 'Hindari lereng curam saat hujan, siaga bila retakan tanah muncul.',
    validUntil: 'BERLAKU S.D. 09 DES 06.00',
    status: 'Aktif',
  },
  {
    id: 'a-3',
    level: 'WASPADA',
    title: 'Gelombang tinggi di pesisir Takalar',
    regions: 'MANGARABOMBANG',
    message: 'Nelayan kecil disarankan menunda melaut.',
    validUntil: 'BERLAKU S.D. 08 DES 21.00',
    status: 'Berakhir',
  },
];

function AlertLevelTag({ level }) {
  const val = String(level || 'WASPADA').toUpperCase();
  const styles = {
    AWAS: 'border-[#F05252]/40 bg-[#F05252]/15 text-[#FF8A8A]',
    SIAGA: 'border-[#F08A3C]/40 bg-[#F08A3C]/15 text-[#FFA96B]',
    WASPADA: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FACC15]',
    NORMAL: 'border-[#4FD1C5]/35 bg-[#4FD1C5]/10 text-[#7EE2D6]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider uppercase ${
        styles[val] || styles.WASPADA
      }`}
    >
      {val === 'WASPADA' && <span className="text-[10px]">■■</span>}
      {val}
    </span>
  );
}

export default function PeringatanPage() {
  const [alerts, setAlerts] = useState(FALLBACK_ALERTS);
  const [loading, setLoading] = useState(true);
  const [delivery, setDelivery] = useState({
    sent: 1240,
    read: 812,
    failed: 6,
  });
  const [simInfo, setSimInfo] = useState('');

  useEffect(() => {
    let active = true;
    fetchAllPages('/api/alerts', { pageSize: 100, maxItems: 100 })
      .catch(() => fetchAllPages('/api/public/alerts', { pageSize: 100, maxItems: 100 }))
      .then((rows) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        const mapped = rows.map((r, i) => ({
          id: r.id ?? `alert-${i}`,
          level: String(r.alert_level || r.severity || 'WASPADA').toUpperCase(),
          title: r.title || r.headline || `Peringatan #${i + 1}`,
          regions: String(r.affected_regions || r.region_name || 'SULAWESI SELATAN').toUpperCase(),
          message: r.message || r.description || 'Ikuti arahan petugas dan pantau informasi resmi.',
          validUntil: r.valid_until
            ? `BERLAKU S.D. ${String(r.valid_until).toUpperCase()}`
            : 'BERLAKU S.D. 08 DES 18.00',
          status: r.is_active === false ? 'Berakhir' : 'Aktif',
        }));
        setAlerts(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleRetryFailed() {
    if (delivery.failed <= 0) {
      setSimInfo('Tidak ada notifikasi gagal untuk dikirim ulang.');
      return;
    }
    const retryCount = delivery.failed;
    setDelivery((prev) => ({
      sent: prev.sent + retryCount,
      read: prev.read,
      failed: 0,
    }));
    setSimInfo(`Simulasi pengiriman ulang berhasil untuk ${retryCount} notifikasi gagal.`);
  }

  const activeCount = alerts.filter((a) => a.status === 'Aktif').length;
  const expiredCount = alerts.filter((a) => a.status !== 'Aktif').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#23363D] pb-4">
        <div className={CAP}>SIARAN RESMI</div>
        <h1 className={`${SERIF} mt-1 text-4xl leading-none text-[#E6EEF0]`}>
          Informasi peringatan
        </h1>
      </div>

      {simInfo && <Notice kind="info">{simInfo}</Notice>}

      {loading ? (
        <Loading />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="flex flex-col gap-4">
            {alerts.map((item) => (
              <Panel key={item.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <AlertLevelTag level={item.level} />
                  <span className="font-mono text-[11px] tracking-wider text-[#8FA5AB] uppercase">
                    {item.validUntil}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#E6EEF0]">{item.title}</h2>

                <p className="mt-2 font-mono text-[11px] tracking-wider text-[#8FA5AB] uppercase">
                  WILAYAH TERDAMPAK: {item.regions}
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#E6EEF0]/90">
                  {item.message}
                </p>
              </Panel>
            ))}
          </div>

          <Panel>
            <div className={CAP}>PENGIRIMAN NOTIFIKASI (SIMULASI)</div>

            <div className="mt-4 flex items-center gap-3 font-mono text-xs">
              <span className="rounded bg-[#4FD1C5]/15 px-2.5 py-1 font-semibold text-[#7EE2D6]">
                {activeCount} Aktif
              </span>
              <span className="rounded bg-[#23363D] px-2.5 py-1 text-[#8FA5AB]">
                {expiredCount} Berakhir
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#23363D] py-4">
              <div>
                <div className="font-mono text-[10px] tracking-wider text-[#8FA5AB] uppercase">
                  TERKIRIM
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#E6EEF0]">
                  {delivery.sent.toLocaleString('id-ID')}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-wider text-[#8FA5AB] uppercase">
                  DIBACA
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#7EE2D6]">
                  {delivery.read.toLocaleString('id-ID')}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-wider text-[#8FA5AB] uppercase">
                  GAGAL
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#FFA96B]">
                  {delivery.failed.toLocaleString('id-ID')}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={handleRetryFailed}
                className="w-full rounded-[6px] border border-[#23363D] bg-[#0B1418] px-4 py-2.5 text-sm font-medium text-[#E6EEF0] transition hover:border-[#4FD1C5] hover:text-[#7EE2D6]"
              >
                Kirim ulang yang gagal
              </button>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}