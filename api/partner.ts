import { getPool, getSettings, json, readBody, requireAuth } from './_lib.js';

export default async function handler(req: any, res: any) {
  try {
    const db = getPool();
    const user = await requireAuth(req, res, db);
    if (!user) return;

    const settings = await getSettings(db);

    if (req.method === 'GET') {
      const [l1Rows] = await db.query<any[]>(
        'SELECT id, name, phone, coupon_code, created_at FROM partners WHERE referred_by = ? ORDER BY created_at DESC',
        [user.id],
      );
      const l1Ids = l1Rows.map((r) => r.id);

      let l2Rows: any[] = [];
      let l3Rows: any[] = [];

      if (l1Ids.length > 0) {
        const ph1 = l1Ids.map(() => '?').join(',');
        const [l2] = await db.query<any[]>(
          `SELECT id, name, phone, coupon_code, referred_by, created_at FROM partners WHERE referred_by IN (${ph1}) ORDER BY created_at DESC`,
          l1Ids,
        );
        l2Rows = l2;
        const l2Ids = l2Rows.map((r) => r.id);

        if (l2Ids.length > 0) {
          const ph2 = l2Ids.map(() => '?').join(',');
          const [l3] = await db.query<any[]>(
            `SELECT id, name, phone, coupon_code, referred_by, created_at FROM partners WHERE referred_by IN (${ph2}) ORDER BY created_at DESC`,
            l2Ids,
          );
          l3Rows = l3;
        }
      }

      const [commRows] = await db.query<any[]>(
        `SELECT c.id, c.level, c.percentage, c.amount, c.status, c.created_at,
                r.client_name, r.project_title, r.project_amount, r.is_renewal
         FROM commissions c
         JOIN referrals r ON r.id = c.referral_id
         WHERE c.partner_id = ?
         ORDER BY c.created_at DESC
         LIMIT 50`,
        [user.id],
      );

      const [payoutRows] = await db.query<any[]>(
        'SELECT id, amount, upi_or_bank, status, created_at, processed_at FROM payout_requests WHERE partner_id = ? ORDER BY created_at DESC',
        [user.id],
      );

      const [myProjects] = await db.query<any[]>(
        `SELECT id, project_title, project_amount, discount_amount, final_amount, coupon_used, payment_status, created_at
         FROM referrals
         WHERE client_phone = ?
         ORDER BY created_at DESC`,
        [user.phone],
      );

      return json(res, 200, {
        user,
        settings,
        network: { level1: l1Rows, level2: l2Rows, level3: l3Rows },
        commissions: commRows,
        payouts: payoutRows,
        myProjects,
      });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const amount = Number(body.amount || 0);
      const upiOrBank = String(body.upi_or_bank || '').trim();

      if (!upiOrBank) {
        return json(res, 400, { error: 'Please provide UPI ID or Bank details.' });
      }
      if (isNaN(amount) || amount < settings.min_withdrawal) {
        return json(res, 400, { error: `Minimum withdrawal is ₹${settings.min_withdrawal}.` });
      }

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [pRows] = await conn.query<any[]>('SELECT wallet_balance FROM partners WHERE id = ? FOR UPDATE', [user.id]);
        const balance = Number(pRows[0]?.wallet_balance || 0);
        if (amount > balance) {
          await conn.rollback();
          return json(res, 400, { error: 'Insufficient approved wallet balance.' });
        }

        await conn.query('UPDATE partners SET wallet_balance = wallet_balance - ? WHERE id = ?', [amount, user.id]);
        const [ins] = await conn.query<any>(
          'INSERT INTO payout_requests (partner_id, amount, upi_or_bank) VALUES (?, ?, ?)',
          [user.id, amount, upiOrBank],
        );
        await conn.commit();
        return json(res, 201, { payout: { id: ins.insertId, amount, upi_or_bank: upiOrBank, status: 'requested' } });
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err: any) {
    return json(res, 500, { error: err?.message || 'Server error' });
  }
}
