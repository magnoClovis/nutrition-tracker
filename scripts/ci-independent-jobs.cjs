'use strict';
const checks='Independent - unit and Worker';
const emulators='Independent - Functions emulators';
const names=[checks,emulators];
// Historical evidence has neither job. A partial rollout must never count.
function expected(jobs){
  return jobs.some(j=>names.includes(j.name))?names:[];
}
module.exports={checks,emulators,names,expected};
