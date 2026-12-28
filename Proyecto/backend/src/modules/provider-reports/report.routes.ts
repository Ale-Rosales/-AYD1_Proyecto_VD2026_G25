import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { reportFilters } from './report.rules.js';
import type { ReportKind } from './report.rules.js';
import { providerReport } from './report.repository.js';
import { reportPdf } from './report.pdf.js';

const guard = { preHandler: requireRole('PROVIDER') };
export async function providerReportRoutes(app: FastifyInstance) {
  for (const kind of ['earnings','clients','incidents'] as const satisfies readonly ReportKind[]) {
    app.get(`/api/v1/provider/reports/${kind}`, guard, async req =>
      providerReport(app.db, req.authUser.id, kind, reportFilters(req.query)));
  }
  for (const kind of ['earnings','clients'] as const) {
    app.get(`/api/v1/provider/reports/${kind}.pdf`, guard, async (req, reply) => {
      const filters = reportFilters(req.query);
      const report = await providerReport(app.db, req.authUser.id, kind, filters, true);
      const { rows:[provider] } = await app.db.query('SELECT display_name FROM provider_profiles WHERE user_id=$1',[req.authUser.id]);
      const pdf = reportPdf(kind,report.items,report.summary,filters.from,filters.to,provider.display_name);
      return reply.type('application/pdf').header('Content-Disposition',`attachment; filename="fixhub-${kind}.pdf"`)
        .header('Cache-Control','private, no-store').send(pdf);
    });
  }
}
