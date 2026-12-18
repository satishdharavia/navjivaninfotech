import { useEffect, useState, type FormEvent } from 'react';
import { Settings, PlusCircle, CheckCircle2, Wallet, AlertTriangle } from 'lucide-react';
import { apiFetch, type ProgramSettings } from '../lib/partnerApi';

export default function AdminPartnerPanel() {
  const [settings, setSettings] = useState<ProgramSettings>({
    discount_pct: 10,
    level1_pct: 3,
    level2_pct: 1.5,
    level3_pct: 0.5,
    renewal_pct: 3,
    min_withdrawal: 500,
  });
  const [referrals, setReferrals] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const [newRef, setNewRef] = useState({
    client_name: '',
    client_phone: '',
    project_title: 'Website / App Project',
    project_amount: '20000',
    coupon_used: '',
    is_renewal: false,
  });

  const loadAll = async () => {
    try {
      const [sRes, rRes, pRes] = await Promise.all([
        apiFetch<{ settings: ProgramSettings }>('/api/admin-settings'),
        apiFetch<{ referrals: any[] }>('/api/admin-referrals'),
        apiFetch<{ payouts: any[] }>('/api/admin-payouts'),
      ]);
      if (sRes.settings) {
        setSettings({
          discount_pct: Number(sRes.settings.discount_pct),
          level1_pct: Number(sRes.settings.level1_pct),
          level2_pct: Number(sRes.settings.level2_pct),
          level3_pct: Number(sRes.settings.level3_pct),
          renewal_pct: Number(sRes.settings.renewal_pct),
          min_withdrawal: Number(sRes.settings.min_withdrawal),
        });
      }
      setReferrals(rRes.referrals || []);
      setPayouts(pRes.payouts || []);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const totalMarginCost =
    Number(settings.discount_pct) +
    Number(settings.level1_pct) +
    Number(settings.level2_pct) +
    Number(settings.level3_pct);

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/admin-settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setMsg('Percentage settings saved successfully.');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const createReferral = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/admin-referrals', {
        method: 'POST',
        body: JSON.stringify({
          ...newRef,
          project_amount: Number(newRef.project_amount),
        }),
      });
      setNewRef({
        client_name: '',
        client_phone: '',
        project_title: 'Website / App Project',
        project_amount: '20000',
        coupon_used: '',
        is_renewal: false,
      });
      setMsg('Project logged & 3-level pending commissions calculated.');
      loadAll();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const markPaid = async (id: number) => {
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/admin-referrals', {
        method: 'PATCH',
        body: JSON.stringify({ id }),
      });
      setMsg('Payment marked paid & commissions moved to partner wallets.');
      loadAll();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const updatePayout = async (id: number, status: 'paid' | 'rejected') => {
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/admin-payouts', {
        method: 'PATCH',
        body: JSON.stringify({ id, status }),
      });
      setMsg(`Payout #${id} marked as ${status}.`);
      loadAll();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {err}
        </div>
      )}

      {/* Percentage Settings */}
      <form onSubmit={saveSettings} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Commission &amp; Discount Percentage Settings</h2>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              totalMarginCost > 18
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {totalMarginCost > 18 && <AlertTriangle className="h-3.5 w-3.5" />}
            Total Cost: {totalMarginCost.toFixed(2)}% (Recommended ≤ 18%)
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { key: 'discount_pct', label: 'Client Discount (%)' },
            { key: 'level1_pct', label: 'Level 1 Direct (%)' },
            { key: 'level2_pct', label: 'Level 2 Indirect (%)' },
            { key: 'level3_pct', label: 'Level 3 Top (%)' },
            { key: 'renewal_pct', label: 'Renewal / AMC (%)' },
            { key: 'min_withdrawal', label: 'Min Payout (₹)' },
          ].map((f) => (
            <div key={f.key}>
              <label htmlFor={`set-${f.key}`} className="mb-1.5 block text-xs font-medium text-slate-300">
                {f.label}
              </label>
              <input
                id={`set-${f.key}`}
                type="number"
                step="0.1"
                min="0"
                required
                value={(settings as any)[f.key]}
                onChange={(e) => setSettings({ ...settings, [f.key]: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Percentage Settings'}
        </button>
      </form>

      {/* Log New Client Project / Referral */}
      <form onSubmit={createReferral} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2.5">
          <PlusCircle className="h-5 w-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">Add Client Project &amp; Apply Coupon</h2>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            required
            placeholder="Client Name *"
            value={newRef.client_name}
            onChange={(e) => setNewRef({ ...newRef, client_name: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            required
            placeholder="Client Phone *"
            value={newRef.client_phone}
            onChange={(e) => setNewRef({ ...newRef, client_phone: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            required
            placeholder="Project Title"
            value={newRef.project_title}
            onChange={(e) => setNewRef({ ...newRef, project_title: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="number"
            required
            min="1"
            placeholder="Amount (₹) *"
            value={newRef.project_amount}
            onChange={(e) => setNewRef({ ...newRef, project_amount: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Coupon Code (optional)"
            value={newRef.coupon_used}
            onChange={(e) => setNewRef({ ...newRef, coupon_used: e.target.value.toUpperCase() })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm uppercase text-white"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={newRef.is_renewal}
              onChange={(e) => setNewRef({ ...newRef, is_renewal: e.target.checked })}
              className="rounded border-slate-700 bg-slate-950"
            />
            This is a Hosting / AMC Renewal ({settings.renewal_pct}% commission, no new-client discount)
          </label>
          <button
            type="submit"
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            Create Project &amp; Calculate Commissions
          </button>
        </div>
      </form>

      {/* Referrals Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h3 className="text-base font-bold text-white">Client Projects &amp; Payment Approvals</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4">Client</th>
                <th className="py-2 pr-4">Project</th>
                <th className="py-2 pr-4">Coupon</th>
                <th className="py-2 pr-4">Final Bill</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {referrals.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-white">{r.client_name}</div>
                    <div className="text-slate-400">{r.client_phone}</div>
                  </td>
                  <td className="py-3 pr-4">
                    {r.project_title}
                    {r.is_renewal && (
                      <span className="ml-1.5 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] text-cyan-300">
                        Renewal
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-indigo-300">{r.coupon_used || '—'}</td>
                  <td className="py-3 pr-4">
                    ₹{Number(r.final_amount).toLocaleString('en-IN')}{' '}
                    {Number(r.discount_amount) > 0 && (
                      <span className="text-emerald-400">(-₹{Number(r.discount_amount).toLocaleString('en-IN')})</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        r.payment_status === 'paid'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {r.payment_status}
                    </span>
                  </td>
                  <td className="py-3">
                    {r.payment_status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => markPaid(r.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {referrals.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No projects logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Requests */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white">Partner Payout Requests</h3>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4">Partner</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2 pr-4">UPI / Bank</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-semibold text-white">
                    {p.partner_name} ({p.partner_phone})
                  </td>
                  <td className="py-3 pr-4 font-semibold text-emerald-400">
                    ₹{Number(p.amount).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 pr-4">{p.upi_or_bank}</td>
                  <td className="py-3 pr-4">{p.status}</td>
                  <td className="py-3">
                    {p.status === 'requested' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updatePayout(p.id, 'paid')}
                          className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-600"
                        >
                          Mark Paid
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePayout(p.id, 'rejected')}
                          className="rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-600"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {payouts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No payout requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
