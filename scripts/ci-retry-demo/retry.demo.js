'use strict';
const {test,expect}=require('@playwright/test');
test('before',()=>expect(1).toBe(1));
test('failed [PT|EN] + .*',()=>expect(process.env.TROFIA_DEMO_FAIL).toBe('0'));
test('after',()=>expect(2).toBe(2));
if(process.env.TROFIA_DEMO_MATRIX==='221'){
  for(let n=0;n<217;n++)test('preserved '+n,()=>expect(n).toBeLessThan(217));
  test('second failure',()=>expect(process.env.TROFIA_DEMO_FAIL).toBe('0'));
}
