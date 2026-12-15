'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api-client';
import { isPublishableStatus, requiresNote, TRANSITION_RULES } from '@/lib/incident-rules';
import { formatDate, formatDateTime } from '@/lib/map-utils';
import {
  BTN,
  BTN_DANGER,
  BTN_OUTLINE,
  CAP,
  Field,
  INPUT,
  Loading,
  Notice,
  Panel,
  SERIF,
  SeverityMeter,
  StatusChip,
} from '@/components/admin/ui';

export default function IncidentDetailPage() {
  const params = useParams();
  const incidentId = params?.id;

  const [state, setState] = useState({ settledId: null, incident: null, error: '' });
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  const [note, setNote] = useState('');
  const [summaryDraft, setSummaryDraft] = useState({ id: null, value: '' });

  useEffect(() => {
    if (!incidentId) return;
    let active = true;

    fetchJson(`/api/incidents/${encodeURIComponent(incidentId)}`)
      .then((res) => {
        if (!active) return;
        const data = res?.data ?? null;
        setState({ settledId: incidentId, incident: data, error: '' });
        setSummaryDraft({ id: incidentId, value: data?.public_summary ?? '' });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          settledId: incidentId,
          incident: null,
          error: err?.message || 'Gagal memuat detail kejadian.',
        });
      });

    return () => {
      active = false;
    };
  }, [incidentId]);

  const loading = Boolean(incidentId) && state.settledId !== incidentId;
  const incident = state.settledId === incidentId ? state.incident : null;
  const error = state.settledId === incidentId ? state.error : '';
  const publicSummary = summaryDraft.id === incidentId ? summaryDraft.value : (incident?.public_summary ?? '');
  const setPublicSummary = (val) => setSummaryDraft({ id: incidentId, value: val });

  async function applyPatch(payload, successText) {
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetchJson(`/api/incidents/${encodeURIComponent(incidentId)}`, {
        method: 'PATCH',
        body: payload,
      });
      const updated = await fetchJson(`/api/incidents/${encodeURIComponent(incidentId)}`);
      if (updated?.data) {
        setState({ settledId: incidentId, incident: updated.data, error: '' });
        setSummaryDraft({ id: incidentId, value: updated.data.public_summary ?? '' });
      } else if (res?.data) {
        setState((prev) => ({
          ...prev,
          incident: prev.incident ? { ...prev.incident, ...res.data } : res.data,
        }));
      }
      if (payload.status) setNote('');
      setFeedback({ kind: 'success', text: successText || res?.message || 'Perubahan tersimpan.' });
    } catch (err) {
      setFeedback({ kind: 'error', text: err?.message || 'Gagal memperbarui kejadian.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusTransition(nextStatus) {
    if (requiresNote(nextStatus) && !note.trim()) {
      setFeedback({
        kind: 'error',
        text: `Catatan wajib diisi untuk perubahan status ke ${nextStatus}.`,
      });
      return;
    }
    await applyPatch(
      {
        status: nextStatus,
        ...(note.trim() ? { note: note.trim() } : {}),
      },
      `Status kejadian diubah ke ${nextStatus}.`
    );
  }

  async function handlePublish(nextPublished) {
    const body = {
      is_published: nextPublished,
      public_summary: publicSummary.trim() || null,
    };
    await applyPatch(
      body,
      nextPublished ? 'Kejadian dipublikasikan ke halaman publik.' : 'Publikasi kejadian dicabut.'
    );
  }

  async function handleSaveSummary() {
    await applyPatch(
      { public_summary: publicSummary.trim() || null },
      'Ringkasan publik berhasil disimpan.'
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="border-b border-[#23363D] pb-4">
          <Link href="/admin/riwayat" className={`${CAP} hover:text-[#E6EEF0]`}>
            ← Kembali ke riwayat kejadian
          </Link>
        </div>
        <Loading />
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="flex flex-col gap-6">
        <div className="border-b border-[#23363D] pb-4">
          <Link href="/admin/riwayat" className={`${CAP} hover:text-[#E6EEF0]`}>
            ← Kembali ke riwayat kejadian
          </Link>
        </div>
        <Notice kind="error">{error || 'Kejadian tidak ditemukan.'}</Notice>
      </div>
    );
  }

  const transitions = TRANSITION_RULES[incident.status] ?? [];
  const canPublish = isPublishableStatus(incident.status);
  const step2Done = ['Diverifikasi', 'Dalam Penanganan', 'Selesai'].includes(incident.status);
  const step2Rejected = incident.status === 'Ditolak';
  const history = Array.isArray(incident.status_history) ? incident.status_history : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#8FA5AB] uppercase">
            <Link href="/admin/riwayat" className="hover:text-[#E6EEF0]">
              KEJADIAN
            </Link>
            <span>/</span>
            <span className="text-[#E6EEF0]">#{incident.id} · {incident.region_name}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className={`${SERIF} text-4xl leading-none text-[#E6EEF0]`}>
              {incident.title}
            </h1>
            <StatusChip status={incident.status} />
            <SeverityMeter severity={incident.severity} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {incident.is_published && (
            <Link href={`/publik/kejadian/${incident.id}`} className={BTN_OUTLINE}>
              Lihat halaman publik
            </Link>
          )}
          <Link href="/admin/riwayat" className={BTN_OUTLINE}>
            Daftar kejadian
          </Link>
        </div>
      </div>

      {feedback && <Notice kind={feedback.kind}>{feedback.text}</Notice>}

      <div className="grid gap-4 md:grid-cols-3">
        <Panel>
          <div className="flex items-center justify-between">
            <span className={CAP}>LANGKAH 1</span>
            <span className="rounded bg-[#4FD1C5]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7EE2D6]">
              SELESAI
            </span>
          </div>
          <p className={`${SERIF} mt-2 text-2xl text-[#E6EEF0]`}>Dilaporkan</p>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <span className={CAP}>LANGKAH 2</span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                step2Done
                  ? 'bg-[#4FD1C5]/15 text-[#7EE2D6]'
                  : step2Rejected
                  ? 'bg-[#FF5A4D]/15 text-[#FF8A8A]'
                  : 'bg-[#F08A3C]/15 text-[#FFA96B]'
              }`}
            >
              {step2Done ? 'SELESAI' : step2Rejected ? 'DITOLAK' : 'SEDANG BERJALAN'}
            </span>
          </div>
          <p className={`${SERIF} mt-2 text-2xl text-[#E6EEF0]`}>
            {step2Rejected ? 'Ditolak' : incident.status === 'Dilaporkan' ? 'Verifikasi' : incident.status}
          </p>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <span className={CAP}>LANGKAH 3</span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                incident.is_published
                  ? 'bg-[#4FD1C5]/15 text-[#7EE2D6]'
                  : 'bg-[#23363D] text-[#8FA5AB]'
              }`}
            >
              {incident.is_published ? 'TERBIT' : 'BELUM TERBIT'}
            </span>
          </div>
          <p className={`${SERIF} mt-2 text-2xl text-[#E6EEF0]`}>Publikasi</p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <div className={CAP}>INFORMASI &amp; VERIFIKASI STATUS</div>

          <dl className="mt-4 divide-y divide-[#23363D] text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">LOKASI</dt>
              <dd className="text-right text-[#E6EEF0]">
                {incident.location_name}, {incident.region_name}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">TANGGAL KEJADIAN</dt>
              <dd className="font-mono text-xs text-[#E6EEF0]">{formatDate(incident.incident_date)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">KOORDINAT</dt>
              <dd className="font-mono text-xs text-[#E6EEF0]">
                {Number(incident.latitude).toFixed(4)}, {Number(incident.longitude).toFixed(4)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="font-mono text-xs uppercase text-[#8FA5AB]">DICATAT OLEH</dt>
              <dd className="text-xs text-[#E6EEF0]">{incident.created_by_name}</dd>
            </div>
            {incident.source_hotspot_id && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="font-mono text-xs uppercase text-[#8FA5AB]">HOTSPOT SUMBER</dt>
                <dd>
                  <Link
                    href={`/admin/hotspot/${incident.source_hotspot_id}`}
                    className="font-mono text-xs text-[#7EE2D6] underline"
                  >
                    Hotspot #{incident.source_hotspot_id}
                  </Link>
                </dd>
              </div>
            )}
          </dl>

          {incident.description && (
            <div className="mt-4 rounded-[6px] border border-[#23363D] bg-[#0B1418] p-3">
              <div className={CAP}>CATATAN INTERNAL</div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-[#E6EEF0]/90">
                {incident.description}
              </p>
            </div>
          )}

          {incident.rejection_reason && (
            <div className="mt-4 rounded-[6px] border border-[#FF5A4D]/40 bg-[#FF5A4D]/10 p-3">
              <div className={`${CAP} text-[#FFB1AA]`}>ALASAN PENOLAKAN</div>
              <p className="mt-1 text-sm text-[#FFD0CB]">{incident.rejection_reason}</p>
            </div>
          )}

          {transitions.length > 0 ? (
            <div className="mt-5 space-y-3 border-t border-[#23363D] pt-4">
              <Field
                label="CATATAN PERUBAHAN STATUS"
                hint="Wajib diisi jika mengubah ke Ditolak atau mengembalikan ke Dilaporkan."
              >
                <textarea
                  rows={2}
                  maxLength={2000}
                  className={INPUT}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Catatan petugas…"
                  disabled={busy}
                />
              </Field>

              <div className="flex flex-wrap gap-2">
                {transitions.map((nextStatus) => {
                  const isReject = nextStatus === 'Ditolak';
                  return (
                    <button
                      key={nextStatus}
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusTransition(nextStatus)}
                      className={isReject ? BTN_DANGER : BTN_OUTLINE}
                    >
                      Ubah ke {nextStatus}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="mt-5 border-t border-[#23363D] pt-4 font-mono text-xs text-[#8FA5AB]">
              Status {incident.status} sudah final dan tidak dapat diubah lagi.
            </p>
          )}
        </Panel>

        <Panel>
          <div className={CAP}>PUBLIKASI KE HALAMAN PUBLIK</div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#23363D] bg-[#0B1418] px-3.5 py-2.5">
            <span className="font-mono text-xs uppercase text-[#8FA5AB]">STATUS PUBLIKASI</span>
            <span className="font-mono text-xs font-semibold text-[#7EE2D6]">
              {incident.is_published
                ? `TERBIT (${formatDateTime(incident.published_at)})`
                : 'BELUM DIPUBLIKASIKAN'}
            </span>
          </div>

          <div className="mt-4">
            <Field
              label="RINGKASAN PUBLIK"
              hint="Teks ini akan ditampilkan kepada masyarakat pada portal publik."
            >
              <textarea
                rows={4}
                maxLength={5000}
                className={`${INPUT} min-h-28 py-2.5`}
                value={publicSummary}
                onChange={(e) => setPublicSummary(e.target.value)}
                placeholder="Ringkasan kondisi kejadian dan imbauan untuk masyarakat…"
                disabled={busy}
              />
            </Field>
          </div>

          {!canPublish && (
            <div className="mt-4">
              <Notice kind="info">
                Publikasi hanya tersedia apabila status kejadian adalah Diverifikasi, Dalam Penanganan, atau Selesai.
              </Notice>
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#23363D] pt-4">
            <button
              type="button"
              className={BTN_OUTLINE}
              disabled={busy}
              onClick={handleSaveSummary}
            >
              Simpan ringkasan
            </button>

            {incident.is_published ? (
              <button
                type="button"
                className={BTN_DANGER}
                disabled={busy}
                onClick={() => handlePublish(false)}
              >
                Cabut publikasi
              </button>
            ) : (
              <button
                type="button"
                className={BTN}
                disabled={busy || !canPublish}
                onClick={() => handlePublish(true)}
              >
                Publikasikan kejadian
              </button>
            )}
          </div>
        </Panel>
      </div>

      <Panel>
        <div className={CAP}>RIWAYAT PERUBAHAN STATUS</div>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-[#8FA5AB]">Belum ada riwayat perubahan status.</p>
        ) : (
          <div className="mt-3 divide-y divide-[#23363D] text-sm">
            {history.map((h) => (
              <div key={h.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div>
                  <div className="font-medium text-[#E6EEF0]">
                    {h.previous_status ? `${h.previous_status} → ${h.new_status}` : `Dibuat (${h.new_status})`}
                  </div>
                  {h.note && <p className="mt-0.5 text-xs text-[#8FA5AB]">{h.note}</p>}
                  <p className="mt-0.5 font-mono text-[11px] text-[#6D858C]">Oleh {h.changed_by_name}</p>
                </div>
                <span className="font-mono text-xs text-[#8FA5AB]">{formatDateTime(h.changed_at)}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
