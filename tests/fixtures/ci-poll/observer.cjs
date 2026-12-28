const {sample,pollSample}=require('../../../scripts/ci-assertion-parity.cjs');
module.exports=class {
  ok=false;
  onTestEnd(test,result){
    const strict=sample(test,result,__dirname);
    const control=pollSample(test,result,__dirname);
    this.ok=strict[1]===null&&control[0]===strict[0]&&!!control[1];
  }
  onEnd(result){
    if(!this.ok||result.status!=='passed')return {status:'failed'};
    console.log('Poll control verified; strict result remains unverified.');
  }
};
