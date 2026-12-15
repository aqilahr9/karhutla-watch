import { fetchJson } from '@/lib/api-client';

export async function logout() {
  return fetchJson('/api/auth/logout', { method: 'POST' });
}

export async function createIncident(payload) {
  return fetchJson('/api/incidents', {
    method: 'POST',
    body: payload,
  });
}

export async function createAlert(payload) {
  return fetchJson('/api/alerts', {
    method: 'POST',
    body: payload,
  });
}

export async function patchAlert(id, payload) {
  return fetchJson(`/api/alerts/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function daysAgoWita(days = 0) {
  const ms = Date.now() - days * 24 * 60 * 60 * 1000;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(ms));
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function nowLocalWita(offsetMs = 0) {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(Date.now() + offsetMs));
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}`;
}

export function localToIsoWita(localValue) {
  if (!localValue) return '';
  const normalized = localValue.length === 16 ? `${localValue}:00` : localValue;
  return `${normalized}+08:00`;
}

export function toCsv(rows, columns) {
  const escapeCell = (val) => {
    const str = val == null ? '' : String(val);
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((c) => escapeCell(row[c.key])).join(',')
  );
  return [header, ...lines].join('\r\n');
}

export function downloadText(filename, content, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}