'use client';

import { useEffect, useState } from 'react';
import { fetchAllPages, fetchJson } from '@/lib/api-client';
import { createAlert, localToIsoWita, nowLocalWita, patchAlert } from '@/lib/admin-api';
import { formatDateTime } from '@/lib/map-utils';
import { ALERT_LEVELS } from '@/lib/validators';
import { BTN, BTN_DANGER, BTN_OUTLINE, CAP, Field, INPUT, Loading, Notice, Panel, SERIF } from '@/components/admin/ui';

function AlertLevelTag({ level }) {
  const val = String(level || 'Waspada').toUpperCase();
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
      {val}
    </span>
  );
}

export default function PeringatanPage() {
  const [state, setState] = useState({ settledVersion: -1, alerts: [], error: '' });
  const [regions, setRegions] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    title: '',
    message: '',
    region_id: '',
    level: 'Waspada',
    start_at: '',
    end_at: '',
  });

  useEffect(() => {
    let active = true;
    fetchJson('/api/public/regions')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setRegions(list.filter((r) => r.type !== 'provinsi'));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetchAllPages('/api/alerts', { pageSize: 100, maxItems: 200 })
      .then((rows) => {
        if (!active) return;
        setState({
          settledVersion: version,
          alerts: Array.isArray(rows) ? rows : [],
          error: '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          settledVersion: version,
          alerts: [],
          error: err?.message || 'Gagal memuat daftar peringatan.',
        });
      });

    return () => {
      active = false;
    };
  }, [version]);

  const loading = state.settledVersion !== version;
  const alerts = state.alerts;
  const error = state.error;

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleToggle(alert) {
    setBusy(true);
    setFeedback(null);
    try {
      const nextActive = !alert.is_active;
      await patchAlert(alert.id, { is_active: nextActive });
      setFeedback({
        kind: 'success',
        text: nextActive ? 'Peringatan diaktifkan kembali.' : 'Peringatan dihentikan.',
      });
      setVersion((v) => v + 1);
    } catch (err) {
      setFeedback({ kind: 'error', text: err?.message || 'Gagal memperbarui status peringatan.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    setFeedback(null);

    if (!form.title.trim() || !form.message.trim() || !form.region_id || !form.end_at) {
      setFormError('Judul, pesan, wilayah, dan waktu berakhir wajib diisi.');
      return;
    }

    setBusy(true);
    try {
      await createAlert({
        title: form.title.trim(),
        message: form.message.trim(),
        region_id: Number(form.region_id),
        level: form.level,
        end_at: localToIsoWita(form.end_at),
        ...(form.start_at ? { start_at: localToIsoWita(form.start_at) } : {}),
      });
      setForm({ title: '', message: '', region_id: '', level: 'Waspada', start_at: '', end_at: '' });
      setShowForm(false);
      setFeedback({ kind: 'success', text: 'Peringatan baru berhasil diterbitkan.' });
      setVersion((v) => v + 1);
    } catch (err) {
      setFormError(err?.message || 'Gagal menerbitkan peringatan.');
    } finally {
      setBusy(false);
    }
  }

  const activeCount = alerts.filter((a) => a.is_currently_active).length;
  const inactiveCount = alerts.length - activeCount;
  const siagaAktif = alerts.filter((a) => a.is_currently_active && a.level === 'Siaga').length;
  const waspadaAktif = alerts.filter((a) => a.is_currently_active && a.level === 'Waspada').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#23363D] pb-4">
        <div>
          <div className={CAP}>SIARAN RESMI</div>
          <h1 className={`${SERIF} mt-1 text-4xl leading-none text-[#E6EEF0]`}>
            Informasi peringatan
          </h1>
        </div>

        <button
          type="button"
          className={BTN}
          onClick={() => {
            setShowForm((s) => !s);
            if (!form.end_at) setField('end_at', nowLocalWita(24 * 3600 * 1000));
          }}
        >
          {showForm ? 'Tutup form' : '+ Buat peringatan'}
        </button>
      </div>

      {feedback && <Notice kind={feedback.kind}>{feedback.text}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      {showForm && (
        <Panel title="Terbitkan peringatan baru">
          <form onSubmit={handleCreate} className="flex flex-col gap-4" noValidate>
            <Field label="Judul peringatan">
              <input
                className={INPUT}
                maxLength={200}
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="Contoh: Siaga Karhutla Maros"
              />
            </Field>
            <Field label="Pesan peringatan">
              <textarea
                rows={3}
                maxLength={5000}
                className={`${INPUT} min-h-24 py-2`}
                value={form.message}
                onChange={(e) => setField('message', e.target.value)}
                placeholder="Arahan dan imbauan untuk masyarakat…"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Wilayah (kab/kota)">
                <select
                  className={INPUT}
                  value={form.region_id}
                  onChange={(e) => setField('region_id', e.target.value)}
                >
                  <option value="">Pilih wilayah</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Level">
                <select
                  className={INPUT}
                  value={form.level}
                  onChange={(e) => setField('level', e.target.value)}
                >
                  {ALERT_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Mulai (WITA, opsional)">
                <input
                  type="datetime-local"
                  className={INPUT}
                  value={form.start_at}
                  onChange={(e) => setField('start_at', e.target.value)}
                />
              </Field>
              <Field label="Berakhir (WITA)">
                <input
                  type="datetime-local"
                  className={INPUT}
                  value={form.end_at}
                  onChange={(e) => setField('end_at', e.target.value)}
                />
              </Field>
            </div>
            {formError && <Notice kind="error">{formError}</Notice>}
            <div className="flex justify-end gap-3">
              <button type="button" className={BTN_OUTLINE} onClick={() => setShowForm(false)}>
                Batal
              </button>
              <button type="submit" className={BTN} disabled={busy}>
                {busy ? 'Menyimpan…' : 'Terbitkan peringatan'}
              </button>
            </div>
          </form>
        </Panel>
      )}

      {loading ? (
        <Loading />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="flex flex-col gap-4">
            {!error && alerts.length === 0 ? (
              <Panel>
                <p className="text-sm text-[#8FA5AB]">Belum ada data peringatan tercatat di database.</p>
              </Panel>
            ) : (
              alerts.map((item) => {
                const statusText = item.is_currently_active
                  ? 'Aktif sekarang'
                  : item.is_active
                  ? 'Terjadwal / berakhir'
                  : 'Dihentikan';

                return (
                  <Panel key={item.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertLevelTag level={item.level} />
                        <span className="font-mono text-[11px] text-[#7EE2D6]">{statusText}</span>
                      </div>
                      <span className="font-mono text-[11px] tracking-wider text-[#8FA5AB] uppercase">
                        BERLAKU S.D. {formatDateTime(item.end_at).toUpperCase()}
                      </span>
                    </div>

                    <h2 className="mt-3 text-lg font-semibold text-[#E6EEF0]">{item.title}</h2>

                    <p className="mt-2 font-mono text-[11px] tracking-wider text-[#8FA5AB] uppercase">
                      WILAYAH: {String(item.region_name || '-').toUpperCase()}
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#E6EEF0]/90">
                      {item.message}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#23363D] pt-3">
                      <span className={CAP}>Oleh {item.created_by_name}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggle(item)}
                        className={item.is_active ? BTN_DANGER : BTN_OUTLINE}
                      >
                        {item.is_active ? 'Hentikan' : 'Aktifkan kembali'}
                      </button>
                    </div>
                  </Panel>
                );
              })
            )}
          </div>

          <Panel className="h-fit">
            <div className={CAP}>RINGKASAN STATUS PERINGATAN</div>

            <div className="mt-4 flex items-center gap-3 font-mono text-xs">
              <span className="rounded bg-[#4FD1C5]/15 px-2.5 py-1 font-semibold text-[#7EE2D6]">
                {activeCount} Aktif
              </span>
              <span className="rounded bg-[#23363D] px-2.5 py-1 text-[#8FA5AB]">
                {inactiveCount} Berakhir / nonaktif
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#23363D] pt-4">
              <div>
                <div className="font-mono text-[10px] tracking-wider text-[#8FA5AB] uppercase">
                  TOTAL
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#E6EEF0]">
                  {alerts.length}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-wider text-[#8FA5AB] uppercase">
                  SIAGA AKTIF
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#FFA96B]">
                  {siagaAktif}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-wider text-[#8FA5AB] uppercase">
                  WASPADA AKTIF
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[#FACC15]">
                  {waspadaAktif}
                </div>
              </div>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}