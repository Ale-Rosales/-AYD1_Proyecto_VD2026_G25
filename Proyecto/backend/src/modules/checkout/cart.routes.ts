import type { FastifyInstance } from 'fastify';
import type { PoolClient } from 'pg';
import { requireRole } from '../auth/auth.guard.js';
import { fail, object, uuid } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
import { reservationStart } from '../sprint2/rules.js';
import { lineAmount } from './payment.rules.js';

export type CartLine={id:string;provider_id:string;name:string;provider_name:string;kind:'SERVICE'|'KIT';quantity:number;starts_at:Date|null;price_cents:number;stock:number|null;duration_minutes:number;specialty_id:number;zone_id:number;status:string;approval_status:string;available:boolean};
export async function lockClient(c:PoolClient,id:string) {
  const {rowCount}=await c.query('SELECT user_id FROM client_profiles WHERE user_id=$1 FOR UPDATE',[id]);
  if(!rowCount)fail(404,'Cliente no encontrado');
}
export async function createAccounts(c:PoolClient,id:string) {
  await c.query("INSERT INTO payment_accounts(client_id,method) VALUES($1,'CARD'),($1,'WALLET') ON CONFLICT DO NOTHING",[id]);
}
export async function cartLines(c:PoolClient,id:string,lock=false):Promise<CartLine[]> {
  const {rows}=await c.query<CartLine>(`SELECT i.id,i.provider_id,i.name,p.display_name AS provider_name,i.kind,b.quantity,b.starts_at,i.price_cents,i.stock,i.duration_minutes,i.specialty_id,i.zone_id,i.status,p.approval_status,(u.email_verified_at IS NOT NULL AND (u.account_status='ACTIVE' OR (u.account_status='SUSPENDED' AND u.suspended_until<=now()))) AS available
  FROM cart_items b JOIN catalog_items i ON i.id=b.catalog_item_id JOIN provider_profiles p ON p.user_id=i.provider_id JOIN users u ON u.id=p.user_id
  WHERE b.client_id=$1 ORDER BY i.id ${lock?'FOR UPDATE OF i,p,u':''}`,[id]);
  return rows;
}
export function assertAvailable(line:CartLine) {
  if(line.status!=='ACTIVE'||line.approval_status!=='APPROVED'||!line.available)fail(409,'Servicio o kit no disponible: '+line.name);
  if(line.stock!==null&&line.stock<line.quantity)fail(409,'Stock insuficiente: '+line.name);
  if(line.kind==='SERVICE'&&line.quantity!==1)fail(400,'Solo una cita por servicio en el carrito');
}
export async function quote(c:PoolClient,id:string,lines:CartLine[],rawCode:unknown,lock=false) {
  const code=typeof rawCode==='string'?rawCode.trim().toUpperCase():'';
  let coupon:{id:string;provider_id:string;discount_percent:number}|undefined;
  if(code) {
    if(!/^[A-Z0-9][A-Z0-9_-]{2,23}$/.test(code))fail(400,'Código de cupón inválido');
    const r=await c.query(`SELECT id,provider_id,discount_percent FROM coupons WHERE code=$1 AND enabled AND (now() AT TIME ZONE 'America/Guatemala')::date BETWEEN starts_on AND ends_on ${lock?'FOR UPDATE':''}`,[code]);
    coupon=r.rows[0];
    if(!coupon||!lines.some(l=>l.provider_id===coupon!.provider_id))fail(400,'Cupón inválido, vencido o sin productos del proveedor');
    if((await c.query('SELECT 1 FROM coupon_redemptions WHERE coupon_id=$1 AND client_id=$2',[coupon.id,id])).rowCount)fail(409,'Este cupón ya fue canjeado');
  }
  const items=lines.map(l=>({...l,...lineAmount(l.price_cents,l.quantity,coupon?.provider_id===l.provider_id?coupon.discount_percent:0)}));
  const total=items.reduce((a,l)=>a+l.net,0);
  return {items,total,couponId:coupon?.id??null};
}
export async function cartRoutes(app:FastifyInstance) {
  const guard={preHandler:requireRole('CLIENT')};
  app.get('/api/v1/client/cart',guard,req=>transaction(app.db,async c=>{
    const id=req.authUser.id;await lockClient(c,id);await createAccounts(c,id);
    const result=await quote(c,id,await cartLines(c,id),object(req.query??{}).coupon);
    const {rows:balances}=await c.query('SELECT method,balance_cents FROM payment_accounts WHERE client_id=$1 ORDER BY method',[id]);
    return {...result,balances};
  }));
  app.put('/api/v1/client/cart/:id',guard,async req=>transaction(app.db,async c=>{
    const id=req.authUser.id,itemId=uuid((req.params as {id:string}).id),data=object(req.body),quantity=data.quantity;
    if(typeof quantity!=='number'||!Number.isInteger(quantity)||quantity<1||quantity>100)fail(400,'Cantidad inválida');
    await lockClient(c,id);
    const {rows:[item]}=await c.query<CartLine>(`SELECT i.*, p.approval_status,(u.email_verified_at IS NOT NULL AND (u.account_status='ACTIVE' OR (u.account_status='SUSPENDED' AND u.suspended_until<=now()))) AS available
    FROM catalog_items i JOIN provider_profiles p ON p.user_id=i.provider_id JOIN users u ON u.id=p.user_id WHERE i.id=$1 FOR UPDATE OF i`,[itemId]);
    if(!item)fail(404,'Artículo no encontrado');
    assertAvailable({...item,quantity});
    const starts=item.kind==='SERVICE'?reservationStart(data.startsAt):null;
    if(starts&&(await c.query(`SELECT 1 FROM appointments WHERE provider_id=$1 AND status IN ('ACTIVE','IN_PROGRESS') AND tstzrange(starts_at,ends_at,'[)') && tstzrange($2::timestamptz,$2::timestamptz+($3::int*interval '1 minute'),'[)') LIMIT 1`,[item.provider_id,starts,item.duration_minutes])).rowCount)fail(409,'Horario ocupado. Elige otra cita');
    await c.query(`INSERT INTO cart_items(client_id,catalog_item_id,quantity,starts_at) VALUES($1,$2,$3,$4) ON CONFLICT(client_id,catalog_item_id) DO UPDATE SET quantity=excluded.quantity,starts_at=excluded.starts_at`,[id,itemId,quantity,starts]);
    return {ok:true};
  }));
  app.delete('/api/v1/client/cart/:id',guard,async req=>transaction(app.db,async c=>{
    await lockClient(c,req.authUser.id);
    await c.query('DELETE FROM cart_items WHERE client_id=$1 AND catalog_item_id=$2',[req.authUser.id,uuid((req.params as {id:string}).id)]);
    return {ok:true};
  }));
}
