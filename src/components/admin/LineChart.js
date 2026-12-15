'use client';

import { useMemo, useState } from 'react';

export default function LineChart({
  data = [],
  xKey = 'label',
  yKey = 'value',
  label = 'Kejadian',
  color = '#4FD1C5',
  height = 230,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const width = 640;
  const padTop = 18;
  const padRight = 20;
  const padBottom = 34;
  const padLeft = 44;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { points, maxY, yTicks } = useMemo(() => {
    const safeRows = Array.isArray(data) ? data : [];
    const numericValues = safeRows.map((d) => Number(d?.[yKey] ?? 0) || 0);
    const rawMax = Math.max(0, ...numericValues);
    const niceMax = rawMax === 0 ? 5 : Math.ceil(rawMax * 1.15);

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
      Math.round(niceMax * ratio)
    );

    const pts = safeRows.map((d, idx) => {
      const val = Number(d?.[yKey] ?? 0) || 0;
      const x =
        safeRows.length <= 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (safeRows.length - 1)) * plotW;
      const y = padTop + plotH - (val / niceMax) * plotH;
      return {
        idx,
        x,
        y,
        val,
        xLabel: String(d?.[xKey] ?? idx + 1),
      };
    });

    return { points: pts, maxY: niceMax, yTicks: ticks };
  }, [data, xKey, yKey, plotW, plotH]);

  if (!points.length) {
    return (
      <div
        className="flex items-center justify-center rounded-[8px] border border-[#23363D] bg-[#0B1418] text-xs text-[#8FA5AB]"
        style={{ height }}
      >
        Belum ada data grafik untuk ditampilkan.
      </div>
    );
  }

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = [
    `${points[0].x},${padTop + plotH}`,
    ...points.map((p) => `${p.x},${p.y}`),
    `${points[points.length - 1].x},${padTop + plotH}`,
  ].join(' ');

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;
  const step = points.length > 12 ? Math.ceil(points.length / 6) : 1;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible select-none"
        role="img"
        aria-label={label}
      >
        <defs>
          <linearGradient id="karhutlaStatLineArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, i) => {
          const y = padTop + plotH - (tick / maxY) * plotH;
          return (
            <g key={i}>
              <line
                x1={padLeft}
                y1={y}
                x2={padLeft + plotW}
                y2={y}
                stroke="#23363D"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="#8FA5AB"
                fontSize="11"
                fontFamily="var(--font-dm-mono), monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} fill="url(#karhutlaStatLineArea)" />

        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.25"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />

        {points.map((p) => {
          const showTick = p.idx % step === 0 || p.idx === points.length - 1;
          const isHovered = hoverIdx === p.idx;
          return (
            <g
              key={p.idx}
              onMouseEnter={() => setHoverIdx(p.idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 5.5 : 3.5}
                fill={isHovered ? '#E6EEF0' : color}
                stroke="#0B1418"
                strokeWidth="1.5"
              />
              <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
              {showTick && (
                <text
                  x={p.x}
                  y={padTop + plotH + 18}
                  textAnchor="middle"
                  fill={isHovered ? '#E6EEF0' : '#8FA5AB'}
                  fontSize="11"
                  fontFamily="var(--font-dm-mono), monospace"
                >
                  {p.xLabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <div className="mt-2 flex items-center justify-between rounded-[6px] border border-[#23363D] bg-[#0B1418] px-3 py-1.5 text-xs text-[#E6EEF0]">
          <span className="font-mono text-[#8FA5AB]">{activePoint.xLabel}</span>
          <span>
            {label}: <strong className="font-mono text-[#7EE2D6]">{activePoint.val}</strong>
          </span>
        </div>
      )}
    </div>
  );
}