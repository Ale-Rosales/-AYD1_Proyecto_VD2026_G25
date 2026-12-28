import { useState,type FormEvent } from 'react';
import { api } from '../../services/api';
import { json } from '../auth/AuthPages';
import { Screen,Feedback,labels,date,message,useData } from '../sprint2/ui';
type User={id:string;email:string;role:string;account_status:string;restriction_reason:string|null;suspended_until:string|null};
type Incident={id:string;order_id:string;description:string;status:string;created_at:string;provider_name:string;client_email:string;evidence:string[]};
function SanctionFields({optional=false}:{optional?:boolean}) {
const [kind,setKind]=useState(optional?'':'BAN');
 return <><label>Sanción<select name="kind" value={kind} onChange={e=>setKind(e.target.value)}>{optional&&<option value="">Sin sanción</option>}<option value="BAN">Veto permanente</option><option value="SUSPEND">Suspensión temporal</option></select></label>{kind&&<label>Motivo<textarea name="reason" maxLength={500} required/></label>}{kind==='SUSPEND'&&<label>Días<input name="days" type="number" min={1} max={365} defaultValue={1} required/></label>}</>;
}
function sanction(f:FormData){return {kind:f.get('kind'),reason:f.get('reason'),days:Number(f.get('days')??0)};}
function UserCard({u,reload,self}:{u:User;reload:()=>void;self:string}) {
const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!window.confirm('¿Confirmas la sanción?'))return;setBusy(true);setError('');try{await api('/admin/sanctions/users/'+u.id,json(sanction(new FormData(e.currentTarget))));reload();}catch(e){setError(message(e));}finally{setBusy(false);}}
 return <article className="s2-card"><h3>{u.email}</h3><p>{labels[u.role]} · {labels[u.account_status]}</p>{u.restriction_reason&&<p>Motivo: {u.restriction_reason}</p>}{u.suspended_until&&<p>Hasta: {date(u.suspended_until)}</p>}{u.account_status!=='BANNED'&&u.id!==self&&<form onSubmit={submit}><SanctionFields/><button disabled={busy}>Aplicar sanción</button></form>}<Feedback error={error}/></article>;
}

function IncidentCard({i,reload}:{i:Incident;reload:()=>void}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[decision,setDecision]=useState('ACCEPTED');
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget),status=i.status==='SUBMITTED'?'IN_REVIEW':decision;if(!window.confirm('¿Confirmas cambiar el estado?'))return;setBusy(true);setError('');try{await api('/admin/incidents/'+i.id,json({status,...(status==='ACCEPTED'&&f.get('kind')?{sanction:sanction(f)}:{})},'PATCH'));reload();}catch(e){setError(message(e));}finally{setBusy(false);}}

return <article className="s2-card"><h3>{i.provider_name}</h3><p>{labels[i.status]} · {date(i.created_at)} · Cliente: {i.client_email}</p><p>{i.description}</p>{i.evidence.map(f=><p key={f}><a target="_blank" rel="noreferrer" href={'/api/v1/admin/incidents/'+i.id+'/evidence/'+f}>Ver evidencia</a></p>)}{['SUBMITTED','IN_REVIEW'].includes(i.status)&&<form onSubmit={submit}>{i.status==='IN_REVIEW'&&<><label>Resolución<select value={decision} onChange={e=>setDecision(e.target.value)}><option value="ACCEPTED">Aceptar</option><option value="REJECTED">Rechazar</option></select></label>{decision==='ACCEPTED'&&<SanctionFields optional/>}</>}<button disabled={busy}>{i.status==='SUBMITTED'?'Iniciar revisión':'Guardar resolución'}</button></form>}<Feedback error={error}/></article>;
}
function Content(){
 const [search,setSearch]=useState(''),[role,setRole]=useState(''),[status,setStatus]=useState(''),[up,setUp]=useState(1),[ip,setIp]=useState(1);
 const users=useData<{items:User[];total:number;self:string}>('/admin/sanctions/users?'+new URLSearchParams({search,role,page:String(up)})),incidents=useData<{items:Incident[];total:number}>('/admin/incidents?status='+status+'&page='+ip);
 return <><h2>Moderación de incidentes</h2><label>Estado<select value={status} onChange={e=>{setStatus(e.target.value);setIp(1);}}><option value="">Todos</option>{['SUBMITTED','IN_REVIEW','ACCEPTED','REJECTED'].map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label><Feedback loading={incidents.loading} error={incidents.error}/><div className="s2-grid">{incidents.data?.items.map(i=><IncidentCard key={i.id} i={i} reload={()=>{incidents.reload();users.reload();}}/>)}</div>
{!incidents.loading&&!incidents.data?.items.length&&<p>No hay incidentes.</p>}<div className="s2-actions"><button disabled={ip===1||incidents.loading} onClick={()=>setIp(p=>p-1)}>Anterior</button><button disabled={ip*20>=(incidents.data?.total??0)||incidents.loading} onClick={()=>setIp(p=>p+1)}>Siguiente</button></div>
 <h2>Veto y suspensión de usuarios</h2><div className="s2-fields"><label>Correo<input value={search} onChange={e=>{setSearch(e.target.value);setUp(1);}}/></label><label>Rol<select value={role} onChange={e=>{setRole(e.target.value);setUp(1);}}><option value="">Todos</option>{['ADMIN','CLIENT','PROVIDER'].map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label></div>
<Feedback loading={users.loading} error={users.error}/><div className="s2-grid">{users.data?.items.map(u=><UserCard key={u.id} u={u} reload={users.reload} self={users.data!.self}/>)}</div>{!users.loading&&!users.data?.items.length&&<p>No hay usuarios.</p>}<div className="s2-actions"><button disabled={up===1||users.loading} onClick={()=>setUp(p=>p-1)}>Anterior</button><button disabled={up*20>=(users.data?.total??0)||users.loading} onClick={()=>setUp(p=>p+1)}>Siguiente</button></div></>;
}
export function ModerationPage(){return <Screen role="ADMIN" title="Moderación y sanciones"><Content/></Screen>;}
