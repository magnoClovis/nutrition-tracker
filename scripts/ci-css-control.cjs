'use strict';
const fs=require('node:fs');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const http=require('node:http');
const assert=require('node:assert/strict');
const {compare}=require('./ci-assertion-parity.cjs');
async function run(runtime){
  console.log('CSS control:',runtime);
  const vite=runtime==='vite';
  const html=fs.readFileSync(vite?'dist/index.html':'tests/fixtures/index.legacy.html','utf8');
  const href=html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"/)[1];
  assert.match(href,vite?/^\.\/assets\/index-[\w-]+\.css$/:/^one-ui\.css(?:\?v=\d+)?$/);
  const root=vite?'dist/':'';
  const css=fs.readFileSync(root+href.split('?')[0],'utf8');
  const font=vite?'assets/'+fs.readdirSync('dist/assets').find(n=>/^inter-latin-wght-normal-[\w-]+\.woff2$/.test(n)):
    'vendor/inter-latin-wght-normal.woff2';
  const bytes=fs.readFileSync(root+font);
  const head=html.match(/<meta name="viewport"[^>]+>/)[0]+
    html.match(/<link rel="stylesheet"[^>]+>/)[0]+html.match(/<style>[\s\S]*?<\/style>/)[0];
  let hits=0;
  const slow=process.argv.includes('--late-css');
  const server=http.createServer((req,res)=>{
    const url=req.url.split('?')[0];
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data: 'self'");
    // Both app entry points load scripts after styles. A local no-op restores
    // the stylesheet barrier before DOMContentLoaded without running the app.
    const barrier=process.argv.includes('--no-barrier')?'':'<script src="/barrier.js"></script>';
    if(url==='/barrier.js'){
      res.setHeader('Content-Type','application/javascript');
      return res.end('void 0;');
    }
    if(url==='/index.html'){
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end('<!doctype html><html lang="pt"><head>'+head+barrier+'</head><body></body></html>');
    }
    if(url==='/'+href.replace(/^\.\//,'').split('?')[0]){
      hits++;
      res.setHeader('Content-Type','text/css; charset=utf-8');
      if(slow)return setTimeout(()=>res.end(css),350);
      return res.end(css);
    }
    if(url==='/'+font){res.setHeader('Content-Type','font/woff2');return res.end(bytes);}
    res.writeHead(404).end();
  });
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  try{
    const env={TROFIA_CSS_PROBE:runtime,TROFIA_CSS_URL:'http://127.0.0.1:'+server.address().port+'/'};
    for(const k of ['PATH','SystemRoot','TEMP','TMP','USERPROFILE','HOME','PLAYWRIGHT_BROWSERS_PATH'])
      if(process.env[k])env[k]=process.env[k];
    const focus=process.argv[2]==='--camera'?['embedded-camera-hotfix.visual.spec.js:5']:[];
    const {stdout}=await promisify(execFile)(process.execPath,[require.resolve('@playwright/test/cli'),
      'test','--config=tests/fixtures/ci-css-control/playwright.config.cjs',...focus],{env});
    assert.ok(hits>0);
    return stdout;
  }finally{server.close();}
}
async function main(){
  const count=process.argv[2]==='--camera'?4:32;
  const summary=compare(await run('legacy'),await run('vite'),count);
  console.log(summary);
  assert.equal(summary.matched,count);
}
main().catch(e=>{
  console.error('CSS control not confirmed',e.stdout?.match(/failed line [^\r\n]+/g)||e.code);
  process.exitCode=1;
});
