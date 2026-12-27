const {test,expect}=require('@playwright/test');
for (const delay of [0,1]) {
  test('async poll '+delay,async()=>{
    let remaining=delay;
    await expect.poll(async()=>{await Promise.resolve();return remaining--<=0;}).toBe(true);
  });
  test('poll '+delay,async()=>{
    let remaining=delay;
    await expect.poll(()=>remaining--<=0).toBe(true);
  });
}
test('caught assertion',()=>{
  try {expect(false).toBe(true);}catch{}
  expect(true).toBe(true);
});
