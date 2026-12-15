'use client';

// Leaflet membutuhkan `window`, sehingga dimuat hanya di browser (ssr: false).
import dynamic from 'next/dynamic';

const KarhutlaMap = dynamic(() => import('./KarhutlaMap'), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-[28rem] items-center justify-center rounded-[8px] border border-[#23363D] bg-[#101D22] text-sm text-[#8FA5AB]"
      role="status"
    >
      Memuat peta…
    </div>
  ),
});

export default KarhutlaMap;
