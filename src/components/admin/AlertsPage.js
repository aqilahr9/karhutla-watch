'use client';

import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/api-client';
import { useFetch } from '@/lib/use-fetch';
import { createAlert, localToIsoWita, nowLocalWita, patchAlert } from '@/lib/admin-api';
import { formatDateTime } from '@/lib/map-utils';
import { ALERT_LEVELS } from '@/lib/validators';
import { AlertLevelChip, BTN, BTN_DANGER, BTN_OUTLINE, CAP, Field, INPUT, Loading, Notice, PageHead, Panel, SERIF, SimBadge } from '@/components/admin/ui';

export default function AlertsPage() {
  const [filter, setFilter] = useState({ active: '', level: '' });
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ key: null, rows: [], total: 0, error: null });
  const [confirmId, setConfirmId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ title: '', message: '', region_id: '', level: 'Waspada', start_at: '', end_at: '', is_simulation: false });
  const [formError, setFormError] = useState('');

  const regions = useFetch('/api/public/regions');
  const kabKota = (regions.data?.data ?? []).filter((r) => r.type !== 'provinsi');
  const key = JSON.stringify({ filter, version });

  useEffect(() => {
    let cancelled = false;
    const { filter: fl } = JSON.parse(key);
    const qs = new URLSearchParams({ limit: '100' });
    if (fl.active) qs.set('active', fl.active);
    if (fl.level) qs.set('level', fl.level);
    fetchJson(`/api/alerts?${qs}`)
      .then((b) => !cancelled && setState({ key, rows: b.data, total: b.total ?? b.data.length, error: null }))
      .catch((error) => !cancelled && setState({ key, rows: [], total: 0, error }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const loading = state.key !== key;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  async function toggle(alert, is_active) {
    setBusy(true);
    setFeedback(null);
    try {
      await patchAlert(alert.id, { is_active });
      setFeedback({ kind: 'success', text: is_active ? 'Peringatan diaktifkan kembali.' : 'Peringatan dihentikan.' });
      setConfirmId(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setFeedback({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    if (!f.title.trim() || !f.message.trim() || !f.region_id || !f.end_at) {
      return setFormError('Judul, pesan, wilayah, dan waktu berakhir wajib diisi.');
    }
    setBusy(true);
    try {
      await createAlert({
        title: f.title.trim(), message: f.message.trim(), region_id: Number(f.region_id), level: f.level,
        end_at: localToIsoWita(f.end_at), ...(f.start_at && { start_at: localToIsoWita(f.start_at) }), is_simulation: f.is_simulation,
      });
      setF({ title: '', message: '', region_id: '', level: 'Waspada', start_at: '', end_at: '', is_simulation: false });
      setShowForm(false);
      setFeedback({ kind: 'success', text: 'Peringatan dibuat.' });
      setVersion((v) => v + 1);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead kicker="Siaran resmi" title="Informasi peringatan">
        <button className={BTN} onClick={() => { setShowForm((s) => !s); if (!f.end_at) set('end_at', nowLocalWita(24 * 3600 * 1000)); }} aria-expanded={showForm}>
          {showForm ? 'Tutup form' : '+ Buat peringatan'}
        </button>
      </PageHead>

      {feedback && <Notice kind={feedback.kind}>{feedback.text}</Notice>}

      {showForm && (
        <Panel title="Peringatan baru">
          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <Field label="Judul"><input className={INPUT} maxLength={200} value={f.title} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="Pesan peringatan"><textarea className={`${INPUT} min-h-24 py-2`} maxLength={5000} value={f.message} onChange={(e) => set('message', e.target.value)} /></Field>
            <div className="flex flex-wrap gap-3">
              <Field label="Wilayah (kab/kota)">
                <select className={INPUT} value={f.region_id} onChange={(e) => set('region_id', e.target.value)}>
                  <option value="">Pilih wilayah</option>
                  {kabKota.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </Field>
              <Field label="Level">
                <select className={INPUT} value={f.level} onChange={(e) => set('level', e.target.value)}>
                  {ALERT_LEVELS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </Field>
            </div>
            <div className="flex flex-wrap gap-3">
              <Field label="Mulai (WITA, kosong = sekarang)"><input className={INPUT} type="datetime-local" value={f.start_at} onChange={(e) => set('start_at', e.target.value)} /></Field>
              <Field label="Berakhir (WITA)"><input className={INPUT} type="datetime-local" value={f.end_at} onChange={(e) => set('end_at', e.target.value)} /></Field>
            </div>

            {formError && <Notice kind="error">{formError}</Notice>}
            <div className="flex justify-end gap-3">
              <button type="button" className={BTN_OUTLINE} onClick={() => setShowForm(false)}>Batal</button>
              <button type="submit" className={BTN} disabled={busy}>{busy ? 'Menyimpan…' : 'Terbitkan peringatan'}</button>
            </div>
          </form>
        </Panel>
      )}

      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter peringatan">
        <Field label="Status" className="max-w-56">
          <select className={INPUT} value={filter.active} onChange={(e) => setFilter((p) => ({ ...p, active: e.target.value }))}>
            <option value="">Semua</option><option value="true">Sedang aktif</option><option value="false">Tidak aktif / berakhir</option>
          </select>
        </Field>
        <Field label="Level" className="max-w-56">
          <select className={INPUT} value={filter.level} onChange={(e) => setFilter((p) => ({ ...p, level: e.target.value }))}>
            <option value="">Semua</option>{ALERT_LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
      </div>

      {loading && <Loading />}
      {state.error && !loading && <Notice kind="error">{state.error.message}</Notice>}
      {!loading && !state.error && state.rows.length === 0 && <p className="text-sm text-[#8FA5AB]">Tidak ada peringatan yang cocok.</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        {state.rows.map((a) => (
          <article key={a.id} className="flex flex-col gap-2.5 rounded-[10px] border border-[#23363D] bg-[#101D22]/85 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2"><AlertLevelChip level={a.level} />{a.is_simulation && <SimBadge />}</span>
              <span className={CAP}>{a.is_currently_active ? 'Sedang aktif' : a.is_active ? 'Belum/ sudah lewat' : 'Dihentikan'}</span>
            </div>
            <h3 className={`${SERIF} text-2xl leading-tight`}>{a.title}</h3>
            <div className={CAP}>{a.region_name} · {formatDateTime(a.start_at)} s.d. {formatDateTime(a.end_at)}</div>
            <p className="whitespace-pre-wrap">{a.message}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={CAP}>Oleh {a.created_by_name}</span>
              {confirmId === a.id ? (
                <span className="flex items-center gap-2">
                  <span className="text-xs">Hentikan peringatan ini?</span>
                  <button className={BTN_DANGER} disabled={busy} onClick={() => toggle(a, false)}>Ya, hentikan</button>
                  <button className={BTN_OUTLINE} onClick={() => setConfirmId(null)}>Batal</button>
                </span>
              ) : a.is_active ? (
                <button className={BTN_OUTLINE} onClick={() => setConfirmId(a.id)}>Hentikan</button>
              ) : (
                <button className={BTN_OUTLINE} disabled={busy} onClick={() => toggle(a, true)}>Aktifkan kembali</button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!loading && state.total > 100 && <p className="text-xs text-[#8FA5AB]">Menampilkan 100 dari {state.total} peringatan.</p>}
    </>
  );
}
