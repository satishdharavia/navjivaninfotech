import { getPool, hashPassword, json, readBody, requireAuth } from './_lib.js';

function makeCouponCode(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'NAV';
  const rand = Math.floor(100 + Math.random() * 900);
  return `${clean}${rand}`;
}

export default async function handler(req: any, res: any) {
  try {
    const db = getPool();
    const admin = await requireAuth(req, res, db, 'admin');
    if (!admin) return;

    if (req.method === 'GET') {
      const [rows] = await db.query<any[]>(
        `SELECT p.id, p.name, p.phone, p.email, p.role, p.coupon_code, p.referred_by,
                p.wallet_balance, p.pending_balance, p.created_at,
                u.name AS upline_name, u.coupon_code AS upline_code
         FROM partners p
         LEFT JOIN partners u ON u.id = p.referred_by
         ORDER BY p.id ASC`,
      );
      return json(res, 200, { partners: rows });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').replace(/\s+/g, '');
      const email = body.email ? String(body.email).trim().toLowerCase() : null;
      const password = String(body.password || '');
      const role = body.role === 'admin' ? 'admin' : 'partner';
      const referredBy = body.referred_by ? Number(body.referred_by) : null;
      let couponCode = String(body.coupon_code || '').trim().toUpperCase();

      if (!name || !phone || password.length < 6) {
        return json(res, 400, { error: 'Name, phone, and password (min 6 chars) are required.' });
      }

      if (!couponCode) {
        couponCode = makeCouponCode(name);
      }

      const passwordHash = hashPassword(password);
      const [ins] = await db.query<any>(
        `INSERT INTO partners (name, phone, email, password_hash, role, coupon_code, referred_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, phone, email, passwordHash, role, couponCode, referredBy],
      );

      return json(res, 201, { id: ins.insertId, coupon_code: couponCode });
    }

    if (req.method === 'PUT') {
      const body = await readBody(req);
      const id = Number(body.id);
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').replace(/\s+/g, '');
      const email = body.email ? String(body.email).trim().toLowerCase() : null;
      const password = String(body.password || '');
      const role = body.role === 'admin' ? 'admin' : 'partner';
      const couponCode = String(body.coupon_code || '').trim().toUpperCase();
      const referredBy = body.referred_by ? Number(body.referred_by) : null;

      if (!id || !name || !phone || !couponCode) {
        return json(res, 400, { error: 'ID, name, phone, and coupon code are required.' });
      }
      if (referredBy === id) {
        return json(res, 400, { error: 'A partner cannot be their own upline.' });
      }

      if (password) {
        if (password.length < 6) {
          return json(res, 400, { error: 'New password must be at least 6 characters.' });
        }
        const passwordHash = hashPassword(password);
        await db.query(
          `UPDATE partners
           SET name = ?, phone = ?, email = ?, role = ?, coupon_code = ?, referred_by = ?, password_hash = ?
           WHERE id = ?`,
          [name, phone, email, role, couponCode, referredBy, passwordHash, id],
        );
      } else {
        await db.query(
          `UPDATE partners
           SET name = ?, phone = ?, email = ?, role = ?, coupon_code = ?, referred_by = ?
           WHERE id = ?`,
          [name, phone, email, role, couponCode, referredBy, id],
        );
      }

      return json(res, 200, { ok: true });
    }

    if (req.method === 'DELETE') {
      const id = Number(req.query?.id || (await readBody(req).catch(() => ({}))).id);
      if (!id) return json(res, 400, { error: 'Partner id is required.' });
      if (id === admin.id) {
        return json(res, 400, { error: 'You cannot delete your own admin account.' });
      }

      await db.query('DELETE FROM partners WHERE id = ?', [id]);
      return json(res, 200, { ok: true });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err: any) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return json(res, 409, { error: 'Phone, email, or coupon code already exists.' });
    }
    return json(res, 500, { error: err?.message || 'Server error' });
  }
}
