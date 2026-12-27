import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Protected, json } from '../auth/AuthPages';
import styles from './ProviderTools.module.css';

type Coupon = { id:string; code:string; discountPercent:number; startsOn:string; endsOn:string; enabled:boolean; state:string };
const labels: Record<string,string> = { ACTIVE:'Vigente', DISABLED:'Desactivado', SCHEDULED:'Programado', EXPIRED:'Vencido' };

function Coupons() {
  const [items,setItems] = useState<Coupon[]>([]);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [revision,setRevision] = useState(0);
  useEffect(()=>{
    let active=true; setLoading(true);
    api<{items:Coupon[]}>('/provider/coupons').then(data=>{if(active)setItems(data.items);})
      .catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[revision]);
  async function create(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(busy)return;
    const form=e.currentTarget, data=new FormData(form);
    setBusy(true);setError('');setNotice('');
    try {
      await api('/provider/coupons',json({code:data.get('code'),discountPercent:Number(data.get('discountPercent')),startsOn:data.get('startsOn'),endsOn:data.get('endsOn')}));
      form.reset();setNotice('Cupón creado correctamente.');setRevision(n=>n+1);
    } catch(e) {setError(e instanceof Error?e.message:'No se pudo crear el cupón');}
    finally {setBusy(false);}
  }
  async function toggle(coupon:Coupon) {
    if(busy)return;
    if(coupon.enabled && !window.confirm('¿Desactivar este cupón? Dejará de estar disponible.'))return;
    setBusy(true);setError('');setNotice('');
    try {
      await api('/provider/coupons/'+coupon.id+'/status',json({enabled:!coupon.enabled},'PATCH'));
      setNotice(coupon.enabled?'Cupón desactivado.':'Cupón habilitado.');setRevision(n=>n+1);
    } catch(e) {setError(e instanceof Error?e.message:'No se pudo actualizar');}
    finally {setBusy(false);}
  }
  return <section className={styles.page}>
    <header className={styles.header}><div><h1>Cupones</h1><p>Administra promociones y períodos de vigencia.</p></div><Link to="/provider">Volver al panel</Link></header>
    <section className={styles.card}><h2>Crear cupón</h2>
      <form className={styles.form} onSubmit={create}>
        <label className={styles.field}>Código<input name="code" minLength={3} maxLength={24} placeholder="DIC15" required/></label>
        <label className={styles.field}>Descuento (%)<input name="discountPercent" type="number" min={1} max={100} step={1} required/></label>
        <label className={styles.field}>Desde<input name="startsOn" type="date" required/></label>
        <label className={styles.field}>Hasta (inclusive)<input name="endsOn" type="date" required/></label>
        <button disabled={busy}>Crear cupón</button>
      </form>
    </section>
    {notice&&<p className={styles.notice} role="status">{notice}</p>}
    {error&&<p className={styles.error} role="alert">{error}</p>}
    <section className={styles.card}><header className={styles.header}><h2>Mis cupones</h2><button className={styles.secondary} disabled={loading||busy} onClick={()=>{setError('');setRevision(n=>n+1);}}>Actualizar</button></header>
      {loading?<p role="status">Cargando cupones...</p>:items.length===0?<p>No tienes cupones registrados.</p>:<div className={styles.table}><table><thead><tr><th>Código</th><th>Descuento</th><th>Vigencia</th><th>Estado</th><th>Acción</th></tr></thead><tbody>
        {items.map(c=><tr key={c.id}><td>{c.code}</td><td>{c.discountPercent}%</td><td>{c.startsOn} al {c.endsOn}</td><td><span className={styles.badge}>{labels[c.state]??c.state}</span></td><td><button className={styles.secondary} disabled={busy} onClick={()=>void toggle(c)}>{c.enabled?'Desactivar':'Habilitar'}</button></td></tr>)}
      </tbody></table></div>}
      <p>El canje por parte del cliente se integra en el Sprint 2.</p>
    </section>
  </section>;
}

export function CouponsPage(){return <Protected role="PROVIDER"><Coupons/></Protected>;}
