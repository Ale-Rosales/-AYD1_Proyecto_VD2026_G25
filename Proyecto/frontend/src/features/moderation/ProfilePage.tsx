import { useState,type FormEvent } from 'react';
import { api } from '../../services/api';
import { json } from '../auth/AuthPages';
import { Screen,Feedback,message,useData } from '../sprint2/ui';
type Profile={email:string;first_name:string;last_name:string;phone:string;default_address:string|null};
function Editor({profile,reload}:{profile:Profile;reload:()=>void}) {
const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 async function save(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');setNotice('');try{await api('/client/profile',json(Object.fromEntries(new FormData(e.currentTarget)),'PATCH'));setNotice('Perfil actualizado');reload();}catch(e){setError(message(e));}finally{setBusy(false);}}
 return <form onSubmit={save} className="s2-card"><label>Correo (no modificable)<input value={profile.email} readOnly/></label><label>Nombre<input name="firstName" defaultValue={profile.first_name} maxLength={100} required/></label><label>Apellido<input name="lastName" defaultValue={profile.last_name} maxLength={100} required/></label><label>Teléfono<input name="phone" defaultValue={profile.phone} maxLength={30} required/></label><label>Dirección<textarea name="address" defaultValue={profile.default_address??''} maxLength={500}/></label><button disabled={busy}>Guardar perfil</button><Feedback error={error} notice={notice}/></form>;
}
function Content(){const p=useData<Profile>('/client/profile');return <><Feedback loading={p.loading} error={p.error}/>{p.data&&<Editor profile={p.data} reload={p.reload}/>}</>;}
export function ProfilePage(){return <Screen role="CLIENT" title="Mi perfil"><Content/></Screen>;}
