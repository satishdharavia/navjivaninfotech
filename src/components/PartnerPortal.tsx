import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Copy,
  Check,
  MessageCircle,
  Users,
  Wallet,
  Clock,
  LogOut,
  ShieldCheck,
  Loader2,
  FolderKanban,
} from 'lucide-react';
import { apiFetch, getToken, setToken, type ProgramSettings } from '../lib/partnerApi';
import AdminPartnerPanel from './AdminPartnerPanel';

interface Props {
  initialTab?: 'partner' | 'admin';
  onNavigate: (path: string) => void;
}

export default function PartnerPortal({ initialTab = 'partner', onNavigate }: Props) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState<'partner' | 'admin'>(initialTab);
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [payoutSubmitting, setPayoutSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  const [data, setData] = useState<{
    user: any;
    settings: ProgramSettings;
    network: { level1: any[]; level2: any[]; level3: any[] };
    commissions: any[];
    payouts: any[];
    myProjects?: any[];
  } | null>(null);

  const [authForm, setAuthForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    referralCode: '',
  });
  const [couponPreview, setCouponPreview] = useState('');
  const [payoutForm, setPayoutForm] = useState({ amount: '', upi_or_bank: '' });
  const [treeLevel, setTreeLevel] = useState<1 | 2 | 3>(1);

  const loadDashboard = async () => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<NonNullable<typeof data>>('/api/partner');
      setData(res);
      if (initialTab === 'admin' && res.user?.role === 'admin') setTab('admin');
    } catch {
      setToken('');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const checkCoupon = async (code: string) => {
    setAuthForm((f) => ({ ...f, referralCode: code.toUpperCase() }));
    if (code.trim().length < 3) {
      setCouponPreview('');
      return;
    }
    try {
      const res = await apiFetch<{ valid: boolean; partnerName: string; discountPct: number }>(
        `/api/coupons?code=${encodeURIComponent(code.trim())}`,
      );
      setCouponPreview(`Valid! Referred by ${res.partnerName} (${res.discountPct}% discount on first project)`);
    } catch {
      setCouponPreview('Coupon code not found');
    }
  };

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setAuthSubmitting(true);
    try {
      const res = await apiFetch<{ token: string }>(`/api/auth?action=${authMode}`, {
        method: 'POST',
        body: JSON.stringify(
          authMode === 'login'
            ? { identifier: authForm.phone, password: authForm.password }
            : authForm,
        ),
      });
      setToken(res.token);
      await loadDashboard();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const requestPayout = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setPayoutSubmitting(true);
    try {
      await apiFetch('/api/partner', {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(payoutForm.amount),
          upi_or_bank: payoutForm.upi_or_bank,
        }),
      });
      setPayoutForm({ amount: '', upi_or_bank: '' });
      setNotice('Payout request submitted!');
      await loadDashboard();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPayoutSubmitting(false);
    }
  };

  const logout = () => {
    setToken('');
    setData(null);
    onNavigate('/');
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm text-slate-400">
        Loading Partner Portal...
      </div>
    );
  }

  if (!data) {
    return (
      <section className="mx-auto max-w-md px-4 py-16">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </button>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-white">Navjivan Growth Partner</h1>
          <p className="mt-1 text-xs text-slate-400">
            Sign in or register to get your unique coupon code &amp; track your 3-level commissions.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-950 p-1">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setAuthMode(m);
                  setError('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold capitalize transition ${
                  authMode === m ? 'bg-sky-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Partner Login' : 'Join as Partner'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="mt-5 space-y-3.5">
            {authMode === 'register' && (
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            )}
            <input
              type="text"
              required
              placeholder={authMode === 'login' ? 'Phone or Email *' : 'WhatsApp / Phone Number *'}
              value={authForm.phone}
              onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            {authMode === 'register' && (
              <input
                type="email"
                placeholder="Email (optional)"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            )}
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars) *"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            {authMode === 'register' && (
              <div>
                <input
                  type="text"
                  placeholder="Referral Coupon Code (optional)"
                  value={authForm.referralCode}
                  onChange={(e) => checkCoupon(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm uppercase text-white"
                />
                {couponPreview && <p className="mt-1 text-[11px] text-cyan-400">{couponPreview}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 py-3 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60"
            >
              {authSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {authSubmitting
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Partner Account'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const { user, settings, network, commissions, payouts, myProjects = [] } = data;
  const shareText = `àª¨àª®àª¸à«àª¤à«‡! Navjivan Infotech (Website, E-Commerce & Mobile App Development) àªªàª° àª®àª¾àª°à«‹ àª°à«‡àª«àª°àª² àª•à«àªªàª¨ àª•à«‹àª¡ *${user.coupon_code}* àªµàª¾àªªàª°à«‹ àª…àª¨à«‡ àª¸à«€àª§à«àª‚ *${settings.discount_pct}% àª¡àª¿àª¸à«àª•àª¾àª‰àª¨à«àªŸ* àª®à«‡àª³àªµà«‹!\n\nàª¸àª‚àªªàª°à«àª•: ${window.location.origin}`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const copyCode = () => {
    navigator.clipboard.writeText(user.coupon_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const activeTreeRows =
    treeLevel === 1 ? network.level1 : treeLevel === 2 ? network.level2 : network.level3;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </button>
          <h1 className="text-2xl font-bold text-white">Welcome, {user.name}</h1>
          <p className="text-xs text-slate-400">Navjivan Growth Partner Dashboard</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user.role === 'admin' && (
            <div className="flex rounded-xl border border-slate-800 bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setTab('partner')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === 'partner' ? 'bg-sky-700 text-white' : 'text-slate-300'
                }`}
              >
                Partner View
              </button>
              <button
                type="button"
                onClick={() => setTab('admin')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === 'admin' ? 'bg-sky-700 text-white' : 'text-slate-300'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Settings
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {tab === 'admin' && user.role === 'admin' ? (
        <div className="mt-8">
          <AdminPartnerPanel />
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {notice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {notice}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          {/* Coupon + Wallet Stats */}
          <div className="grid gap-5 lg:grid-cols-4">
            <div className="rounded-2xl border border-cyan-500/40 bg-cyan-500/10 p-5 lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Your Unique Coupon Code ({settings.discount_pct}% Client Discount)
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="rounded-xl border border-cyan-400/40 bg-slate-950 px-4 py-2 font-mono text-xl font-bold tracking-wider text-white">
                  {user.coupon_code}
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share on WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Wallet className="h-4 w-4 text-emerald-400" />
                Approved Wallet
              </div>
              <p className="mt-2 text-2xl font-bold text-emerald-400">
                â‚¹{Number(user.wallet_balance).toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Min payout: â‚¹{settings.min_withdrawal}</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Clock className="h-4 w-4 text-amber-400" />
                Pending Balance
              </div>
              <p className="mt-2 text-2xl font-bold text-amber-300">
                â‚¹{Number(user.pending_balance).toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Approved after 100% client payment</p>
            </div>
          </div>

          {/* Network Tree + Withdrawal */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-base font-bold text-white">My 3-Level Network</h2>
                </div>
                <div className="flex gap-1.5">
                  {([1, 2, 3] as const).map((lvl) => {
                    const count =
                      lvl === 1
                        ? network.level1.length
                        : lvl === 2
                          ? network.level2.length
                          : network.level3.length;
                    const pct =
                      lvl === 1
                        ? settings.level1_pct
                        : lvl === 2
                          ? settings.level2_pct
                          : settings.level3_pct;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setTreeLevel(lvl)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          treeLevel === lvl
                            ? 'bg-sky-700 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        L{lvl} ({pct}%) â€¢ {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 divide-y divide-slate-800/70">
                {activeTreeRows.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-semibold text-white">{m.name}</span>
                      <span className="ml-2 text-slate-400">{m.phone}</span>
                    </div>
                    <span className="font-mono text-cyan-300">{m.coupon_code}</span>
                  </div>
                ))}
                {activeTreeRows.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No Level {treeLevel} partners yet. Share your coupon code to grow your network!
                  </p>
                )}
              </div>
            </div>

            <form onSubmit={requestPayout} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-base font-bold text-white">Request Withdrawal</h2>
              <p className="mt-1 text-xs text-slate-400">
                Minimum withdrawal is â‚¹{settings.min_withdrawal}.
              </p>
              <div className="mt-4 space-y-3">
                <input
                  type="number"
                  required
                  min={settings.min_withdrawal}
                  placeholder={`Amount (min â‚¹${settings.min_withdrawal})`}
                  value={payoutForm.amount}
                  onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="UPI ID or Bank Account Details"
                  value={payoutForm.upi_or_bank}
                  onChange={(e) => setPayoutForm({ ...payoutForm, upi_or_bank: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={payoutSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
                >
                  {payoutSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {payoutSubmitting ? 'Submitting...' : 'Submit Payout Request'}
                </button>
              </div>

              {payouts.length > 0 && (
                <div className="mt-5 border-t border-slate-800 pt-4">
                  <p className="text-xs font-semibold text-slate-300">Recent Payouts</p>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {payouts.slice(0, 4).map((p) => (
                      <div key={p.id} className="flex justify-between text-slate-400">
                        <span>â‚¹{Number(p.amount).toLocaleString('en-IN')}</span>
                        <span className="capitalize text-slate-200">{p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* My Assigned Projects */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-cyan-400" />
              <h2 className="text-base font-bold text-white">My Projects</h2>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Project</th>
                    <th className="py-2 pr-4">Total</th>
                    <th className="py-2 pr-4">Discount</th>
                    <th className="py-2 pr-4">Final Bill</th>
                    <th className="py-2">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {myProjects.map((proj) => (
                    <tr key={proj.id}>
                      <td className="py-2.5 pr-4 font-semibold text-white">{proj.project_title}</td>
                      <td className="py-2.5 pr-4">â‚¹{Number(proj.project_amount).toLocaleString('en-IN')}</td>
                      <td className="py-2.5 pr-4 text-cyan-400">
                        {Number(proj.discount_amount) > 0
                          ? `-â‚¹${Number(proj.discount_amount).toLocaleString('en-IN')}`
                          : 'â€”'}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-emerald-400">
                        â‚¹{Number(proj.final_amount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            proj.payment_status === 'paid'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {proj.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {myProjects.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No projects assigned to your phone number yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Commission History */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-base font-bold text-white">Commission History</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Client / Project</th>
                    <th className="py-2 pr-4">Level</th>
                    <th className="py-2 pr-4">Rate</th>
                    <th className="py-2 pr-4">Commission</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {commissions.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-4">
                        <span className="font-semibold text-white">{c.client_name}</span> â€” {c.project_title}
                      </td>
                      <td className="py-2.5 pr-4">Level {c.level}</td>
                      <td className="py-2.5 pr-4">{c.percentage}%</td>
                      <td className="py-2.5 pr-4 font-semibold text-emerald-400">
                        â‚¹{Number(c.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            c.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {commissions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No commissions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
