import {describe,it,expect} from 'vitest';
import {digest,makeCode,password,ttlSeconds,validToken} from '../src/modules/auth/auth.validation.js';
describe('Auth rules',()=>{
 it('requires two matching confirmations',()=>{expect(()=>password({password:'Password123',confirmPassword:'Password123',confirmPasswordAgain:'different'})).toThrow();expect(password({password:'Password123',confirmPassword:'Password123',confirmPasswordAgain:'Password123'})).toBe('Password123');});
 it('generates six characters and sets exact 2FA expiration',()=>{expect(makeCode()).toMatch(/^\d{6}$/);expect(ttlSeconds('ADMIN_2FA')).toBe(120);expect(ttlSeconds('EMAIL')).toBe(600);});
 it('rejects expired, used, incorrect and exhausted tokens',()=>{const now=new Date('2026-12-16T12:00:00Z');const expected=digest('id','ADMIN_2FA','012345','secret');const t={digest:expected,expires_at:new Date(now.getTime()+120000),used_at:null,attempts:0};expect(validToken(t,expected,now)).toBe(true);expect(validToken(t,expected,t.expires_at)).toBe(false);expect(validToken({...t,used_at:now},expected,now)).toBe(false);expect(validToken({...t,attempts:5},expected,now)).toBe(false);expect(validToken(t,digest('id','ADMIN_2FA','012346','secret'),now)).toBe(false);});
});
