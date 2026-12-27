import { fail,field,object } from '../auth/auth.validation.js';
export function sanctionInput(value:unknown) {
 const d=object(value),kind=d.kind,reason=field(d,'reason',500);
 if(kind!=='BAN'&&kind!=='SUSPEND')fail(400,'Sanción inválida');
 const days=d.days;
 if(kind==='SUSPEND'&&(typeof days!=='number'||!Number.isInteger(days)||days<1||days>365))fail(400,'Suspensión entre 1 y 365 días');
 return {kind,reason,days:kind==='SUSPEND'?Number(days):null};
}
export function incidentTransition(current:string,next:string):boolean {
 return (current==='SUBMITTED'&&next==='IN_REVIEW')||(current==='IN_REVIEW'&&(next==='ACCEPTED'||next==='REJECTED'));
}
export function restrictionMessage(status:string,reason:string|null,until:Date|null) {
 return status==='BANNED'?'Cuenta vetada. Motivo: '+(reason??'No especificado'):status==='SUSPENDED'?'Cuenta suspendida'+(until?' hasta '+until.toISOString():'')+'. Motivo: '+(reason??'No especificado'):'Cuenta sin acceso operativo';
}
