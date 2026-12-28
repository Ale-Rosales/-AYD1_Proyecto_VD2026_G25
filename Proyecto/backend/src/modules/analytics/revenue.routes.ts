import type { FastifyInstance } from 'fastify';
import { registerReport } from '../sprint2/report.js';
import { money } from '../sprint2/rules.js';
export async function revenueRoutes(app:FastifyInstance) {
  registerReport(app,'revenue',async()=>{
    const {rows}=await app.db.query(`SELECT i.kind,sum(o.total_cents) AS gross,sum(c.platform_cents) AS platform,sum(c.provider_cents) AS provider
    FROM orders o JOIN commissions c ON c.order_id=o.id JOIN (SELECT DISTINCT ON(order_id) order_id,kind FROM order_items ORDER BY order_id,id) i ON i.order_id=o.id
    WHERE o.status<>'CANCELLED' AND c.reversed_at IS NULL GROUP BY i.kind ORDER BY i.kind`);
    return {title:'Ingresos de FIXHUB',columns:['Tipo','Total neto','Comisión FIXHUB 15%','Proveedor 85%'],rows:rows.map(r=>[r.kind==='KIT'?'Kit':'Servicio',money(Number(r.gross)),money(Number(r.platform)),money(Number(r.provider))]),chart:rows.map(r=>({label:r.kind==='KIT'?'Kit':'Servicio',value:Number(r.platform)/100})),chartUnit:'Quetzales de comisión'};
  });
}
