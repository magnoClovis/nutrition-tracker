'use strict';
// Reuse only after the complete matrix. Never narrow the initial PR selection.
// Pin the reviewed Capacitor transition, not just the names of the manifests.
const plugin = new Map([
  ['package.json',['278bd06c016c4f47302d622d3a424c17fc33c749','47d9fd73e22d3adf174a4edbc69e12c028557a6b']],
  ['package-lock.json',['44ec4ff5090c9ee429fe9d2be114538a2fbbbea8','23493a6ff8ba2189e6e56ca4c1ba182bd1028143']],
  ['capacitor.config.json',['84bf2deb8b02531f51c40a19bda2181cd10196e1','4b9537402c30b1f0f334df3496c3eaee858c570d']]
]);
const native = new Set(['android/app/capacitor.build.gradle','android/capacitor.settings.gradle',
  'android/app/src/main/AndroidManifest.xml','android/app/src/main/res/drawable/ic_stat_trofia_reminder.xml']);
function verifiedApp(paths,base,ref,git){
  const files=new Set(paths);
  if(!files.size||files.size!==paths.length)return false;
  const hasPlugin=paths.some(p=>plugin.has(p)||native.has(p));
  if(hasPlugin&&![...plugin.keys(),...native,'src/composite/local-reminders-runtime.js'].every(p=>files.has(p)))return false;
  const raw=git('diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',base,ref).split('\0');
  if(raw.pop()!==''||raw.length!==2*files.size)return false;
  let app=false;
  for(let i=0;i<raw.length;i+=2){
    const p=raw[i+1];
    const m=/^:(100644|000000) 100644 ([a-f0-9]{40}) ([a-f0-9]{40}) ([MA])$/.exec(raw[i]);
    if(!m||!files.delete(p)||(m[1]==='000000')!==(m[4]==='A'))return false;
    if(plugin.has(p)){
      if(!plugin.get(p).every((hash,j)=>hash===m[2+j]))return false;
    }else if(native.has(p)||/^documentation\/(estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p)||
      /^tests\/unit\/[\w-]+\.test\.js$/.test(p))continue;
    else if(/^(nutrition-tracker-controller|settings-panel|(?:diary|metrics|pantry)-screen)\.js$/.test(p)||
      /^src\/(?:components|leaf|composite)\/[\w-]+\.jsx?$/.test(p)||
      (hasPlugin&&['src/App.jsx','src/firebase/firebase-storage.js'].includes(p)))app=true;
    else return false;
  }
  return app&&!files.size&&(hasPlugin||paths.some(p=>/^src\/(components|leaf|composite)\//.test(p)));
}
module.exports={verifiedApp};
