import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
export type Report = { title: string; columns: string[]; rows: (string|number)[][]; chart?: {label:string;value:number}[]; chartUnit?: string };
const escape = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
export function reportPdf(r: Report): Buffer {
  const pages: string[] = [];
  const line = (x: number,y:number,size:number,s:unknown) => `BT /F1 ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escape(s)}) Tj ET\n`;
  let drawing = '', y = 0;
  function newPage() { if(drawing) pages.push(drawing); drawing = line(36,756,16,r.title) + line(36,736,9,'FIXHUB | ' + new Date().toISOString().slice(0,10)); y = 710; }
  function write(s: string) { for (let pos=0;pos<Math.max(s.length,1);pos+=98) { if(y<45)newPage(); drawing+=line(36,y,9,s.slice(pos,pos+98));y-=14; } }
  newPage();
  if(r.chart?.length) {
    const max=Math.max(1,...r.chart.map(c=>c.value));
    write('Grafica: ' + (r.chartUnit ?? 'cantidad'));
    for (const item of r.chart) {
      if(y<70)newPage();
      drawing+=line(36,y,9,item.label.slice(0,100)+' : '+item.value);
      drawing+=`0.10 0.36 0.42 rg 36 ${y-12} ${Math.max(0,item.value/max*500)} 8 re f 0 0 0 rg\n`;
      y-=28;
    }
  }
  write(r.columns.join(' | ')); write('------------------------------------------------------------');
  r.rows.forEach(row=>write(row.map(String).join(' | ')));
  if(!r.rows.length)write('Sin registros');
  pages.push(drawing);
  const kids=pages.map((_,i)=>`${4+i*2} 0 R`).join(' ');
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>',`<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  for (const p of pages) {const contentId=objects.length+2;objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`,`<< /Length ${Buffer.byteLength(p)} >>\nstream\n${p}endstream`);}
  let pdf='%PDF-1.4\n';const offsets=[0];
  objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const xref=Buffer.byteLength(pdf);pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}
export function registerReport(app: FastifyInstance, name:string, load:()=>Promise<Report>) {
  const guard={preHandler:requireRole('ADMIN')};
  app.get('/api/v1/admin/reports/'+name,guard,()=>load());
  app.get('/api/v1/admin/reports/'+name+'.pdf',guard,async(_,reply)=>reply.type('application/pdf').header('Content-Disposition',`attachment; filename="fixhub-${name}.pdf"`).send(reportPdf(await load())));
}
