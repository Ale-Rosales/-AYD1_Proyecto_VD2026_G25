import type { Pool } from 'pg';
import { transaction } from '../auth/auth.db.js';
import { fail } from '../auth/auth.validation.js';
import type { ReportKind } from './report.rules.js';
import { reportFilters } from './report.rules.js';

type Filters = ReturnType<typeof reportFilters>;
export type ReportRow = {
  id: string; date: string; client_name?: string; status: string;
  total_cents?: number; provider_cents?: number; platform_cents?: number;
  description?: string; order_id?: string;
};
export type Summary = { total: number; grossCents: number; providerCents: number; platformCents: number };
const datasets: Record<ReportKind, string> = {
  earnings: `SELECT o.id, o.status, o.total_cents,
    c.provider_cents,c.platform_cents,concat(cp.first_name,' ',cp.last_name) AS client_name,
    to_char(o.created_at AT TIME ZONE 'America/Guatemala','YYYY-MM-DD HH24:MI') AS date
    FROM orders o JOIN commissions c ON c.order_id=o.id
    JOIN client_profiles cp ON cp.user_id=o.client_id
    WHERE o.provider_id=$1 AND c.reversed_at IS NULL AND o.status <> 'CANCELLED'
    AND ($2::date IS NULL OR (o.created_at AT TIME ZONE 'America/Guatemala')::date >= $2::date)
    AND ($3::date IS NULL OR (o.created_at AT TIME ZONE 'America/Guatemala')::date <= $3::date)`,
  clients: `SELECT o.id,o.status,o.total_cents,concat(cp.first_name,' ',cp.last_name) AS client_name,
    to_char(o.updated_at AT TIME ZONE 'America/Guatemala','YYYY-MM-DD HH24:MI') AS date
    FROM orders o JOIN client_profiles cp ON cp.user_id=o.client_id
    WHERE o.provider_id=$1 AND o.status='COMPLETED'
    AND ($2::date IS NULL OR (o.updated_at AT TIME ZONE 'America/Guatemala')::date >= $2::date)
    AND ($3::date IS NULL OR (o.updated_at AT TIME ZONE 'America/Guatemala')::date <= $3::date)`,
  incidents: `SELECT i.id,i.order_id,i.status,i.description,
    to_char(i.created_at AT TIME ZONE 'America/Guatemala','YYYY-MM-DD HH24:MI') AS date
    FROM incidents i JOIN orders o ON o.id=i.order_id WHERE o.provider_id=$1
    AND ($2::date IS NULL OR (i.created_at AT TIME ZONE 'America/Guatemala')::date >= $2::date)
    AND ($3::date IS NULL OR (i.created_at AT TIME ZONE 'America/Guatemala')::date <= $3::date)`
};
const aggregates = `coalesce(sum(total_cents),0) AS gross,
 coalesce(sum(provider_cents),0) AS provider,coalesce(sum(platform_cents),0) AS platform`;

export async function providerReport(pool: Pool, providerId: string, kind: ReportKind, f: Filters, exportAll = false) {
  return transaction(pool, async client => {
    await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
    const params = [providerId, f.from, f.to];
    const sql = datasets[kind];
    const { rows: [s] } = await client.query(`SELECT count(*) AS total
      ${kind === 'earnings' ? ',' + aggregates : ''} FROM (${sql}) AS dataset`, params);
    const summary: Summary = {
      total: Number(s.total), grossCents: Number(s.gross ?? 0),
      providerCents: Number(s.provider ?? 0), platformCents: Number(s.platform ?? 0)
    };
    if (Object.values(summary).some(n => !Number.isSafeInteger(n))) fail(400,'Reduce el rango de fechas');
    if (exportAll && summary.total > 5000) fail(400, 'Reduce el rango: el PDF admite hasta 5000 registros');
    const limit = exportAll ? 5000 : f.limit;
    const offset = exportAll ? 0 : (f.page - 1) * limit;
    const { rows } = await client.query<ReportRow>(`SELECT * FROM (${sql}) AS dataset
      ORDER BY date DESC,id LIMIT $4 OFFSET $5`, [...params,limit,offset]);
    return { items: rows, summary, page: f.page, limit };
  });
}
