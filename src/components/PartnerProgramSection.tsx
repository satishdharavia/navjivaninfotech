import { useEffect, useState } from 'react';
import { Gift, Users, Percent, ArrowRight, Calculator } from 'lucide-react';
import { apiFetch, DEFAULT_SETTINGS, type ProgramSettings } from '../lib/partnerApi';

interface Props {
  onNavigate: (path: string) => void;
}

export default function PartnerProgramSection({ onNavigate }: Props) {
  const [settings, setSettings] = useState<ProgramSettings>(DEFAULT_SETTINGS);
  const [sampleAmount, setSampleAmount] = useState(20000);

  useEffect(() => {
    apiFetch<{ settings: ProgramSettings }>('/api/coupons')
      .then((res) => {
        if (res.settings) setSettings(res.settings);
      })
      .catch(() => {
        // Fallback to default settings if DB is not yet configured
      });
  }, []);

  const clientDiscount = Math.round((sampleAmount * settings.discount_pct) / 100);
  const l1Earn = Math.round((sampleAmount * settings.level1_pct) / 100);
  const l2Earn = Math.round((sampleAmount * settings.level2_pct) / 100);
  const l3Earn = Math.round((sampleAmount * settings.level3_pct) / 100);

  return (
    <section id="partner-program" className="border-b border-slate-800/70 bg-slate-950 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Navjivan Growth Partner Program
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Share Your Coupon Code &amp; Earn 3-Level Rewards
            </h2>
            <p className="mt-3 max-w-2xl text-slate-400">
              Every client gets a unique referral coupon code. Your friends save{' '}
              <span className="font-semibold text-white">{settings.discount_pct}%</span> instantly, and you earn recurring multi-level commissions on every project &amp; renewal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/partner')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            Partner Login / Join
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="inline-flex rounded-xl bg-indigo-500/15 p-3 text-indigo-400">
              <Gift className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">
              {settings.discount_pct}% Instant Client Discount
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Anyone using your coupon code gets {settings.discount_pct}% off their website, e-commerce store, or mobile app bill.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="inline-flex rounded-xl bg-cyan-500/15 p-3 text-cyan-400">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">3-Level Tree Commission</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Level 1 Direct: <strong className="text-white">{settings.level1_pct}%</strong> • Level 2 Indirect:{' '}
              <strong className="text-white">{settings.level2_pct}%</strong> • Level 3 Top:{' '}
              <strong className="text-white">{settings.level3_pct}%</strong>. Released on 100% payment.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="inline-flex rounded-xl bg-emerald-500/15 p-3 text-emerald-400">
              <Percent className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">
              {settings.renewal_pct}% Annual Renewal Income
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Earn {settings.renewal_pct}% on yearly hosting, domain, &amp; AMC renewals. Withdraw anytime above ₹{settings.min_withdrawal}.
            </p>
          </div>
        </div>

        {/* Live Earnings Calculator */}
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <Calculator className="h-5 w-5 text-cyan-400" />
              <span className="text-sm font-semibold text-white">
                Partner Earnings Calculator (Project Value: ₹{sampleAmount.toLocaleString('en-IN')})
              </span>
            </div>
            <input
              type="range"
              aria-label="Sample project amount"
              min={10000}
              max={100000}
              step={5000}
              value={sampleAmount}
              onChange={(e) => setSampleAmount(Number(e.target.value))}
              className="w-full accent-indigo-500 sm:w-64"
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-xs text-slate-400">Client Saves ({settings.discount_pct}%)</p>
              <p className="mt-1 text-lg font-bold text-cyan-400">₹{clientDiscount.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-xs text-slate-400">Level 1 Direct ({settings.level1_pct}%)</p>
              <p className="mt-1 text-lg font-bold text-emerald-400">₹{l1Earn.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-xs text-slate-400">Level 2 ({settings.level2_pct}%)</p>
              <p className="mt-1 text-lg font-bold text-indigo-400">₹{l2Earn.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-xs text-slate-400">Level 3 ({settings.level3_pct}%)</p>
              <p className="mt-1 text-lg font-bold text-slate-200">₹{l3Earn.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
