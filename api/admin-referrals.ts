import { getPool, getSettings, json, readBody, requireAuth } from './_lib.js';

async function createPendingCommissions(
  conn: any,
  referralId: number,
  partner: { id: number; referred_by: number | null },
  projectAmount: number,
  isRenewal: boolean,
  settings: Awaited<ReturnType<typeof getSettings>>,
) {
  const levelPcts = isRenewal
    ? [settings.renewal_pct]
    : [settings.level1_pct, settings.level2_pct, settings.level3_pct];

  let currentPartnerId: number | null = partner.id;
  for (let i = 0; i < levelPcts.length && currentPartnerId; i++) {
    const pct = levelPcts[i];
    const level = i + 1;
    const [pRow] = await conn.query('SELECT id, referred_by FROM partners WHERE id = ?', [currentPartnerId]);
    if (!pRow[0]) break;

    if (pct > 0) {
      const commAmt = Number(((projectAmount * pct) / 100).toFixed(2));
      await conn.query(
        `INSERT INTO commissions (referral_id, partner_id, level, percentage, amount, status)
         VALUES (?, ?, ?, ?, ?, 'pending')`,
        [referralId, currentPartnerId, level, pct, commAmt],
      );
      await conn.query(
        'UPDATE partners SET pending_balance = pending_balance + ? WHERE id = ?',
        [commAmt, currentPartnerId],
      );
    }
    currentPartnerId = pRow[0].referred_by;
  }
}

async function reverseReferralCommissions(conn: any, referralId: number) {
  const [commRows] = await conn.query(
    'SELECT partner_id, amount, status FROM commissions WHERE referral_id = ?',
    [referralId],
  );
  for (const c of commRows) {
    if (c.status === 'pending') {
      await conn.query(
        'UPDATE partners SET pending_balance = GREATEST(0, pending_balance - ?) WHERE id = ?',
        [c.amount, c.partner_id],
      );
    } else if (c.status === 'approved') {
      await conn.query(
        'UPDATE partners SET wallet_balance = GREATEST(0, wallet_balance - ?) WHERE id = ?',
        [c.amount, c.partner_id],
      );
    }
  }
  await conn.query('DELETE FROM commissions WHERE referral_id = ?', [referralId]);
}

export default async function handler(req: any, res: any) {
  try {
    const db = getPool();
    const admin = await requireAuth(req, res, db, 'admin');
    if (!admin) return;

    if (req.method === 'GET') {
      const [referrals] = await db.query<any[]>(
        `SELECT r.*, p.name AS partner_name
         FROM referrals r
         LEFT JOIN partners p ON p.id = r.partner_id
         ORDER BY r.created_at DESC
         LIMIT 100`,
      );
      const [partners] = await db.query<any[]>(
        'SELECT id, name, phone, coupon_code, role, wallet_balance, pending_balance, created_at FROM partners ORDER BY created_at DESC',
      );
      return json(res, 200, { referrals, partners });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const clientName = String(body.client_name || '').trim();
      const clientPhone = String(body.client_phone || '').trim();
      const projectTitle = String(body.project_title || 'Website / App Project').trim();
      const projectAmount = Number(body.project_amount || 0);
      const couponUsed = String(body.coupon_used || '').trim().toUpperCase();
      const isRenewal = Boolean(body.is_renewal);

      if (!clientName || !clientPhone || projectAmount <= 0) {
        return json(res, 400, { error: 'Client name, phone, and positive project amount are required.' });
      }

      const settings = await getSettings(db);
      const conn = await db.getConnection();

      try {
        await conn.beginTransaction();

        let partner: { id: number; referred_by: number | null } | null = null;
        if (couponUsed) {
          const [pRows] = await conn.query<any[]>(
            'SELECT id, referred_by FROM partners WHERE UPPER(coupon_code) = ?',
            [couponUsed],
          );
          if (!pRows[0]) {
            await conn.rollback();
            return json(res, 400, { error: `Coupon code "${couponUsed}" not found.` });
          }
          partner = pRows[0];
        }

        const discountPct = partner && !isRenewal ? settings.discount_pct : 0;
        const discountAmount = Number(((projectAmount * discountPct) / 100).toFixed(2));
        const finalAmount = Number((projectAmount - discountAmount).toFixed(2));

        const [ins] = await conn.query<any>(
          `INSERT INTO referrals
            (client_name, client_phone, project_title, project_amount, discount_pct, discount_amount, final_amount, coupon_used, partner_id, is_renewal)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            clientName,
            clientPhone,
            projectTitle,
            projectAmount,
            discountPct,
            discountAmount,
            finalAmount,
            couponUsed || null,
            partner ? partner.id : null,
            isRenewal,
          ],
        );

        const referralId = ins.insertId;
        if (partner) {
          await createPendingCommissions(conn, referralId, partner, projectAmount, isRenewal, settings);
        }

        await conn.commit();
        return json(res, 201, { referral: { id: referralId } });
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
    }

    if (req.method === 'PUT') {
      const body = await readBody(req);
      const id = Number(body.id);
      const clientName = String(body.client_name || '').trim();
      const clientPhone = String(body.client_phone || '').trim();
      const projectTitle = String(body.project_title || 'Website / App Project').trim();
      const projectAmount = Number(body.project_amount || 0);
      const couponUsed = String(body.coupon_used || '').trim().toUpperCase();
      const isRenewal = Boolean(body.is_renewal);

      if (!id || !clientName || !clientPhone || projectAmount <= 0) {
        return json(res, 400, { error: 'ID, client name, phone, and positive amount are required.' });
      }

      const settings = await getSettings(db);
      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [rRows] = await conn.query<any[]>('SELECT * FROM referrals WHERE id = ? FOR UPDATE', [id]);
        const existing = rRows[0];
        if (!existing) {
          await conn.rollback();
          return json(res, 404, { error: 'Referral not found.' });
        }

        if (existing.payment_status === 'paid') {
          await conn.query(
            'UPDATE referrals SET client_name = ?, client_phone = ?, project_title = ? WHERE id = ?',
            [clientName, clientPhone, projectTitle, id],
          );
          await conn.commit();
          return json(res, 200, { ok: true, note: 'Paid project info updated (amounts unchanged).' });
        }

        let partner: { id: number; referred_by: number | null } | null = null;
        if (couponUsed) {
          const [pRows] = await conn.query<any[]>(
            'SELECT id, referred_by FROM partners WHERE UPPER(coupon_code) = ?',
            [couponUsed],
          );
          if (!pRows[0]) {
            await conn.rollback();
            return json(res, 400, { error: `Coupon code "${couponUsed}" not found.` });
          }
          partner = pRows[0];
        }

        await reverseReferralCommissions(conn, id);

        const discountPct = partner && !isRenewal ? settings.discount_pct : 0;
        const discountAmount = Number(((projectAmount * discountPct) / 100).toFixed(2));
        const finalAmount = Number((projectAmount - discountAmount).toFixed(2));

        await conn.query(
          `UPDATE referrals
           SET client_name = ?, client_phone = ?, project_title = ?, project_amount = ?,
               discount_pct = ?, discount_amount = ?, final_amount = ?, coupon_used = ?,
               partner_id = ?, is_renewal = ?
           WHERE id = ?`,
          [
            clientName,
            clientPhone,
            projectTitle,
            projectAmount,
            discountPct,
            discountAmount,
            finalAmount,
            couponUsed || null,
            partner ? partner.id : null,
            isRenewal,
            id,
          ],
        );

        if (partner) {
          await createPendingCommissions(conn, id, partner, projectAmount, isRenewal, settings);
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

    if (req.method === 'PATCH') {
      const body = await readBody(req);
      const referralId = Number(body.id);
      if (!referralId) return json(res, 400, { error: 'Referral id is required.' });

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [rRows] = await conn.query<any[]>('SELECT * FROM referrals WHERE id = ? FOR UPDATE', [referralId]);
        const ref = rRows[0];
        if (!ref) {
          await conn.rollback();
          return json(res, 404, { error: 'Referral not found.' });
        }
        if (ref.payment_status === 'paid') {
          await clientRollback(conn);
          return json(res, 400, { error: 'Referral is already marked as paid.' });
        }

        await conn.query(
          "UPDATE referrals SET payment_status = 'paid', paid_at = NOW() WHERE id = ?",
          [referralId],
        );

        const [commRows] = await conn.query<any[]>(
          "SELECT id, partner_id, amount FROM commissions WHERE referral_id = ? AND status = 'pending'",
          [referralId],
        );

        for (const c of commRows) {
          await conn.query("UPDATE commissions SET status = 'approved' WHERE id = ?", [c.id]);
          await conn.query(
            'UPDATE partners SET pending_balance = GREATEST(0, pending_balance - ?), wallet_balance = wallet_balance + ? WHERE id = ?',
            [c.amount, c.amount, c.partner_id],
          );
        }

        await conn.commit();
        return json(res, 200, { ok: true, approvedCount: commRows.length });
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
    }

    if (req.method === 'DELETE') {
      const id = Number(req.query?.id || (await readBody(req).catch(() => ({}))).id);
      if (!id) return json(res, 400, { error: 'Referral id is required.' });

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        await reverseReferralCommissions(conn, id);
        await conn.query('DELETE FROM referrals WHERE id = ?', [id]);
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

async function clientRollback(conn: any) {
  await conn.rollback();
}
