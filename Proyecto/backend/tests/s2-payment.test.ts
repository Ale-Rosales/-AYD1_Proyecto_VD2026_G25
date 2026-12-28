import { describe, expect, it } from 'vitest';
import { luhn, validateCard, checkBalance, lineAmount } from '../src/modules/checkout/payment.rules.js';
import { commission } from '../src/modules/sprint2/rules.js';
describe('José: pagos simulados y cupones',()=>{
  it('valida Luhn manualmente, sin aceptar datos mal formados',()=>{expect(luhn('4242 4242 4242 4242')).toBe(true);expect(luhn('4242424242424241')).toBe(false);expect(luhn('0000000000000000')).toBe(false);});
  it('rechaza tarjetas vencidas y CVV incorrectos',()=>{expect(()=>validateCard({name:'Cliente Demo',number:'4242424242424242',expiry:'01/2026',cvv:'123'},new Date('2026-12-01'))).toThrow();expect(()=>validateCard({name:'Cliente Demo',number:'4242424242424242',expiry:'12/2099',cvv:'12'})).toThrow();});
  it('aplica descuento antes de dividir comisión y conserva centavos',()=>{expect(lineAmount(10000,2,15)).toEqual({gross:20000,discount:3000,net:17000});expect(commission(17000)).toEqual({provider:14450,platform:2550});expect(commission(101).provider+commission(101).platform).toBe(101);});
  it('rechaza débito superior al saldo',()=>{expect(()=>checkBalance(100000,100001)).toThrow();expect(()=>checkBalance(100000,100000)).not.toThrow();});
});
