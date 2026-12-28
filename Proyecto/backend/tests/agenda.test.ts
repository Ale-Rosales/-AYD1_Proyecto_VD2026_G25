import {describe,it,expect} from 'vitest';
import {canAdvance,canCancel,validMonth} from '../src/modules/agenda/agenda.rules.js';
describe('Provider order states',()=>{
 it('allows only forward transitions',()=>{expect(canAdvance('ACTIVE','IN_PROGRESS')).toBe(true);expect(canAdvance('IN_PROGRESS','COMPLETED')).toBe(true);expect(canAdvance('ACTIVE','COMPLETED')).toBe(false);expect(canAdvance('CANCELLED','IN_PROGRESS')).toBe(false);});
 it('allows cancellation only while active or in progress',()=>{expect(canCancel('ACTIVE')).toBe(true);expect(canCancel('IN_PROGRESS')).toBe(true);expect(canCancel('COMPLETED')).toBe(false);expect(canCancel('CANCELLED')).toBe(false);});
 it('validates calendar month',()=>{expect(validMonth('2026-12')).toBe(true);expect(validMonth('2026-13')).toBe(false);});
});
