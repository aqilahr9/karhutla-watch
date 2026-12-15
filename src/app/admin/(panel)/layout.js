import { Suspense } from 'react';
import AdminShell from '@/components/admin/AdminShell';

export const metadata = {
  title: 'Panel Petugas – KARHUTLA WATCH',
};

export default function PanelLayout({ children }) {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-sm text-[#8FA5AB]" role="status">
          Memuat panel…
        </p>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
