'use strict';
const {execFileSync} = require('node:child_process');
const {fromGit} = require('./ci-impact.cjs');

// Read committed objects only. Never check out a historical tree or run its scripts.
const head = process.argv[2];
if (!/^[a-f0-9]{40}$/.test(head || '')) throw new Error('Expected a full commit ID');
const commits = execFileSync('git',['log','--first-parent','--format=%H %P','-30',head],
  {encoding:'utf8'}).trim().split(/\r?\n/);
const counts = {};
const rows = commits.map(line => {
  const [id,base] = line.split(' ');
  const {risk,mode} = fromGit(base,id);
  counts[risk] = (counts[risk] || 0)+1;
  return {id,risk,mode};
});
console.log(JSON.stringify({counts,rows}));
