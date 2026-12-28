const {test,expect}=require('@playwright/test');
test('poll with two intermediate samples',async({page})=>{
  await expect.poll(()=>page.evaluate(()=>window.n=(window.n||0)+1),{intervals:[1]}).toBe(3);
});
