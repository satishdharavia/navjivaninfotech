import { getPool, json, readBody, requireAuth } from './_lib.js';

function getClientIp(req: any): string {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim().slice(0, 64);
  }
  return String(req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

export default async function handler(req: any, res: any) {
  try {
    const db = getPool();

    if (req.method === 'POST') {
      const body = await readBody(req).catch(() => ({} as any));
      const ip = getClientIp(req);
      const pagePath = String(body.path || '/').slice(0, 255);
      const ua = String(req.headers?.['user-agent'] || '').slice(0, 255);

      await db.query(
        'INSERT INTO page_visits (ip_address, page_path, user_agent, visit_date) VALUES (?, ?, ?, CURDATE())',
        [ip, pagePath, ua],
      );

      return json(res, 201, { ok: true });
    }

    if (req.method === 'GET') {
      const admin = await requireAuth(req, res, db, 'admin');
      if (!admin) return;

      const [summaryRows] = await db.query<any[]>(
        `SELECT
           COUNT(*) AS totalVisits,
           SUM(CASE WHEN visit_date = CURDATE() THEN 1 ELSE 0 END) AS todayVisits,
           COUNT(DISTINCT ip_address) AS uniqueIpsTotal,
           COUNT(DISTINCT CASE WHEN visit_date = CURDATE() THEN ip_address END) AS uniqueIpsToday
         FROM page_visits`,
      );

      const [dailyReport] = await db.query<any[]>(
        `SELECT
           DATE_FORMAT(visit_date, '%Y-%m-%d') AS date,
           COUNT(*) AS visits,
           COUNT(DISTINCT ip_address) AS unique_ips
         FROM page_visits
         GROUP BY visit_date
         ORDER BY visit_date DESC
         LIMIT 30`,
      );

      const [ipReport] = await db.query<any[]>(
        `SELECT
           ip_address,
           COUNT(*) AS visits,
           SUM(CASE WHEN visit_date = CURDATE() THEN 1 ELSE 0 END) AS today_visits,
           MAX(created_at) AS last_visit,
           GROUP_CONCAT(DISTINCT page_path ORDER BY page_path SEPARATOR ', ') AS pages
         FROM page_visits
         GROUP BY ip_address
         ORDER BY visits DESC, last_visit DESC
         LIMIT 50`,
      );

      const s = summaryRows[0] || {};
      return json(res, 200, {
        summary: {
          totalVisits: Number(s.totalVisits || 0),
          todayVisits: Number(s.todayVisits || 0),
          uniqueIpsTotal: Number(s.uniqueIpsTotal || 0),
          uniqueIpsToday: Number(s.uniqueIpsToday || 0),
        },
        dailyReport,
        ipReport,
      });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err: any) {
    return json(res, 500, { error: err?.message || 'Server error' });
  }
}
