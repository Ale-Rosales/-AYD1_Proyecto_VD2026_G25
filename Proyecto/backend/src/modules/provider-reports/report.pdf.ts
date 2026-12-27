import type { ReportRow, Summary } from './report.repository.js';

export function statusLabel(value: string) {
  return ({ACTIVE:'Activa',IN_PROGRESS:'En proceso',COMPLETED:'Completada',CANCELLED:'Cancelada',
    SUBMITTED:'Enviado',IN_REVIEW:'En revisión',ACCEPTED:'Aceptado',REJECTED:'Rechazado'} as Record<string,string>)[value] ?? value;
}
const money = (n: number) => 'Q' + (n / 100).toFixed(2);
const text = (value: string) => value.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/[^\u0020-\u00ff]/gu,'?');

function wrap(value: string, width = 79) {
  const cleaned = text(value);
  if (!cleaned) return [''];
  const lines: string[] = [];
  let rest = cleaned;
  while (rest.length > width) {
    const pos = rest.lastIndexOf(' ', width);
    const cut = pos > 0 ? pos : width;
    lines.push(rest.slice(0, cut)); rest = rest.slice(cut).trimStart();
  }
  lines.push(rest); return lines;
}

export function makePdf(title: string, subtitle: string, lines: string[]): Buffer {
  const content = lines.flatMap(line => wrap(line));
  const pages: string[][] = [];
  for (let i = 0; i < Math.max(content.length, 1); i += 44) pages.push(content.slice(i, i + 44));
  const objects: string[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${4+i*2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'
  ];
  const hex = (s: string) => Buffer.from(text(s), 'latin1').toString('hex');
  pages.forEach((page, index) => {
    const streamId = 5 + index * 2;
    const render = (s: string, y: number, size = 10) => `BT /F1 ${size} Tf 46 ${y} Td <${hex(s)}> Tj ET\n`;
    const stream = '0.09 0.30 0.39 rg\n' + render(title,800,15) + render(subtitle,776)
      + '0 0 0 rg\n' + page.map((line,i)=>render(line,744-i*15)).join('')
      + render(`FIXHUB | Página ${index+1} de ${pages.length}`,42);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>`);
    objects.push(`<< /Length ${Buffer.byteLength(stream,'ascii')} >>\nstream\n${stream}endstream`);
  });
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object,i) => { offsets.push(Buffer.byteLength(pdf,'ascii')); pdf += `${i+1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf,'ascii');
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`
    + offsets.slice(1).map(o=>`${String(o).padStart(10,'0')} 00000 n \n`).join('')
    + `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf,'ascii');
}

export function reportPdf(kind: 'earnings'|'clients', rows: ReportRow[], summary: Summary, from: string|null, to: string|null, providerName: string) {
  const title = kind === 'earnings' ? 'FIXHUB | Reporte de ganancias' : 'FIXHUB | Clientes atendidos';
  const lines = [`Proveedor: ${providerName}`, `Rango: ${from ?? 'Inicio'} a ${to ?? 'Actualidad'} (Guatemala)`, `Registros: ${summary.total}`];
  if (kind === 'earnings') {
    lines.push(`Total: ${money(summary.grossCents)} | Proveedor (85%): ${money(summary.providerCents)}`,
      `Comisión FIXHUB (15%): ${money(summary.platformCents)}`, 'Excluye órdenes canceladas y comisiones revertidas.');
  } else lines.push('Una fila por orden completada; fecha de última actualización.');
  lines.push('');
  if (!rows.length) lines.push('No hay registros para el período seleccionado.');
  for (const row of rows) {
    lines.push(`${row.date} | ${statusLabel(row.status)} | ${row.client_name ?? ''}`, `Orden: ${row.id}`);
    lines.push(kind === 'earnings'
      ? `Total: ${money(row.total_cents ?? 0)} | Proveedor: ${money(row.provider_cents ?? 0)} | FIXHUB: ${money(row.platform_cents ?? 0)}`
      : `Total: ${money(row.total_cents ?? 0)}`);
    lines.push('');
  }
  return makePdf(title, 'Moneda: GTQ | Reporte generado por FIXHUB', lines);
}
