const test = require('node:test');
const assert = require('node:assert/strict');
const {createFoodEntry} = require('../../food-entry.js');
const noop = () => {};
const {reviewPantryBatch: review, parsePantryCSV} = createFoodEntry({
  divisor: noop, createEntryId: noop, getEntryTime: noop, getPantry: noop, buildDayTotals: noop
});
const food = {name:'Peito de Frango', unit:'g', kcal100:165, protein100:31, carbs100:0, fat100:3.6};
async function reason(a, b) {
  let answer;
  await review([a], [b], (_, matches) => { answer = matches[0].reason; return 'keep'; });
  return answer;
}
test('barcode precedes names and preserves leading zeros; accents and punctuation normalize', async () => {
  assert.equal(await reason({...food, barcode:'0123456789012'}, {...food, barcode:'123456789012'}), 'barcode');
  assert.equal(await reason(food, {name:'  PÉITO-de frango!'}), 'name');
  assert.equal(await reason(food, {...food, name:'Frango peito'}), 'similar');
});
test('sparse values are not zero, incompatible bases and contradictory nutrients are not equivalents', async () => {
  const b = {...food, name:'Filé', kcal100:163, fat100:3.8};
  assert.equal(await reason(food,b), 'nutrition');
  for (const change of [{carbs100:null},{protein100:null},{unit:'ml'},{unit:'un'},{fat100:10}]) {
    assert.equal(await reason(food,{...b,...change}), undefined);
  }
  assert.equal(await reason(food,{...b,unit:'un',unitWeightG:50,kcal100:82.5,protein100:15.5,fat100:1.8}), 'nutrition');
});
test('batch reviews accepted rows only, cancellation discards all pending records', async () => {
  const rows = [food,{...food,name:'Frango'}, {...food,name:'Peito'}];
  const seen = [];
  assert.deepEqual(await review([], rows, (_, list) => {seen.push(list.length); return 'keep';}), [food]);
  assert.deepEqual(seen,[1,1]);
  assert.deepEqual(await review([],rows,()=>true),rows);
  assert.equal(await review([],rows,()=>undefined),null);
  assert.equal(rows.length,3);
});
test('CSV preserves quoted food names, barcode and zero; rejects malformed rows before review', () => {
  const header = 'name,unit,barcode,protein100,kcal100\n';
  const [item] = parsePantryCSV(header+'"Arroz, cozido",g,00123456,0,120',()=>1);
  assert.equal(item.name,'Arroz, cozido');
  assert.equal(item.barcode,'00123456');
  assert.equal(item.protein100,0);
  assert.throws(()=>parsePantryCSV(header+'Rice,g,1,,120',noop));
});
