// Discovery only. Check both authenticated selection and exclusion of public tests.
const fs=require('node:fs');
class Inventory {
  onBegin(config,suite) {
    const cases=suite.allTests();
    const files=new Set();
    let selected=0;
    for(const t of cases) {
      const source=fs.readFileSync(t.location.file,'utf8').split(/\r?\n/);
      const marker=source.findIndex(x=>x.includes('configureAuthenticated(test);'));
      const shouldRetry=marker>=0 && t.location.line>marker+1;
      if(t.retries!==(shouldRetry?1:0)) throw Error('unexpected retry selection');
      if(shouldRetry){selected++;files.add(t.location.file);}
    }
    console.log(JSON.stringify({total:cases.length,selected,files:files.size}));
  }
}
module.exports=Inventory;
