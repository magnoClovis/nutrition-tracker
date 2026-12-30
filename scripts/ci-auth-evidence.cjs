'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');

const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
function requireProof(ok){
  if(!ok)throw Error('Invalid fixture evidence');
}

// The runner-side witness receives no credentials, account identifiers or
// fixture contents. One bounded JSON response per local connection, then EOF.
function requestEvidence(pipe,request){
  return new Promise((resolve,reject)=>{
    const socket=require('node:net').createConnection(pipe);
    const chunks=[];
    let size=0;
    const stop=()=>socket.destroy(Error('Witness unavailable'));
    const timer=setTimeout(stop,5000);
    socket.once('connect',()=>socket.write(JSON.stringify(request)+'\n'));
    socket.on('data',chunk=>{
      size+=chunk.length;
      if(size>16384)return stop();
      chunks.push(chunk);
    });
    socket.once('error',reject);
    socket.once('end',()=>resolve(Buffer.concat(chunks).toString('utf8')));
    socket.once('close',()=>{
      clearTimeout(timer);
      reject(Error('Witness closed'));
    });
  });
}

// The independently reviewed manifest pins both the verification key and
// expected digests. A response may never supply its own trusted reference.
function reader(source,exchange=requestEvidence){
  const {RUNNER_TEMP:root,GITHUB_RUN_ID:run,GITHUB_RUN_ATTEMPT:attempt,GITHUB_SHA:sha}=source;
  requireProof(path.isAbsolute(root) && /^[1-9]\d*$/.test(run) && /^[1-9]\d*$/.test(attempt) &&
    /^[a-f0-9]{40}$/.test(sha) && /^[a-f0-9]{64}$/.test(source.TROFIA_E5_REFERENCE_SHA256));
  const file=path.join(root,'trofia-e5-reference.json');
  requireProof(fs.statSync(file).size<=16384);
  const bytes=fs.readFileSync(file);
  const reference=digest(bytes);
  requireProof(reference===source.TROFIA_E5_REFERENCE_SHA256);
  const manifest=JSON.parse(bytes);
  const key=crypto.createPublicKey(manifest.publicKey);
  requireProof(key.asymmetricKeyType==='ed25519' && manifest.version===1);
  const pipe=process.platform==='win32'?'\\\\.\\pipe\\trofia-e5-'+run+'-'+attempt:
    path.join(root,'trofia-e5-'+run+'-'+attempt+'.sock');
  return async(account,phase)=>{
    const expected=manifest[account];
    const email=source[account==='primary'?'NUTRITION_TEST_EMAIL':'NUTRITION_TEST_SECONDARY_EMAIL'].trim().toLowerCase();
    requireProof(expected.emailHash===digest(email) && /^[0-9a-f]{64}$/.test(expected.uidHash));
    const challenge={reference,run,attempt,sha,account,phase,nonce:crypto.randomUUID()};
    const {payload,signature}=JSON.parse(await exchange(pipe,{...challenge}));
    requireProof(typeof payload==='string' && crypto.verify(null,Buffer.from(payload),key,Buffer.from(signature,'base64')));
    const row=JSON.parse(payload);
    requireProof(Object.entries(challenge).every(([k,v])=>row[k]===v) &&
      row.uidHash===expected.uidHash && row.emailHash===expected.emailHash);
    for(const value of Object.values(expected.fixtures))requireProof(typeof value==='string'&&/^[0-9a-f]{64}$/.test(value));
    return {account,email,uidHash:expected.uidHash,trusted:expected.fixtures,current:row.current,
      profileReady:row.profileReady,metricsReady:row.metricsReady,backupReady:row.backupReady,
      sessionReady:row.sessionReady,restored:row.restored};
  };
}
module.exports={reader,digest};
