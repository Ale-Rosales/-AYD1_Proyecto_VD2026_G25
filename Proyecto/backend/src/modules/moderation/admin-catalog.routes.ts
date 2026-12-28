import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail,object,positiveId,uuid } from '../auth/auth.validation.js';
export async function adminCatalogRoutes(app:FastifyInstance) {
 const guard={preHandler:requireRole('ADMIN')};
 app.get('/api/v1/admin/catalog',guard,async req=>{
   const q=object(req.query??{}),page=Number(q.page??1),provider=typeof q.provider==='string'?q.provider.trim().slice(0,120):'';
   if(!Number.isSafeInteger(page)||page<1||page>100000)fail(400,'Página inválida');
   const base=`FROM catalog_items i JOIN provider_profiles p ON p.user_id=i.provider_id JOIN zones z ON z.id=i.zone_id JOIN specialties s ON s.id=i.specialty_id WHERE ($1::int IS NULL OR i.zone_id=$1) AND ($2::int IS NULL OR i.specialty_id=$2) AND ($3='' OR p.display_name ILIKE '%'||$3||'%')`;
const params=[q.zone?positiveId(q.zone):null,q.specialty?positiveId(q.specialty):null,provider];
   const {rows}=await app.db.query(`SELECT i.id,i.name,i.kind,i.price_cents,i.stock,i.status,p.display_name AS provider,z.name AS zone,s.name AS specialty ${base} ORDER BY i.name,i.id LIMIT 20 OFFSET $4`,[...params,(page-1)*20]);
   const {rows:[count]}=await app.db.query(`SELECT count(*)::int AS total ${base}`,params);return {items:rows,total:count.total};
 });
 app.get('/api/v1/admin/catalog/:id/photo',guard,async(req,reply)=>{
   const {rows:[f]}=await app.db.query('SELECT f.mime_type,f.content FROM catalog_items i JOIN files f ON f.id=i.photo_file_id WHERE i.id=$1',[uuid((req.params as {id:string}).id)]);
if(!f)fail(404,'Fotografía no encontrada');return reply.type(f.mime_type).header('X-Content-Type-Options','nosniff').header('Cache-Control','private, no-store').send(f.content);
 });
}
