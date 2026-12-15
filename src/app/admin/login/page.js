import { Suspense } from 'react';
import LoginForm from '@/components/admin/LoginForm';
import { CAP, SERIF } from '@/components/admin/ui';

export const metadata = { title: 'Login Petugas – KARHUTLA WATCH' };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B1418] bg-[radial-gradient(900px_500px_at_85%_-10%,#12303A_0,#0B1418_60%)] font-sans text-[#E6EEF0] lg:flex-row">
      <div className="relative flex min-h-[320px] flex-1 flex-col justify-between overflow-hidden p-8 sm:p-14">
        <svg width="640" height="640" viewBox="0 0 640 640" fill="none" stroke="#4FD1C5" className="absolute -bottom-52 -right-52" aria-hidden="true">
          <circle cx="320" cy="320" r="6" fill="#FF5A4D" stroke="none" />
          {[70, 140, 210, 280, 310].map((r, i) => (
            <circle key={r} cx="320" cy="320" r={r} strokeOpacity={[0.5, 0.35, 0.22, 0.14, 0.08][i]} />
          ))}
        </svg>
        <div className={`${SERIF} text-2xl`}>Karhutla Watch</div>
        <div className="relative">
          <div className={CAP}>Peringatan dini · Sulawesi Selatan</div>
          <h2 className={`${SERIF} mt-3.5 text-5xl leading-none sm:text-7xl`}>
            Lebih cepat tahu.
            <br />
            <i className="text-[#7EE2D6]">Lebih cepat siaga.</i>
          </h2>
        </div>
        <div className={`${CAP} relative`}>Pusat Kendali Operasional · Sulawesi Selatan</div>
      </div>
      <div className="flex items-center justify-center p-6 lg:w-[520px]">
        <Suspense fallback={<p className="text-sm text-[#8FA5AB]">Memuat…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
