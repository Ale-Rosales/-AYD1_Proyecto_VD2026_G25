import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Protected } from '../auth/AuthPages';
import styles from './ProviderTools.module.css';

type Kind='earnings'|'clients'|'incidents';
type Row={id:string; date:string; client_name?:string; status:string; total_cents?:number; provider_cents?:number; platform_cents?:number; description?:string; order_id?:string};
type Summary={total:number;grossCents:number;providerCents:number;platformCents:number};
type Data={items:Row[];summary:Summary;page:number;limit:number};
const labels:Record<Kind,string>={earnings:'Ganancias',clients:'Clientes atendidos',incidents:'Incidentes recibidos'};
const states:Record<string,string>={ACTIVE:'Activa',IN_PROGRESS:'En proceso',COMPLETED:'Completada',CANCELLED:'Cancelada',SUBMITTED:'Enviado',IN_REVIEW:'En revisión',ACCEPTED:'Aceptado',REJECTED:'Rechazado'};
const money=(n=0)=>new Intl.NumberFormat('es-GT',{style:'currency',currency:'GTQ'}).format(n/100);
function Reports() {
  const [kind,setKind]=useState<Kind>('earnings');
  const [page,setPage]=useState(1);
  const [range,setRange]=useState({from:'',to:''});
  const [revision,setRevision]=useState(0);
  const [data,setData]=useState<Data|null>(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const [downloading,setDownloading]=useState(false);
  const query=new URLSearchParams({from:range.from,to:range.to,page:String(page),limit:'20'}).toString();
  useEffect(()=>{
    let active=true;setLoading(true);setError('');setData(null);
    api<Data>('/provider/reports/'+kind+'?'+query).then(r=>{if(active)setData(r);})
      .catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[kind,query,revision]);
  function filter(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();const f=new FormData(e.currentTarget);
    setRange({from:String(f.get('from')??''),to:String(f.get('to')??'')});setPage(1);setRevision(n=>n+1);
  }
  async function download(){
    if(downloading||kind==='incidents')return;setDownloading(true);setError('');
    try{
      const response=await fetch('/api/v1/provider/reports/'+kind+'.pdf?'+query,{credentials:'same-origin'});
      if(!response.ok){const body=await response.json().catch(()=>({}));throw new Error(body.message??'No se pudo descargar el PDF');}
      if(!response.headers.get('content-type')?.includes('application/pdf'))throw new Error('Respuesta de PDF inválida');
      const url=URL.createObjectURL(await response.blob()),anchor=document.createElement('a');
      anchor.href=url;anchor.download='fixhub-'+kind+'.pdf';document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch(e){setError(e instanceof Error?e.message:'Error de descarga');}finally{setDownloading(false);}
  }
  return <section className={styles.page}>
    <header className={styles.header}><div><h1>Consultas y reportes</h1><p>Ganancias, historial de atención e incidentes de tus servicios.</p></div><Link to="/provider">Volver al panel</Link></header>
    <div className={styles.tabs} aria-label="Seleccionar reporte">{(Object.keys(labels) as Kind[]).map(k=><button key={k} aria-pressed={kind===k} className={kind===k?'':styles.secondary} disabled={downloading} onClick={()=>{setKind(k);setPage(1);}}>{labels[k]}</button>)}</div>
    <section className={styles.card}>
      <form className={styles.form} onSubmit={filter}>
        <label className={styles.field}>Desde<input name="from" type="date" defaultValue={range.from}/></label>
        <label className={styles.field}>Hasta<input name="to" type="date" defaultValue={range.to}/></label>
        <button disabled={loading||downloading}>Consultar</button>
        {kind!=='incidents'&&<button type="button" className={styles.secondary} disabled={loading||downloading||!data} onClick={()=>void download()}>{downloading?'Generando...':'Descargar PDF'}</button>}
      </form><p>Fechas en horario de Guatemala. El PDF incluye todo el rango, no sólo la página visible.</p>
    </section>
    {error&&<p className={styles.error} role="alert">{error}</p>}
    {loading?<p role="status">Cargando reporte...</p>:data&&<>
      {kind==='earnings'&&<div className={styles.stats}>
        <div className={styles.stat}>Importe total<strong>{money(data.summary.grossCents)}</strong></div>
        <div className={styles.stat}>Ganancias (85%)<strong>{money(data.summary.providerCents)}</strong></div>
        <div className={styles.stat}>Comisión FIXHUB (15%)<strong>{money(data.summary.platformCents)}</strong></div>
      </div>}
      <section className={styles.card}><h2>{labels[kind]}</h2>
        {kind==='earnings'&&<p>Se excluyen cancelaciones y comisiones revertidas. Durante demostraciones del primer Sprint, las órdenes pueden ser datos de prueba.</p>}
        {kind==='clients'&&<p>Órdenes completadas, según su fecha de última actualización.</p>}
        {data.items.length===0?<p>No hay registros para esta consulta.</p>:<div className={styles.table}><table><thead><tr><th>Fecha</th><th>Orden</th>{kind!=='incidents'&&<th>Cliente</th>}<th>Estado</th>{kind==='incidents'?<th>Descripción</th>:<th>Total</th>}{kind==='earnings'&&<><th>Proveedor</th><th>FIXHUB</th></>}</tr></thead><tbody>
          {data.items.map(row=><tr key={row.id}><td>{row.date}</td><td>{row.order_id??row.id}</td>{kind!=='incidents'&&<td>{row.client_name}</td>}<td><span className={styles.badge}>{states[row.status]??row.status}</span></td>{kind==='incidents'?<td>{row.description}</td>:<td>{money(row.total_cents)}</td>}{kind==='earnings'&&<><td>{money(row.provider_cents)}</td><td>{money(row.platform_cents)}</td></>}</tr>)}
        </tbody></table></div>}
        <div className={styles.actions}><button className={styles.secondary} disabled={page<=1||downloading} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>Página {page} · {data.summary.total} registros</span><button className={styles.secondary} disabled={page*data.limit>=data.summary.total||downloading} onClick={()=>setPage(p=>p+1)}>Siguiente</button></div>
      </section>
    </>}
  </section>;
}
export function ProviderReportsPage(){return <Protected role="PROVIDER"><Reports/></Protected>;}
