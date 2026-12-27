import { useState } from 'react';
import { Screen, Feedback,Table,useData } from '../sprint2/ui';
type Report={title:string;columns:string[];rows:(string|number)[][];chart?:{label:string;value:number}[];chartUnit?:string};
const options=[['users','Registro y estado de usuarios'],['revenue','Ingresos de FIXHUB'],['demand','Demanda por especialidad y zona'],['orders','Historial de órdenes'],['incidents','Resumen de incidentes']];
function Content(){
 const [name,setName]=useState('users'),report=useData<Report>('/admin/reports/'+name);
 const r=report.data,maximum=Math.max(1,...(r?.chart??[]).map(c=>c.value));
 return <><label>Reporte<select value={name} onChange=
{e=>setName(e.target.value)}>{options.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><Feedback loading={report.loading} error={report.error}/>{r&&!report.loading&&!report.error&&<><h2>{r.title}</h2><a href={'/api/v1/admin/reports/'+name+'.pdf'} download>Descargar PDF</a>{r.chart&&<section aria-label="Gráfica de resultados"><h3>{r.chartUnit}</h3>{r.chart.length===0&&<p>No hay datos para graficar.</p>}{r.chart.map((c,i)=><div key={i}><p>{c.label}: {c.value.toLocaleString('es-GT')}</p><div aria-hidden="true" className="s2-bar" style={{width:(100*c.value/maximum)+'%'}}/></div>)}</section>}<Table columns={r.columns} rows={r.rows}/></>}</>;
}

export function AdminReportsPage(){return <Screen role="ADMIN" title="Reportes estadísticos"><Content/></Screen>;}
