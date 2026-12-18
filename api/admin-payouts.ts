import { getPool, json, readBody, requireAuth } from './_lib.js';

export default async function handler(req: any, res: any) {
  try {
    const db = getPool();
    const admin = await requireAuth(req, res, db, 'admin');
    if (!admin) return;

    if (req.method === 'GET') {
      const [rows] = await db.query<any[]>(
        `SELECT pr.*, p.name AS partner_name, p.phone AS partner_phone
         FROM payout_requests pr
         JOIN partners p ON p.id = pr.partner_id
         ORDER BY pr.created_at DESC
         LIMIT 100`,
      );
      return json(res, 200, { payouts: rows });
    }

    if (req.method === 'PATCH') {
      const body = await readBody(req);
      const id = Number(body.id);
      const status = body.status as 'paid' | 'rejected';
      if (!id || !['paid', 'rejected'].includes(status)) {
        return json(res, 400, { error: 'Valid payout id and status (paid|rejected) required.' });
      }

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [pRows] = await conn.query<any[]>('SELECT * FROM payout_requests WHERE id = ? FOR UPDATE', [id]);
        const payout = pRows[0];
        if (!payout || payout.status !== 'requested') {
          await conn.rollback();
          return json(res, 400, { error: 'Payout request not found or already processed.' });
        }

        await conn.query(
          'UPDATE payout_requests SET status = ?, processed_at = NOW() WHERE id = ?',
          [status, id],
        );

        if (status === 'rejected') {
          await conn.query(
            'UPDATE partners SET wallet_balance = wallet_balance + ? WHERE id = ?',
            [payout.amount, payout.partner_id],
          );
        }

        await conn.commit();
        return json(res, 200, { ok: true });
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
