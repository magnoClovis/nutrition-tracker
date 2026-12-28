const {sample}=require('../../../scripts/ci-assertion-parity.cjs');
const expected=new Map([
  ['async poll 0',[]],['async poll 1',['poll-attempt']],
  ['poll 0',['poll-location']],['poll 1',['poll-attempt','poll-location']],
  ['caught assertion',['assertion-error']]
]);
module.exports=class {
  onTestEnd(test,result){
    let reasons=[];
    const [,digest]=sample(test,result,__dirname,([,codes])=>{reasons=codes;});
    const want=expected.get(test.title);
    if(!want||JSON.stringify(reasons)!==JSON.stringify(want)||!!digest!==!want.length)this.failed=true;
    expected.delete(test.title);
    console.log(JSON.stringify({line:test.location.line,usable:!!digest,reasons}));
  }
  onEnd(){
    if(this.failed||expected.size)return {status:'failed'};
  }
};
