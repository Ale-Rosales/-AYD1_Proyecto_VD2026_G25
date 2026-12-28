import { useState } from 'react';
import { Screen,Feedback,ReferenceSelect,Table,labels,money,useData } from '../sprint2/ui';
type Item={id:string;name:string;kind:string;price_cents:number;stock:number|null;status:string;provider:string;zone:string;specialty:string};
function Content(){
 const [zone,setZone]=useState(''),[specialty,setSpecialty]=useState(''),[provider,setProvider]=useState(''),[page,setPage]=useState(1),[query,setQuery]=useState('');
const r=useData<{items:Item[];total:number}>('/admin/catalog?'+query+'&page='+page);
 return <><form className="s2-fields" onSubmit={e=>{e.preventDefault();setQuery(new URLSearchParams({zone,specialty,provider}).toString());setPage(1);r.reload();}}><ReferenceSelect kind="zones" name="zone" label="Zona" value={zone} onChange={setZone}/><ReferenceSelect kind="specialties" name="specialty" label="Especialidad" value={specialty} onChange={setSpecialty}/><label>Proveedor<input value={provider} onChange={e=>setProvider(e.target.value)}/></label><button>Filtrar catálogo</button></form><Feedback loading={r.loading} error={r.error}/><Table columns=
{['Nombre','Tipo','Proveedor','Zona','Especialidad','Tarifa','Stock','Estado','Foto']} rows={r.data?.items.map(i=>[i.name,labels[i.kind],i.provider,i.zone,i.specialty,money(i.price_cents),i.stock??'No aplica',labels[i.status],<a key={i.id} href={'/api/v1/admin/catalog/'+i.id+'/photo'} target="_blank" rel="noreferrer">Ver foto</a>])??[]}/><div className="s2-actions"><button disabled={page===1||r.loading} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>Página {page}</span><button disabled={page*20>=(r.data?.total??0)||r.loading} onClick={()=>setPage(p=>p+1)}>Siguiente</button></div></>;
}
export function AdminCatalogPage(){return <Screen role="ADMIN" title="Catálogo general"><Content/></Screen>;}
