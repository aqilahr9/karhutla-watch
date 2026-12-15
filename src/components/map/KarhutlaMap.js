'use client';

// Komponen peta Leaflet yang dapat dipakai ulang untuk peta publik dan internal.
// Sumber data TIDAK ada di sini: komponen hanya menerima `incidents` dan
// `hotspots` lewat props, sehingga endpoint publik dan administratif tetap terpisah.

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import {
  SEVERITY_COLORS,
  SULSEL_BOUNDS,
  SULSEL_CENTER,
  formatDate,
  formatDateTime,
  roundCoord,
} from '@/lib/map-utils';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildIncidentPopupHtml(incident, mode, detailHref) {
  const title = escapeHtml(incident.title);
  const location = escapeHtml(incident.location_name);
  const region = escapeHtml(incident.region_name);
  const date = escapeHtml(formatDate(incident.incident_date));
  const severity = escapeHtml(incident.severity);
  const status = escapeHtml(incident.status);
  const summary = incident.public_summary
    ? `<p style="margin:8px 0 0;font-size:12px;color:rgba(230,238,240,0.85);">${escapeHtml(incident.public_summary)}</p>`
    : '';
  const adminRow =
    mode === 'admin'
      ? `<dt style="color:#8FA5AB;">Terbit</dt><dd style="margin:0;">${incident.is_published ? 'Ya' : 'Belum'}</dd>`
      : '';
  const linkHtml = detailHref
    ? `<p style="margin:8px 0 0;"><a href="${escapeHtml(detailHref)}" style="font-size:12px;font-weight:500;color:#7EE2D6;text-decoration:underline;">Lihat detail</a></p>`
    : '';

  return `
    <div style="min-width:200px;max-width:260px;font-size:13px;color:#E6EEF0;">
      <p style="margin:0;font-weight:600;line-height:1.35;color:#E6EEF0;">${title}</p>
      <p style="margin:4px 0 0;font-size:12px;color:#8FA5AB;">${location} · ${region}</p>
      <dl style="margin:8px 0 0;display:grid;grid-template-columns:auto 1fr;column-gap:8px;row-gap:2px;font-size:12px;">
        <dt style="color:#8FA5AB;">Tanggal</dt><dd style="margin:0;">${date}</dd>
        <dt style="color:#8FA5AB;">Keparahan</dt><dd style="margin:0;">${severity}</dd>
        <dt style="color:#8FA5AB;">Status</dt><dd style="margin:0;">${status}</dd>
        ${adminRow}
      </dl>
      ${summary}
      ${linkHtml}
    </div>
  `;
}

function buildHotspotPopupHtml(hotspot) {
  const id = escapeHtml(hotspot.id);
  const region = escapeHtml(hotspot.region_name);
  const detectedAt = escapeHtml(formatDateTime(hotspot.detected_at));
  const confidence = escapeHtml(hotspot.confidence ?? 'N/A');
  const source = escapeHtml(hotspot.source);
  const lat = Number(hotspot.latitude).toFixed(4);
  const lng = Number(hotspot.longitude).toFixed(4);

  return `
    <div style="min-width:180px;font-size:13px;color:#E6EEF0;">
      <p style="margin:0;font-weight:600;color:#E6EEF0;">Hotspot #${id}</p>
      <p style="margin:2px 0 0;font-size:12px;color:#8FA5AB;">${region}</p>
      <dl style="margin:8px 0 0;display:grid;grid-template-columns:auto 1fr;column-gap:8px;row-gap:2px;font-size:12px;">
        <dt style="color:#8FA5AB;">Terdeteksi</dt><dd style="margin:0;">${detectedAt}</dd>
        <dt style="color:#8FA5AB;">Confidence</dt><dd style="margin:0;">${confidence}</dd>
        <dt style="color:#8FA5AB;">Sumber</dt><dd style="margin:0;">${source}</dd>
        <dt style="color:#8FA5AB;">Koordinat</dt><dd style="margin:0;">${lat}, ${lng}</dd>
      </dl>
      <p style="margin:8px 0 0;font-size:11px;color:#8FA5AB;">
        Hotspot adalah indikasi anomali panas satelit dan memerlukan verifikasi lapangan.
      </p>
    </div>
  `;
}

export default function KarhutlaMap({
  incidents = [],
  hotspots = [],
  mode = 'public', // 'public' | 'admin'
  height = '28rem',
  incidentHref, // (incident) => string | undefined
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: SULSEL_CENTER,
      zoom: 8,
      minZoom: 6,
      maxBounds: [
        [-9.5, 115.5],
        [0, 125],
      ],
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      layerGroup.clearLayers();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    const isPublic = mode === 'public';
    const toPoint = (item) =>
      isPublic
        ? [roundCoord(item.latitude), roundCoord(item.longitude)]
        : [Number(item.latitude), Number(item.longitude)];

    const points = [];

    if (!isPublic) {
      for (const hotspot of hotspots) {
        const lat = Number(hotspot.latitude);
        const lng = Number(hotspot.longitude);
        if (Number.isNaN(lat) || Number.isNaN(lng)) continue;
        const pt = isPublic ? [roundCoord(lat), roundCoord(lng)] : [lat, lng];
        points.push(pt);

        L.circleMarker(pt, {
          radius: 6,
          color: '#F08A3C',
          weight: 2,
          dashArray: '3 3',
          fillColor: '#F08A3C',
          fillOpacity: 0.35,
        })
          .bindPopup(buildHotspotPopupHtml(hotspot))
          .addTo(layerGroup);
      }
    }

    for (const incident of incidents) {
      const lat = Number(incident.latitude);
      const lng = Number(incident.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;
      const pt = toPoint(incident);
      points.push(pt);

      const href = incidentHref ? incidentHref(incident) : undefined;
      L.circleMarker(pt, {
        radius: 10,
        color: '#0B1418',
        weight: 2,
        fillColor: SEVERITY_COLORS[incident.severity] ?? '#6b7280',
        fillOpacity: 0.9,
      })
        .bindPopup(buildIncidentPopupHtml(incident, mode, href))
        .addTo(layerGroup);
    }

    map.invalidateSize();
    if (points.length === 0) {
      map.fitBounds(SULSEL_BOUNDS);
    } else if (points.length === 1) {
      map.setView(points[0], 11);
    } else {
      map.fitBounds(points, { padding: [40, 40], maxZoom: 11 });
    }
  }, [incidents, hotspots, mode, incidentHref]);

  return (
    <div
      className="relative z-0 overflow-hidden rounded-[8px] border border-[#23363D]"
      style={{ height }}
    >
      <div
        ref={containerRef}
        style={{ height: '100%', width: '100%' }}
        aria-label="Peta kejadian kebakaran hutan dan lahan Sulawesi Selatan"
      />
    </div>
  );
}