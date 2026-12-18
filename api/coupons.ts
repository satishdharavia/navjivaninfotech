import { getPool, getSettings, json } from './_lib.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });

  try {
    const db = getPool();
    const settings = await getSettings(db);
    const code = String(req.query?.code || '').trim().toUpperCase();

    if (!code) {
      return json(res, 200, { settings });
    }

    const [rows] = await db.query<any[]>(
      'SELECT id, name, coupon_code FROM partners WHERE UPPER(coupon_code) = ? LIMIT 1',
      [code],
    );

    if (!rows[0]) {
      return json(res, 404, { valid: false, error: 'Coupon code not found.' });
    }

    return json(res, 200, {
      valid: true,
      couponCode: rows[0].coupon_code,
      partnerName: rows[0].name,
      discountPct: settings.discount_pct,
      settings,
    });
  } catch (err: any) {
    return json(res, 500, { error: err?.message || 'Server error' });
  }
}
