import { describe, expect, it } from 'vitest';
import { commissionSplit, reportFilters } from '../src/modules/provider-reports/report.rules.js';
import { makePdf, reportPdf } from '../src/modules/provider-reports/report.pdf.js';

describe('Reportes del proveedor', () => {
  it('distribuye centavos sin perder dinero ni usar redondeos dobles', () => {
    expect(commissionSplit(15000)).toEqual({providerCents:12750,platformCents:2250});
    for (const n of [0,1,3,10,101,2147483647]) {
      const result = commissionSplit(n); expect(result.providerCents + result.platformCents).toBe(n);
    }
    expect(commissionSplit(10)).toEqual({providerCents:8,platformCents:2});
    expect(()=>commissionSplit(-1)).toThrow();
  });
  it('valida filtros y paginación', () => {
    expect(reportFilters({page:'2',limit:'20'}).page).toBe(2);
    expect(()=>reportFilters({from:'2026-12-31',to:'2026-12-01'})).toThrow();
    expect(()=>reportFilters({limit:'101'})).toThrow();
  });
  it('genera PDF con varias páginas y tabla de referencias coherente', () => {
    const result = makePdf('Título','Subtítulo',Array.from({length:100},(_,i)=>'Registro '+i));
    const raw = result.toString('ascii'); expect(raw.startsWith('%PDF-1.4')).toBe(true);
    expect(raw).toContain('/Count 3');
    const offset = Number(raw.match(/startxref\n(\d+)/)?.[1]);
    expect(raw.slice(offset,offset+4)).toBe('xref');
    const exported = reportPdf('earnings',[],{total:0,grossCents:0,providerCents:0,platformCents:0},null,null,'Proveedor de prueba');
    expect(exported.toString('ascii')).toContain('%%EOF');
  });
});
