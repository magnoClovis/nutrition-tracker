'use strict';
const {isDeepStrictEqual}=require('node:util');

// Keep the initial reader alive as a recovery writer. A failed splash in a
// later context must never be a prerequisite for restoring the two days.
async function withDiaryFixture({snapshotReader,open,read,write,check,fixture},scenario){
  async function using(session,action){
    try { await action(session); }
    finally { await session.context.close(); }
  }
  async function replace(session,days){
    let failed=false;
    for(const {date,log} of days){
      try { await write(session.page,date,log); }
      catch { failed=true; }
    }
    await check(session.errors);
    if(failed)throw Error('Diary write incomplete');
  }
  async function confirm(session,days){
    for(const {date,log} of days){
      if(!isDeepStrictEqual(await read(session.page,date),log))
        throw Error('Diary verification mismatch');
    }
    await check(session.errors);
  }
  async function verify(days){
    await using(await open(),session=>confirm(session,days));
  }
  await using(snapshotReader,async reader=>{
    if(fixture.length!==2||fixture.some(d=>typeof d.date!=='string'||!d.date)||
      new Set(fixture.map(d=>d.date)).size!==2)
      throw Error('Invalid diary dates');
    const saved=[];
    for(const {date} of fixture){
      const log=await read(reader.page,date);
      if(!log||typeof log!=='object'||Array.isArray(log)||!Object.values(log).every(Array.isArray))
        throw Error('Invalid diary snapshot');
      saved.push({date,log:structuredClone(log)});
    }
    await check(reader.errors);
    // Only the writer's initial opening precedes all mutations. An eligible
    // transient here may use B5. No verifier or cleanup gets this marker.
    const writer=await open(true);
    let started=false;
    try {
      await using(writer,async session=>{
        await confirm(session,saved);
        started=true;
        await replace(session,fixture);
      });
      await verify(fixture);
      await using(await open(),scenario);
    } finally {
      // Even if verification cannot boot, persist first. Never authorize a retry
      // from a cleanup failure or print the saved contents.
      if(started){
        try {
          await replace(reader,saved);
          await verify(saved);
        } catch {
          throw Error('diary-restoration-unconfirmed');
        }
      }
    }
  });
}
module.exports={withDiaryFixture};
