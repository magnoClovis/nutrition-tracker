const test = require('node:test');
const assert = require('node:assert/strict');

test('daily backup preserves order and sparse values with bounded concurrent reads', async () => {
  const {exportDailyBackupData} = await import('../../src/firebase/firebase-sdk-runtime.js');
  const dates = Array.from({length: 13}, (_, i) => String(i + 1));
  let active = 0, peak = 0;
  const seen = [];
  const data = await exportDailyBackupData({
    fbListDailyDates3: async () => dates,
    async fbReadDailyStateCompatible3(date) {
      seen.push(date);
      peak = Math.max(peak, ++active);
      if (date !== '2') await new Promise(resolve => setImmediate(resolve));
      active--;
      return date === '13' ? {log: {}, waterIntake: [], supplementLog: []} : dailyState(date);
    },
  }, () => 'same');
  assert.equal(peak, 6);
  assert.deepEqual(seen, dates);
  const expected = {};
  for (const date of dates.slice(0, -1)) {
    const state = dailyState(date);
    expected['log_v2_' + date] = state.log;
    expected['waterIntake_' + date] = state.waterIntake;
    expected['suppLog_' + date] = state.supplementLog;
  }
  assert.deepEqual(Object.keys(data), Object.keys(expected));
  assert.deepEqual(data, expected);
});

test('daily backup drains failed batch, skips later dates and rejects account changes', async () => {
  const {exportDailyBackupData} = await import('../../src/firebase/firebase-sdk-runtime.js');
  for (const changeAccount of [false, true]) {
    let uid = 'first', finished = 0;
    await assert.rejects(exportDailyBackupData({
      fbListDailyDates3: async () => [1, 2, 3, 4, 5, 6, 7],
      async fbReadDailyStateCompatible3(date) {
        if (date === 1 && !changeAccount) throw new Error('read failed');
        await new Promise(resolve => setImmediate(resolve));
        if (changeAccount) uid = 'second';
        finished++;
        return dailyState(date);
      },
    }, () => uid), changeAccount ? /account changed/ : /read failed/);
    assert.equal(finished, changeAccount ? 6 : 5);
  }
});

async function loadReaderFactory() {
  const {createPreviewBackupValueReader} = await import('../../src/firebase/firebase-sdk-runtime.js');
  return createPreviewBackupValueReader;
}

const dailyState = marker => ({
  log: {'Almoço': [{id: `meal-${marker}`}]},
  waterIntake: [{id: `water-${marker}`, ml: 250}],
  supplementLog: [{id: `supp-${marker}`}],
});

test('preview reader coalesces all daily keys for one date into one full read', async () => {
  const createReader = await loadReaderFactory();
  const dates = [];
  const reader = createReader({
    readStorageValue: async () => null,
    readDailyState: async date => {
      dates.push(date);
      return dailyState('one');
    },
  });

  const [meals, water, supplements] = await Promise.all([
    reader('log_v2_2026-09-27'),
    reader('waterIntake_2026-09-27'),
    reader('suppLog_2026-09-27'),
  ]);

  assert.deepEqual(dates, ['2026-09-27']);
  assert.deepEqual(JSON.parse(meals.value), dailyState('one').log);
  assert.deepEqual(JSON.parse(water.value), dailyState('one').waterIntake);
  assert.deepEqual(JSON.parse(supplements.value), dailyState('one').supplementLog);
});

test('preview reader keeps distinct dates independent', async () => {
  const createReader = await loadReaderFactory();
  const dates = [];
  const reader = createReader({
    readStorageValue: async () => null,
    readDailyState: async date => {
      dates.push(date);
      return dailyState(date);
    },
  });

  await Promise.all([
    reader('log_v2_2026-09-26'),
    reader('waterIntake_2026-09-27'),
    reader('suppLog_2026-09-26'),
  ]);

  assert.deepEqual(dates.sort(), ['2026-09-26', '2026-09-27']);
});

test('preview reader shares and propagates a daily read failure', async () => {
  const createReader = await loadReaderFactory();
  const failure = new Error('daily read failed');
  let reads = 0;
  const reader = createReader({
    readStorageValue: async () => null,
    readDailyState: async () => {
      reads += 1;
      throw failure;
    },
  });

  const results = await Promise.allSettled([
    reader('log_v2_2026-09-27'),
    reader('waterIntake_2026-09-27'),
    reader('suppLog_2026-09-27'),
  ]);

  assert.equal(reads, 1);
  assert.deepEqual(results.map(result => result.status), ['rejected', 'rejected', 'rejected']);
  results.forEach(result => assert.equal(result.reason, failure));
});

test('a new preview reader observes updated state after success', async () => {
  const createReader = await loadReaderFactory();
  let marker = 'old';
  let reads = 0;
  const dependencies = {
    readStorageValue: async () => null,
    readDailyState: async () => {
      reads += 1;
      return dailyState(marker);
    },
  };

  const first = createReader(dependencies);
  assert.equal(JSON.parse((await first('log_v2_2026-09-27')).value).Almoço[0].id, 'meal-old');
  marker = 'new';
  assert.equal(JSON.parse((await first('log_v2_2026-09-27')).value).Almoço[0].id, 'meal-old');

  const second = createReader(dependencies);
  assert.equal(JSON.parse((await second('log_v2_2026-09-27')).value).Almoço[0].id, 'meal-new');
  assert.equal(reads, 2);
});

test('a new preview reader retries after an earlier preview failed', async () => {
  const createReader = await loadReaderFactory();
  let reads = 0;
  const dependencies = {
    readStorageValue: async () => null,
    readDailyState: async () => {
      reads += 1;
      if (reads === 1) throw new Error('temporary failure');
      return dailyState('recovered');
    },
  };

  await assert.rejects(
    createReader(dependencies)('waterIntake_2026-09-27'),
    /temporary failure/
  );
  const recovered = await createReader(dependencies)('waterIntake_2026-09-27');

  assert.equal(JSON.parse(recovered.value)[0].id, 'water-recovered');
  assert.equal(reads, 2);
});

test('preview reader delegates non-daily keys without using the daily cache', async () => {
  const createReader = await loadReaderFactory();
  const storageKeys = [];
  let dailyReads = 0;
  const reader = createReader({
    readStorageValue: async key => {
      storageKeys.push(key);
      return {value: 'stored'};
    },
    readDailyState: async () => {
      dailyReads += 1;
      return dailyState('unused');
    },
  });

  assert.deepEqual(await reader('pantry_v2'), {value: 'stored'});
  assert.deepEqual(storageKeys, ['pantry_v2']);
  assert.equal(dailyReads, 0);
});
