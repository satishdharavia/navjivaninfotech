import { useEffect, useState, type FormEvent } from 'react';
import {
  Settings,
  PlusCircle,
  CheckCircle2,
  Wallet,
  AlertTriangle,
  Users,
  Pencil,
  Trash2,
  GitFork,
  X,
  Loader2,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import { apiFetch, type ProgramSettings } from '../lib/partnerApi';

interface PartnerRow {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  role: 'partner' | 'admin';
  coupon_code: string;
  referred_by: number | null;
  upline_name?: string | null;
  upline_code?: string | null;
  wallet_balance: number;
  pending_balance: number;
}

function TreeNode({
  partner,
  all,
  depth = 0,
  onEdit,
  onDelete,
}: {
  partner: PartnerRow;
  all: PartnerRow[];
  depth?: number;
  onEdit: (p: PartnerRow) => void;
  onDelete: (p: PartnerRow) => void;
}) {
  const children = all.filter((p) => p.referred_by === partner.id);
  return (
    <div className={depth > 0 ? 'ml-5 border-l border-slate-800 pl-4' : ''}>
      <div className="my-1.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
            {partner.coupon_code}
          </span>
          <span className="font-semibold text-white">{partner.name}</span>
          <span className="text-slate-400">{partner.phone}</span>
          {partner.role === 'admin' && (
            <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
              Admin
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-emerald-400">
            ₹{Number(partner.wallet_balance).toLocaleString('en-IN')}
          </span>
          <span className="text-amber-300">
            (Pending ₹{Number(partner.pending_balance).toLocaleString('en-IN')})
          </span>
          <button
            type="button"
            onClick={() => onEdit(partner)}
            className="text-slate-300 hover:text-cyan-400"
            title="Edit Partner"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(partner)}
            className="text-slate-400 hover:text-rose-400"
            title="Delete Partner"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {children.map((child) => (
        <TreeNode
          key={child.id}
          partner={child}
          all={all}
          depth={depth + 1}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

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
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<{
    summary: { totalVisits: number; todayVisits: number; uniqueIpsTotal: number; uniqueIpsToday: number };
    dailyReport: { date: string; visits: number; unique_ips: number }[];
    ipReport: { ip_address: string; visits: number; today_visits: number; last_visit: string; pages: string }[];
  }>({
    summary: { totalVisits: 0, todayVisits: 0, uniqueIpsTotal: 0, uniqueIpsToday: 0 },
    dailyReport: [],
    ipReport: [],
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingPartner, setSavingPartner] = useState(false);
  const [savingRef, setSavingRef] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Referral Create / Edit state
  const [editingRefId, setEditingRefId] = useState<number | null>(null);
  const [newRef, setNewRef] = useState({
    client_name: '',
    client_phone: '',
    project_title: 'Website / App Project',
    project_amount: '20000',
    coupon_used: '',
    is_renewal: false,
  });

  // Partner Create / Edit state
  const [editingPartnerId, setEditingPartnerId] = useState<number | null>(null);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    coupon_code: '',
    role: 'partner' as 'partner' | 'admin',
    referred_by: '',
  });
  const [partnerView, setPartnerView] = useState<'tree' | 'table'>('tree');

  const loadAll = async () => {
    try {
      const [sRes, rRes, ptRes, pRes, aRes] = await Promise.all([
        apiFetch<{ settings: ProgramSettings }>('/api/admin-settings'),
        apiFetch<{ referrals: any[] }>('/api/admin-referrals'),
        apiFetch<{ partners: PartnerRow[] }>('/api/admin-partners'),
        apiFetch<{ payouts: any[] }>('/api/admin-payouts'),
        apiFetch<typeof analytics>('/api/analytics'),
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
      setPartners(ptRes.partners || []);
      setPayouts(pRes.payouts || []);
      if (aRes?.summary) setAnalytics(aRes);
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

  const resetPartnerForm = () => {
    setEditingPartnerId(null);
    setPartnerForm({
      name: '',
      phone: '',
      email: '',
      password: '',
      coupon_code: '',
      role: 'partner',
      referred_by: '',
    });
  };

  const savePartner = async (e: FormEvent) => {
    e.preventDefault();
    setSavingPartner(true);
    setMsg('');
    setErr('');
    try {
      const payload = {
        ...partnerForm,
        id: editingPartnerId,
        referred_by: partnerForm.referred_by ? Number(partnerForm.referred_by) : null,
      };
      if (editingPartnerId) {
        await apiFetch('/api/admin-partners', { method: 'PUT', body: JSON.stringify(payload) });
        setMsg('Partner updated successfully.');
      } else {
        await apiFetch('/api/admin-partners', { method: 'POST', body: JSON.stringify(payload) });
        setMsg('New partner created successfully.');
      }
      resetPartnerForm();
      await loadAll();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSavingPartner(false);
    }
  };

  const startEditPartner = (p: PartnerRow) => {
    setEditingPartnerId(p.id);
    setPartnerForm({
      name: p.name,
      phone: p.phone,
      email: p.email || '',
      password: '',
      coupon_code: p.coupon_code,
      role: p.role,
      referred_by: p.referred_by ? String(p.referred_by) : '',
    });
  };

  const deletePartner = async (p: PartnerRow) => {
    if (!window.confirm(`Delete partner "${p.name}" (${p.coupon_code})?`)) return;
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/admin-partners?id=${p.id}`, { method: 'DELETE' });
      setMsg(`Partner "${p.name}" deleted.`);
      loadAll();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const resetRefForm = () => {
    setEditingRefId(null);
    setNewRef({
      client_name: '',
      client_phone: '',
      project_title: 'Website / App Project',
      project_amount: '20000',
      coupon_used: '',
      is_renewal: false,
    });
  };

  const saveReferral = async (e: FormEvent) => {
    e.preventDefault();
    setSavingRef(true);
    setMsg('');
    setErr('');
    try {
      const payload = {
        ...newRef,
        id: editingRefId,
        project_amount: Number(newRef.project_amount),
      };
      if (editingRefId) {
        await apiFetch('/api/admin-referrals', { method: 'PUT', body: JSON.stringify(payload) });
        setMsg('Project updated & commissions recalculated.');
      } else {
        await apiFetch('/api/admin-referrals', { method: 'POST', body: JSON.stringify(payload) });
        setMsg('Project logged & 3-level pending commissions calculated.');
      }
      resetRefForm();
      await loadAll();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSavingRef(false);
    }
  };

  const startEditReferral = (r: any) => {
    setEditingRefId(r.id);
    setNewRef({
      client_name: r.client_name,
      client_phone: r.client_phone,
      project_title: r.project_title,
      project_amount: String(r.project_amount),
      coupon_used: r.coupon_used || '',
      is_renewal: Boolean(r.is_renewal),
    });
  };

  const deleteReferral = async (r: any) => {
    if (!window.confirm(`Delete project "${r.project_title}" for ${r.client_name}?`)) return;
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/admin-referrals?id=${r.id}`, { method: 'DELETE' });
      setMsg('Project deleted & commissions reversed.');
      loadAll();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const markPaid = async (id: number) => {
    setBusyId(`paid-${id}`);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/admin-referrals', {
        method: 'PATCH',
        body: JSON.stringify({ id }),
      });
      setMsg('Payment marked paid & commissions moved to partner wallets.');
      await loadAll();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const updatePayout = async (id: number, status: 'paid' | 'rejected') => {
    setBusyId(`payout-${id}`);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/admin-payouts', {
        method: 'PATCH',
        body: JSON.stringify({ id, status }),
      });
      setMsg(`Payout #${id} marked as ${status}.`);
      await loadAll();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const rootPartners = partners.filter(
    (p) => !p.referred_by || !partners.some((parent) => parent.id === p.referred_by),
  );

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
            <Settings className="h-5 w-5 text-cyan-400" />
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

        <div className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { key: 'discount_pct', label: 'Client Discount (%)' },
            { key: 'level1_pct', label: 'Level 1 Direct (%)' },
            { key: 'level2_pct', label: 'Level 2 Indirect (%)' },
            { key: 'level3_pct', label: 'Level 3 Top (%)' },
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
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? 'Saving...' : 'Save Percentage Settings'}
        </button>
      </form>

      {/* Partners CRUD + Tree View */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              {editingPartnerId ? 'Edit Partner' : 'Partners Management & Tree'}
            </h2>
          </div>
          <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setPartnerView('tree')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold ${
                partnerView === 'tree' ? 'bg-sky-700 text-white' : 'text-slate-400'
              }`}
            >
              <GitFork className="h-3.5 w-3.5" />
              Tree View
            </button>
            <button
              type="button"
              onClick={() => setPartnerView('table')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                partnerView === 'table' ? 'bg-sky-700 text-white' : 'text-slate-400'
              }`}
            >
              Table View ({partners.length})
            </button>
          </div>
        </div>

        <form onSubmit={savePartner} className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Partner Name *"
            value={partnerForm.name}
            onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            required
            placeholder="Phone *"
            value={partnerForm.phone}
            onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={partnerForm.email}
            onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            required={!editingPartnerId}
            minLength={6}
            placeholder={editingPartnerId ? 'New Password (leave blank to keep)' : 'Password (min 6 chars) *'}
            value={partnerForm.password}
            onChange={(e) => setPartnerForm({ ...partnerForm, password: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Coupon Code (auto if blank)"
            value={partnerForm.coupon_code}
            onChange={(e) => setPartnerForm({ ...partnerForm, coupon_code: e.target.value.toUpperCase() })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm uppercase text-white"
          />
          <select
            aria-label="Upline Partner"
            value={partnerForm.referred_by}
            onChange={(e) => setPartnerForm({ ...partnerForm, referred_by: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="">Top Level (No Upline)</option>
            {partners
              .filter((p) => p.id !== editingPartnerId)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  Under: {p.name} ({p.coupon_code})
                </option>
              ))}
          </select>
          <select
            aria-label="Partner Role"
            value={partnerForm.role}
            onChange={(e) => setPartnerForm({ ...partnerForm, role: e.target.value as 'partner' | 'admin' })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="partner">Partner</option>
            <option value="admin">Admin</option>
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={savingPartner}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-600 disabled:opacity-60"
            >
              {savingPartner && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {savingPartner
                ? 'Saving...'
                : editingPartnerId
                  ? 'Update Partner'
                  : 'Add Partner'}
            </button>
            {editingPartnerId && (
              <button
                type="button"
                onClick={resetPartnerForm}
                className="inline-flex items-center rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {partnerView === 'tree' ? (
          <div>
            {rootPartners.map((root) => (
              <TreeNode
                key={root.id}
                partner={root}
                all={partners}
                onEdit={startEditPartner}
                onDelete={deletePartner}
              />
            ))}
            {partners.length === 0 && (
              <p className="py-4 text-center text-xs text-slate-500">No partners yet.</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-4">Name / Phone</th>
                  <th className="py-2 pr-4">Coupon</th>
                  <th className="py-2 pr-4">Upline (Tree)</th>
                  <th className="py-2 pr-4">Wallet</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {partners.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4">
                      <div className="font-semibold text-white">{p.name}</div>
                      <div className="text-slate-400">{p.phone}</div>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-cyan-300">{p.coupon_code}</td>
                    <td className="py-2.5 pr-4">
                      {p.upline_name ? `${p.upline_name} (${p.upline_code})` : 'Top Level'}
                    </td>
                    <td className="py-2.5 pr-4 text-emerald-400">
                      ₹{Number(p.wallet_balance).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEditPartner(p)}
                          className="rounded border border-slate-700 px-2 py-1 text-slate-300 hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePartner(p)}
                          className="rounded border border-rose-500/40 px-2 py-1 text-rose-300 hover:bg-rose-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Client Project / Referral */}
      <form onSubmit={saveReferral} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              {editingRefId ? 'Edit Client Project' : 'Add Client Project & Apply Coupon'}
            </h2>
          </div>
          {editingRefId && (
            <button
              type="button"
              onClick={resetRefForm}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" /> Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-4">
          <label htmlFor="select-client-partner" className="mb-1.5 block text-xs font-medium text-slate-300">
            Select Registered Client / Partner (Auto-fills Name, Phone &amp; Upline Coupon)
          </label>
          <select
            id="select-client-partner"
            value=""
            onChange={(e) => {
              const chosen = partners.find((p) => String(p.id) === e.target.value);
              if (chosen) {
                setNewRef((prev) => ({
                  ...prev,
                  client_name: chosen.name,
                  client_phone: chosen.phone,
                  coupon_used: chosen.upline_code || prev.coupon_used,
                }));
              }
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:max-w-md"
          >
            <option value="">-- Choose Client from Partners List (or type below) --</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.phone}){p.upline_code ? ` — Referred by ${p.upline_code}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
          <select
            aria-label="Coupon Code"
            value={newRef.coupon_used}
            onChange={(e) => setNewRef({ ...newRef, coupon_used: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="">No Coupon Code</option>
            {partners.map((p) => (
              <option key={p.id} value={p.coupon_code}>
                {p.coupon_code} ({p.name})
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={savingRef}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
          >
            {savingRef && <Loader2 className="h-4 w-4 animate-spin" />}
            {savingRef
              ? 'Processing...'
              : editingRefId
                ? 'Update Project'
                : 'Create Project & Calculate Commissions'}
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
                <th className="py-2">Actions</th>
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
                    {Boolean(r.is_renewal) && (
                      <span className="ml-1.5 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] text-cyan-300">
                        Renewal
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-cyan-300">{r.coupon_used || '—'}</td>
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
                    <div className="flex flex-wrap items-center gap-2">
                      {r.payment_status === 'pending' && (
                        <button
                          type="button"
                          disabled={busyId === `paid-${r.id}`}
                          onClick={() => markPaid(r.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
                        >
                          {busyId === `paid-${r.id}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Mark Paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startEditReferral(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReferral(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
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

      {/* Visitor & Daily IP Report */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Site Visits &amp; Daily IP Report</h2>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs text-slate-400">Total Page Opens</p>
            <p className="mt-1 text-2xl font-bold text-cyan-400">{analytics.summary.totalVisits}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs text-slate-400">Today&apos;s Opens</p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">{analytics.summary.todayVisits}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs text-slate-400">Unique IPs (Total)</p>
            <p className="mt-1 text-2xl font-bold text-white">{analytics.summary.uniqueIpsTotal}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs text-slate-400">Unique IPs (Today)</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{analytics.summary.uniqueIpsToday}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">Daily Report (Last 30 Days)</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Opens</th>
                    <th className="py-2">Unique IPs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {analytics.dailyReport.map((d) => (
                    <tr key={d.date}>
                      <td className="py-2 pr-4 font-mono text-white">{d.date}</td>
                      <td className="py-2 pr-4 font-semibold text-emerald-400">{d.visits}</td>
                      <td className="py-2 text-cyan-300">{d.unique_ips}</td>
                    </tr>
                  ))}
                  {analytics.dailyReport.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-4 text-center text-slate-500">
                        No visits recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-white">IP-Wise Open Count</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">IP Address</th>
                    <th className="py-2 pr-3">Total Opens</th>
                    <th className="py-2 pr-3">Today</th>
                    <th className="py-2">Pages</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {analytics.ipReport.map((row) => (
                    <tr key={row.ip_address}>
                      <td className="py-2 pr-3 font-mono text-white">{row.ip_address}</td>
                      <td className="py-2 pr-3 font-semibold text-emerald-400">{row.visits}</td>
                      <td className="py-2 pr-3 text-cyan-300">{row.today_visits}</td>
                      <td className="py-2 text-slate-400">{row.pages}</td>
                    </tr>
                  ))}
                  {analytics.ipReport.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-500">
                        No IP visits recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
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
