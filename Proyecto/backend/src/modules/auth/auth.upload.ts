mkdir -p Proyecto/backend/src/modules/auth
cat > Proyecto/backend/src/modules/auth/auth.upload.ts <<'FIXHUB_FILE'
import type { FastifyRequest } from 'fastify';
import { fail } from './auth.validation.js';
export type ImageFile={name:string;mime:string;content:Buffer};
export function image(name:string,content:Buffer): ImageFile {
 if (!name || name.length>255 || /[\/\\]/.test(name) || content.length<12 || content.length>5*1024*1024) fail(400,'Imagen inválida o demasiado grande');
 const ext=name.split('.').pop()?.toLowerCase();
 let mime='';
 if (['jpg','jpeg'].includes(ext??'') && content[0]===255 && content[1]===216 && content[2]===255) mime='image/jpeg';
 if (ext==='png' && content.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mime='image/png';
 if (ext==='webp' && content.toString('ascii',0,4)==='RIFF' && content.toString('ascii',8,12)==='WEBP') mime='image/webp';
 if (!mime) fail(400,'Usa imágenes JPEG, PNG o WebP válidas');
 return {name,mime,content};
}
export async function multipart(request:FastifyRequest) {
 if (!request.isMultipart()) fail(400,'Se requiere multipart/form-data');
 const fields:Record<string,unknown>=Object.create(null), files=new Map<string,ImageFile>();
 let total=0;
 for await(const part of request.parts({limits:{files:1,fields:20,parts:21,fileSize:5*1024*1024,fieldSize:4096}})) {
  if(part.type==='file') {const content=await part.toBuffer();total+=content.length;if(part.fieldname!=='photo'||files.has('photo'))fail(400,'Archivo inesperado');files.set('photo',image(part.filename,content));}
  else {if(part.valueTruncated||Object.hasOwn(fields,part.fieldname))fail(400,'Campo repetido o demasiado grande');fields[part.fieldname]=part.value;}
 }
 if(total>5*1024*1024)fail(400,'Imagen demasiado grande');
 return {fields,photo:files.get('photo')};
}
