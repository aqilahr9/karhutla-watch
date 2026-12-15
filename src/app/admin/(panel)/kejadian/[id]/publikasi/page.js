'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BTN, BTN_OUTLINE, CAP, Notice, Panel, SERIF } from '@/components/admin/ui';

const CHECKLIST_ITEMS = [
  { id: 'sensor', label: 'Lokasi sesuai data sensor' },
  { id: 'risk', label: 'Level risiko ditinjau petugas' },
  { id: 'message', label: 'Pesan peringatan disetujui' },
  { id: 'region', label: 'Wilayah terdampak ditetapkan' },
];

export default function StatusPublikasiPage() {
  const params = useParams();
  const incidentId = params?.id || '1';

  const [checked, setChecked] = useState({
    sensor: true,
    risk: true,
    message: true,
    region: true,
  });
  const [verified, setVerified] = useState(false);
  const [published, setPublished] = useState(false);
  const [targetRegion, setTargetRegion] = useState('Maros Hilir (Mandai, Marusu, Lau, Turikale)');
  const [channels, setChannels] = useState({
    push: true,
    sms: true,
    email: false,
  });
  const [previewText, setPreviewText] = useState(
    'Awas: banjir di Maros hilir. Jauhi bantaran sungai dan ikuti arahan petugas.'
  );
  const [publishedNotice, setPublishedNotice] = useState('');

  function toggleCheck(key) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleChannel(key) {
    setChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handlePublish() {
    setVerified(true);
    setPublished(true);
    const activeChannels = Object.entries(channels)
      .filter(([, enabled]) => enabled)
      .map(([name]) => name.toUpperCase());

    setPublishedNotice(
      `Peringatan dipublikasikan (simulasi) via ${
        activeChannels.length ? activeChannels.join(', ') : 'kanal terpilih'
      } untuk ${targetRegion}.`
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
            <Link href="/admin/kejadian" className="hover:text-[#E6EEF0]">
              KEJADIAN
            </Link>
            <span>/</span>
            <span className="text-[#E6EEF0]">BANJIR MAROS #{incidentId}</span>
          </div>
          <h1 className={`${SERIF} mt-2 text-4xl leading-none text-[#E6EEF0]`}>
            Status &amp; publikasi
          </h1>
        </div>
      </div>

      {publishedNotice && <Notice kind="info">{publishedNotice}</Notice>}

      <div className="grid gap-4 md:grid-cols-3">
        <Panel>
          <div className="flex items-center justify-between">
            <span className={CAP}>LANGKAH 1</span>
            <span className="rounded bg-[#4FD1C5]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7EE2D6]">
              SELESAI
            </span>
          </div>
          <p className={`${SERIF} mt-2 text-2xl text-[#E6EEF0]`}>Draf</p>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <span className={CAP}>LANGKAH 2</span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                verified
                  ? 'bg-[#4FD1C5]/15 text-[#7EE2D6]'
                  : 'bg-[#F08A3C]/15 text-[#FFA96B]'
              }`}
            >
              {verified ? 'SELESAI' : 'SEDANG BERJALAN'}
            </span>
          </div>
          <p className={`${SERIF} mt-2 text-2xl text-[#E6EEF0]`}>Verifikasi</p>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <span className={CAP}>LANGKAH 3</span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                published
                  ? 'bg-[#4FD1C5]/15 text-[#7EE2D6]'
                  : 'bg-[#23363D] text-[#8FA5AB]'
              }`}
            >
              {published ? 'SELESAI' : 'MENUNGGU'}
            </span>
          </div>
          <p className={`${SERIF} mt-2 text-2xl text-[#E6EEF0]`}>Publikasi</p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <div className={CAP}>DAFTAR PERIKSA VERIFIKASI</div>
          <div className="mt-4 flex flex-col gap-3">
            {CHECKLIST_ITEMS.map((item) => {
              const isOn = Boolean(checked[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className="flex items-center justify-between rounded-[6px] border border-[#23363D] bg-[#0B1418] px-4 py-3 text-left text-sm transition hover:border-[#36515B]"
                >
                  <span className="text-[#E6EEF0]">{item.label}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      isOn
                        ? 'bg-[#4FD1C5]/15 text-[#7EE2D6]'
                        : 'bg-[#23363D] text-[#8FA5AB]'
                    }`}
                  >
                    {isOn ? 'on' : 'off'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#23363D] pt-4">
            <span className="font-mono text-xs text-[#8FA5AB]">
              {verified ? 'Status: Terverifikasi' : 'Menunggu konfirmasi petugas'}
            </span>
            {verified ? (
              <span className="rounded-[6px] border border-[#4FD1C5]/40 bg-[#4FD1C5]/15 px-3.5 py-2 text-xs font-semibold text-[#7EE2D6]">
                Terverifikasi
              </span>
            ) : (
              <button
                type="button"
                className={BTN_OUTLINE}
                onClick={() => setVerified(true)}
              >
                Ubah status ke Terverifikasi
              </button>
            )}
          </div>
        </Panel>

        <Panel>
          <div className={CAP}>PUBLIKASI PERINGATAN</div>

          <div className="mt-4">
            <div className="font-mono text-xs uppercase text-[#8FA5AB]">WILAYAH TUJUAN</div>
            <input
              type="text"
              className="mt-1.5 w-full rounded-[6px] border border-[#23363D] bg-[#0B1418] px-3 py-2 text-sm text-[#E6EEF0]"
              value={targetRegion}
              onChange={(e) => setTargetRegion(e.target.value)}
            />
          </div>

          <div className="mt-4">
            <div className="font-mono text-xs uppercase text-[#8FA5AB]">KANAL (SIMULASI)</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { key: 'push', label: 'Push' },
                { key: 'sms', label: 'SMS' },
                { key: 'email', label: 'Email' },
              ].map((ch) => {
                const active = Boolean(channels[ch.key]);
                return (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => toggleChannel(ch.key)}
                    className={`inline-flex items-center gap-2 rounded-[6px] border px-3 py-1.5 font-mono text-xs transition ${
                      active
                        ? 'border-[#4FD1C5]/50 bg-[#4FD1C5]/15 text-[#7EE2D6]'
                        : 'border-[#23363D] bg-[#0B1418] text-[#8FA5AB]'
                    }`}
                  >
                    <span>{ch.label}</span>
                    <span className="rounded bg-[#0B1418]/80 px-1.5 py-0.5 text-[10px] uppercase">
                      {active ? 'on' : 'off'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <div className="font-mono text-xs uppercase text-[#8FA5AB]">PRATINJAU NOTIFIKASI</div>
            <textarea
              rows={2}
              className="mt-1.5 w-full rounded-[6px] border border-[#23363D] bg-[#0B1418] p-3 font-mono text-xs text-[#E6EEF0]"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
            />
          </div>

          <div className="mt-5 flex justify-end border-t border-[#23363D] pt-4">
            <button type="button" className={BTN} onClick={handlePublish}>
              Publikasikan peringatan
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );
}