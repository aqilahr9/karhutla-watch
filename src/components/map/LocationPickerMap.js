'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { SULSEL_CENTER } from '@/lib/map-utils';

const LEVEL_COLORS = {
  NORMAL: '#4FD1C5',
  WASPADA: '#EAB308',
  SIAGA: '#F08A3C',
  AWAS: '#F05252',
};

export default function LocationPickerMap({
  latitude = -4.98,
  longitude = 119.57,
  riskLevel = 'AWAS',
  height = '18rem',
  onPick,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const haloRef = useRef(null);
  const onPickRef = useRef(onPick);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialLat = Number.isFinite(latitude) ? latitude : SULSEL_CENTER[0];
    const initialLng = Number.isFinite(longitude) ? longitude : SULSEL_CENTER[1];
    const color = LEVEL_COLORS[String(riskLevel).toUpperCase()] || LEVEL_COLORS.AWAS;

    const map = L.map(el, {
      center: [initialLat, initialLng],
      zoom: 9,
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

    const halo = L.circleMarker([initialLat, initialLng], {
      radius: 18,
      color,
      weight: 1.5,
      dashArray: '4 4',
      fillColor: color,
      fillOpacity: 0.15,
      interactive: false,
    }).addTo(map);

    const marker = L.circleMarker([initialLat, initialLng], {
      radius: 8,
      color: '#0B1418',
      weight: 2,
      fillColor: color,
      fillOpacity: 0.95,
    }).addTo(map);

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      halo.setLatLng([lat, lng]);
      if (onPickRef.current) {
        onPickRef.current(lat, lng);
      }
    });

    mapRef.current = map;
    markerRef.current = marker;
    haloRef.current = halo;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.off();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      haloRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    const halo = haloRef.current;
    if (!map || !marker || !halo) return;

    const color = LEVEL_COLORS[String(riskLevel).toUpperCase()] || LEVEL_COLORS.AWAS;
    marker.setStyle({ fillColor: color });
    halo.setStyle({ color, fillColor: color });

    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      const current = marker.getLatLng();
      const changed =
        Math.abs(current.lat - latitude) > 0.00001 ||
        Math.abs(current.lng - longitude) > 0.00001;

      if (changed) {
        marker.setLatLng([latitude, longitude]);
        halo.setLatLng([latitude, longitude]);
        map.panTo([latitude, longitude], { animate: true });
      }
    }
  }, [latitude, longitude, riskLevel]);

  return (
    <div
      className="relative z-0 overflow-hidden rounded-[8px] border border-[#23363D]"
      style={{ height }}
    >
      <div
        ref={containerRef}
        className="h-full w-full cursor-crosshair"
        aria-label="Peta pemilih titik koordinat kejadian"
      />
    </div>
  );
}