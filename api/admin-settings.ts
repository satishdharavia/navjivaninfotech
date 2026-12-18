import { getPool, getSettings, json, readBody, requireAuth } from './_lib.js';

export default async function handler(req: any, res: any) {
  try {
    const db = getPool();
    const admin = await requireAuth(req, res, db, 'admin');
    if (!admin) return;

    if (req.method === 'GET') {
      const settings = await getSettings(db);
      return json(res, 200, { settings });
    }

    if (req.method === 'PUT') {
      const body = await readBody(req);
      const discount_pct = Number(body.discount_pct);
      const level1_pct = Number(body.level1_pct);
      const level2_pct = Number(body.level2_pct);
      const level3_pct = Number(body.level3_pct);
      const renewal_pct = Number(body.renewal_pct);
      const min_withdrawal = Number(body.min_withdrawal);

      const vals = [discount_pct, level1_pct, level2_pct, level3_pct, renewal_pct, min_withdrawal];
      if (vals.some((v) => Number.isNaN(v) || v < 0)) {
        return json(res, 400, { error: 'All percentage and payout fields must be valid non-negative numbers.' });
      }
      if (discount_pct + level1_pct + level2_pct + level3_pct > 50) {
        return json(res, 400, { error: 'Total discount + commission cannot exceed 50%.' });
      }

      await db.query(
        `UPDATE partner_settings
         SET discount_pct = ?,
             level1_pct = ?,
             level2_pct = ?,
             level3_pct = ?,
             renewal_pct = ?,
             min_withdrawal = ?
         WHERE id = 1`,
        vals,
      );

      const settings = await getSettings(db);
      return json(res, 200, { settings });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err: any) {
    return json(res, 500, { error: err?.message || 'Server error' });
  }
}
