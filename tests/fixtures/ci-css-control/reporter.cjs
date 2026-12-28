const {sample,marker}=require('../../../scripts/ci-assertion-parity.cjs');
module.exports=class {
  onBegin(config){this.root=config.rootDir;}
  onTestEnd(test,result){
    console.log(marker+JSON.stringify(sample(test,result,this.root)));
    if(result.status!=='passed'){
      const keys=['htmlBackground','bodyBackground','rootBackground','mainBackground','mainOverflowY']
        .filter(k=>result.error?.message?.split('\n').filter(l=>l.includes(k)).length>1);
      console.log('failed line '+test.location.line+' at '+
        (result.error?.location?.line||0)+' '+test.parent.project().name+' '+keys.join(','));
    }
  }
};
