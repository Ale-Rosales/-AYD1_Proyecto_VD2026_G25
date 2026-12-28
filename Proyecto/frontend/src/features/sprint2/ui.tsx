import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Panel, Protected, type Role } from '../auth/AuthPages';
import './Sprint2.css';
export const money = (cents:number) => new Intl.NumberFormat('es-GT',{style:'currency',currency:'GTQ'}).format(cents/100);
export const date = (value:string) => new Date(value).toLocaleString('es-GT',{timeZone:'America/Guatemala'});
export const message = (error:unknown) => error instanceof Error ? error.message : 'No se pudo completar';
export const labels:Record<string,string>={ACTIVE:'Activo',IN_PROGRESS:'En proceso',COMPLETED:'Completado',CANCELLED:'Cancelado',SUBMITTED:'Enviado',IN_REVIEW:'En revisión',ACCEPTED:'Aceptado',REJECTED:'Rechazado',BANNED:'Vetado',SUSPENDED:'Suspendido',DELETED:'Eliminado',PENDING:'Pendiente',APPROVED:'Aprobado',ADMIN:'Administrador',CLIENT:'Cliente',PROVIDER:'Proveedor',SERVICE:'Servicio',KIT:'Kit'};
export function Screen({role,title,children}:{role:Role;title:string;children:ReactNode}) {
  return <Protected role={role}><Panel title={title}><nav className="s2-nav" aria-label="Navegación">{role==='CLIENT'?<><Link to="/client">Inicio</Link><Link to="/client/catalog">Catálogo</Link><Link to="/client/cart">Carrito</Link><Link to="/client/orders">Órdenes</Link><Link to="/client/profile">Perfil</Link><Link to="/client/incidents">Incidentes</Link></>:<><Link to="/admin">Administración</Link><Link to="/admin/moderation">Moderación</Link><Link to="/admin/catalog">Catálogo general</Link><Link to="/admin/reports">Reportes</Link></>}</nav>{children}</Panel></Protected>;
}
export function useData<T>(path:string) {
  const [data,setData]=useState<T>(),[loading,setLoading]=useState(true),[error,setError]=useState(''),[version,setVersion]=useState(0);
  const reload=useCallback(()=>setVersion(v=>v+1),[]);
  useEffect(()=>{let live=true;setLoading(true);setError('');api<T>(path).then(d=>{if(live)setData(d)}).catch(e=>{if(live)setError(message(e))}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[path,version]);
  return {data,loading,error,reload};
}
export function Feedback({loading,error,notice}:{loading?:boolean;error?:string;notice?:string}) {
  return <>{loading&&<p role="status">Cargando...</p>}{error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}</>;
}
export function ReferenceSelect({name,label,value,onChange,kind}:{name:string;label:string;value:string;onChange:(s:string)=>void;kind:'zones'|'specialties'}) {
  const {data,error}=useData<{items:{id:number;name:string}[]}>('/reference/'+kind);
  return <label>{label}<select name={name} value={value} onChange={e=>onChange(e.target.value)}><option value="">Todas</option>{data?.items.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select>{error&&<span role="alert">{error}</span>}</label>;
}
export function Table({columns,rows}:{columns:string[];rows:ReactNode[][]}) {
  return <div className="s2-scroll"><table><thead><tr>{columns.map((c,i)=><th scope="col" key={i}>{c}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table>{!rows.length&&<p>No hay registros.</p>}</div>;
}
