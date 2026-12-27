import { useState,type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Screen,Feedback,date,labels,message,useData } from '../sprint2/ui';
type Incident={id:string;order_id:string;description:string;status:string;created_at:string;evidence:string[]};
type OrderChoice={id:string;provider:string;items:string};
function Content() {
const [params]=useSearchParams(),[selected,setSelected]=useState(params.get('order')??''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const orders=useData<{items:OrderChoice[]}>('/client/incidents/orders'),incidents=useData<{items:Incident[]}>('/client/incidents');
 async function send(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;setBusy(true);setError('');setNotice('');try{await api('/client/incidents',{method:'POST',body:new FormData(form)});setNotice('Incidente enviado correctamente');form.reset();setSelected('');incidents.reload();}catch(e){setError(message(e));}finally{setBusy(false);}}
 return <><Feedback loading={orders.loading||incidents.loading} error={error||orders.error||incidents.error} notice={notice}/><form className="s2-card" onSubmit={send}><label>Orden<select name="orderId" required value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Selecciona una orden</option>
{selected&&!orders.data?.items.some(o=>o.id===selected)&&<option value={selected}>{selected}</option>}{orders.data?.items.map(o=><option key={o.id} value={o.id}>{o.items} · {o.provider} ({o.id.slice(0,8)})</option>)}</select></label><label>Descripción del incidente<textarea name="description" required maxLength={2000}/></label><label>Evidencia (JPEG, PNG o WebP, hasta 5 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required/></label><button disabled={busy}>Enviar incidente</button></form><h2>Incidentes enviados</h2>{incidents.data?.items.map(i=><article className="s2-card" key={i.id}><p>{labels[i.status]} · {date(i.created_at)}</p><p>{i.description}</p>{i.evidence.map(f=><p key={f}><a target="_blank" rel="noreferrer" href={'/api/v1/client/incidents/'+i.id+'/evidence/'+f}>Ver evidencia</a></p>)}</article>)}{!incidents.loading&&!incidents.data?.items.length&&<p>No hay incidentes.</p>}</>;
}
export function IncidentsPage(){return <Screen role="CLIENT" title="Reportes de incidentes"><Content/></Screen>;}
