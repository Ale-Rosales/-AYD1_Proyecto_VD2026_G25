import { describe,expect,it } from 'vitest';
import { incidentTransition,sanctionInput,restrictionMessage } from '../src/modules/moderation/moderation.rules.js';
describe('Carlos: moderación',()=>{
 it('solo acepta transiciones de incidente definidas',()=>
{expect(incidentTransition('SUBMITTED','IN_REVIEW')).toBe(true);expect(incidentTransition('SUBMITTED','ACCEPTED')).toBe(false);expect(incidentTransition('IN_REVIEW','ACCEPTED')).toBe(true);expect(incidentTransition('ACCEPTED','REJECTED')).toBe(false);});
 it('requiere un motivo y duración válida para una suspensión',()=>{expect(()=>sanctionInput({kind:'SUSPEND',reason:'',days:3})).toThrow();expect(()=>sanctionInput({kind:'SUSPEND',reason:'Incumplimiento',days:0})).toThrow();expect(sanctionInput({kind:'SUSPEND',reason:'Incumplimiento',days:2}).days).toBe(2);});
 it('informa veto con motivo',()=>{expect(restrictionMessage('BANNED','Fraude de prueba',null)).toContain('Fraude de prueba');});
});
