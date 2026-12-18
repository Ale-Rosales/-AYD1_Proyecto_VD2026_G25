import type {FastifyInstance} from 'fastify';
import {requireRole} from '../auth/auth.guard.js';
import {fail,field,object,uuid} from '../auth/auth.validation.js';
import {transaction} from '../auth/auth.db.js';
import {sendMail} from '../auth/auth.mail.js';
import {canAdvance,canCancel,validMonth} from './agenda.rules.js';
const guard={preHandler:requireRole('PROVIDER')};
export async function agendaRoutes(app:FastifyInstance){
 app.get('/api/v1/provider/appointments',guard,async req=>{
  const month=field(object(req.query??{}),'month',7);if(!validMonth(month))fail(400,'Usa mes AAAA-MM');
  const {rows}=await app.db.query(`SELECT a.id,a.order_id,a.starts_at,a.ends_at,a.status,concat(c.first_name,' ',c.last_name) AS client_name,o.total_cents,o.status AS order_status
  FROM appointments a JOIN orders o ON o.id=a.order_id JOIN client_profiles c ON c.user_id=o.client_id
  WHERE a.provider_id=$1 AND a.starts_at < (($2||'-01')::date+interval '1 month') AT TIME ZONE 'America/Guatemala' AND a.ends_at > ($2||'-01')::date::timestamp AT TIME ZONE 'America/Guatemala' ORDER BY a.starts_at`,[req.authUser.id,month]);return {items:rows};
 });
 app.get('/api/v1/provider/orders',guard,async req=>{
  const q=object(req.query??{}),page=Number(q.page??1),limit=Number(q.limit??20);if(!Number.isInteger(page)||page<1||page>100000||!Number.isInteger(limit)||limit<1||limit>100)fail(400,'Paginación inválida');
  const {rows}=await app.db.query(`SELECT o.id,o.status,o.total_cents,o.created_at,o.cancellation_reason,concat(c.first_name,' ',c.last_name) AS client_name,coalesce((SELECT json_agg(json_build_object('name',i.item_name,'quantity',i.quantity,'unitPriceCents',i.unit_price_cents)) FROM order_items i WHERE i.order_id=o.id),'[]'::json) AS items FROM orders o JOIN client_profiles c ON c.user_id=o.client_id WHERE o.provider_id=$1 ORDER BY o.created_at DESC,o.id LIMIT $2 OFFSET $3`,[req.authUser.id,limit,(page-1)*limit]);const {rows:[count]}=await app.db.query('SELECT count(*) AS total FROM orders WHERE provider_id=$1',[req.authUser.id]);return {items:rows,total:Number(count.total),page,limit};
 });
 app.patch('/api/v1/provider/orders/:id/status',guard,async req=>{
  const id=uuid((req.params as {id:string}).id),next=object(req.body).status;if(next!=='IN_PROGRESS'&&next!=='COMPLETED')fail(400,'Estado no permitido');
  await transaction(app.db,async c=>{const {rows:[order]}=await c.query('SELECT status FROM orders WHERE id=$1 AND provider_id=$2 FOR UPDATE',[id,req.authUser.id]);if(!order)fail(404,'Orden no encontrada');if(!canAdvance(order.status,next))fail(409,'Transición de estado inválida');await c.query('UPDATE orders SET status=$2,updated_at=now() WHERE id=$1',[id,next]);await c.query('UPDATE appointments SET status=$2 WHERE order_id=$1',[id,next]);});return {ok:true};
 });
 app.post('/api/v1/provider/orders/:id/cancel',guard,async req=>{
  const id=uuid((req.params as {id:string}).id),reason=field(object(req.body),'reason',500);
  await transaction(app.db,async c=>{const {rows:[order]}=await c.query('SELECT o.status,u.email FROM orders o JOIN users u ON u.id=o.client_id WHERE o.id=$1 AND o.provider_id=$2 FOR UPDATE OF o',[id,req.authUser.id]);if(!order)fail(404,'Orden no encontrada');if(!canCancel(order.status))fail(409,'La orden ya no se puede cancelar');await c.query("UPDATE orders SET status='CANCELLED',cancellation_reason=$2,updated_at=now() WHERE id=$1",[id,reason]);await c.query("UPDATE appointments SET status='CANCELLED' WHERE order_id=$1",[id]);await c.query('UPDATE commissions SET reversed_at=now() WHERE order_id=$1 AND reversed_at IS NULL',[id]);await sendMail(order.email,'FIXHUB: cancelación de emergencia',`Tu orden ${id} se canceló por emergencia. Motivo: ${reason}`);});return {ok:true};
 });
}
