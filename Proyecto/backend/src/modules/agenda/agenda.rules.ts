export type OrderStatus='ACTIVE'|'IN_PROGRESS'|'COMPLETED'|'CANCELLED';
export function canAdvance(current:OrderStatus,next:OrderStatus):boolean{return (current==='ACTIVE'&&next==='IN_PROGRESS')||(current==='IN_PROGRESS'&&next==='COMPLETED');}
export function canCancel(current:OrderStatus):boolean{return current==='ACTIVE'||current==='IN_PROGRESS';}
export function validMonth(month:string):boolean{return /^20\d{2}-(0[1-9]|1[0-2])$/.test(month);}
