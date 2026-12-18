import { getPool, hashPassword, json, readBody, signToken, verifyPassword } from './_lib.js';

function makeCouponCode(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'NAV';
  const rand = Math.floor(100 + Math.random() * 900);
  return `${clean}${rand}`;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  try {
    const db = getPool();
    const body = await readBody(req);
    const action = (req.query?.action || body.action || 'login') as string;

    if (action === 'register') {
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').replace(/\s+/g, '');
      const email = body.email ? String(body.email).trim().toLowerCase() : null;
      const password = String(body.password || '');
      const referralCode = String(body.referralCode || '').trim().toUpperCase();

      if (!name || !phone || password.length < 6) {
        return json(res, 400, { error: 'Name, phone, and password (min 6 chars) are required.' });
      }

      let referredById: number | null = null;
      if (referralCode) {
        const [refRows] = await db.query<any[]>('SELECT id FROM partners WHERE UPPER(coupon_code) = ?', [referralCode]);
        if (!refRows[0]) {
          return json(res, 400, { error: 'Invalid referral coupon code.' });
        }
        referredById = refRows[0].id;
      }

      let couponCode = makeCouponCode(name);
      for (let i = 0; i < 5; i++) {
        const [exists] = await db.query<any[]>('SELECT 1 FROM partners WHERE coupon_code = ?', [couponCode]);
        if (exists.length === 0) break;
        couponCode = makeCouponCode(name);
      }

      const passwordHash = hashPassword(password);
      const [result] = await db.query<any>(
        `INSERT INTO partners (name, phone, email, password_hash, coupon_code, referred_by)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, phone, email, passwordHash, couponCode, referredById],
      );

      const [userRows] = await db.query<any[]>(
        'SELECT id, name, phone, email, role, coupon_code, referred_by, wallet_balance, pending_balance FROM partners WHERE id = ?',
        [result.insertId],
      );
      const user = userRows[0];
      const token = signToken(user.id, user.role);
      return json(res, 201, { token, user });
    }

    const identifier = String(body.identifier || body.phone || body.email || '').trim();
    const password = String(body.password || '');
    if (!identifier || !password) {
      return json(res, 400, { error: 'Phone/email and password are required.' });
    }

    const [rows] = await db.query<any[]>(
      `SELECT id, name, phone, email, password_hash, role, coupon_code, referred_by, wallet_balance, pending_balance
       FROM partners WHERE phone = ? OR LOWER(email) = LOWER(?) LIMIT 1`,
      [identifier, identifier],
    );

    const user = rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) {
      return json(res, 401, { error: 'Invalid credentials.' });
    }

    const { password_hash: _, ...safeUser } = user;
    const token = signToken(user.id, user.role);
    return json(res, 200, { token, user: safeUser });
  } catch (err: any) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return json(res, 409, { error: 'Phone or email is already registered.' });
    }
    return json(res, 500, { error: err?.message || 'Server error' });
  }
}
