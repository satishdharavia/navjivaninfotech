import crypto from 'node:crypto';
import mysql, { type Pool } from 'mysql2/promise';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    const rawUri = process.env.DATABASE_URL;
    if (rawUri) {
      const uri = rawUri.replace(/\/sys(\?|$)/, '/test$1');
      pool = mysql.createPool({
        uri,
        ssl: uri.includes('localhost') || uri.includes('127.0.0.1') ? undefined : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
        waitForConnections: true,
        connectionLimit: 5,
      });
    } else if (process.env.DB_HOST || process.env.TIDB_HOST) {
      const rawDb = process.env.DB_NAME || process.env.TIDB_DATABASE || process.env.DATABASE || 'test';
      const database = rawDb === 'sys' ? 'test' : rawDb;
      pool = mysql.createPool({
        host: process.env.DB_HOST || process.env.TIDB_HOST,
        port: Number(process.env.DB_PORT || process.env.TIDB_PORT || 4000),
        user: process.env.DB_USER || process.env.TIDB_USER,
        password: process.env.DB_PASSWORD || process.env.TIDB_PASSWORD,
        database,
        ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
        waitForConnections: true,
        connectionLimit: 5,
      });
    } else {
      throw new Error('DATABASE_URL or DB_HOST environment variable is not set');
    }
  }
  return pool;
}

const SECRET = process.env.AUTH_SECRET || 'navjivan-dev-fallback-secret-change-me';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

export interface TokenPayload {
  id: number;
  role: 'partner' | 'admin';
  exp: number;
}

export function signToken(id: number, role: 'partner' | 'admin'): string {
  const payload: TokenPayload = {
    id,
    role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token: string): TokenPayload | null {
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function json(res: any, status: number, data: unknown) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

export function readBody<T = Record<string, any>>(req: any): Promise<T> {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body as T);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as T) : ({} as T));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export async function requireAuth(req: any, res: any, db: Pool, requiredRole?: 'admin') {
  const header = (req.headers?.authorization || '') as string;
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    json(res, 401, { error: 'Unauthorized. Please sign in.' });
    return null;
  }
  const [rows] = await db.query<any[]>(
    'SELECT id, name, phone, email, role, coupon_code, referred_by, wallet_balance, pending_balance FROM partners WHERE id = ?',
    [payload.id],
  );
  const user = rows[0];
  if (!user) {
    json(res, 401, { error: 'Account not found.' });
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    json(res, 403, { error: 'Admin access required.' });
    return null;
  }
  return user;
}

export async function getSettings(db: Pool) {
  const [rows] = await db.query<any[]>('SELECT * FROM partner_settings WHERE id = 1');
  if (rows[0]) {
    return {
      discount_pct: Number(rows[0].discount_pct),
      level1_pct: Number(rows[0].level1_pct),
      level2_pct: Number(rows[0].level2_pct),
      level3_pct: Number(rows[0].level3_pct),
      renewal_pct: Number(rows[0].renewal_pct),
      min_withdrawal: Number(rows[0].min_withdrawal),
    };
  }
  return {
    discount_pct: 10,
    level1_pct: 3,
    level2_pct: 1.5,
    level3_pct: 0.5,
    renewal_pct: 3,
    min_withdrawal: 500,
  };
}
