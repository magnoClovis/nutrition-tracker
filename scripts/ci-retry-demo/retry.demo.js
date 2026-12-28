'use strict';
const {test,expect}=require('@playwright/test');
test('before',()=>expect(1).toBe(1));
test('failed [PT|EN] + .*',()=>expect(process.env.TROFIA_DEMO_FAIL).toBe('0'));
test('after',()=>expect(2).toBe(2));
