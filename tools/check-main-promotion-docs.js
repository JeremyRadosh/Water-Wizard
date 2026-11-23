#!/usr/bin/env node
'use strict';
// Release-documentation gate for pull requests into main.
// It checks that both documents are part of the PR; it never edits them or merges code.
const {execFileSync}=require('node:child_process');

function missingDocuments(files) {
  const changed=new Set(files.map(p=>p.trim()).filter(Boolean));
  return ['README.md','CHANGELOG.md'].filter(p=>!changed.has(p));
}

function main() {
  const base=process.argv[2], head=process.argv[3]||'HEAD';
  if (!base) {
    console.error('Usage: node tools/check-main-promotion-docs.js <base-sha> [head-ref]');
    process.exitCode=2;
    return;
  }
  let output;
  try {
    output=execFileSync('git',['diff','--name-only',base+'...'+head],{encoding:'utf8'});
  } catch(err) {
    console.error('Unable to compare the promotion with the target branch:',err.message);
    process.exitCode=2;
    return;
  }
  const missing=missingDocuments(output.split(/\r?\n/));
  if(missing.length) {
    console.error('Main promotion is missing required documentation changes: '+missing.join(', '));
    console.error('Update both files in the PR, reflecting verified changes and release status. Do not invent release history.');
    process.exitCode=1;
  } else {
    console.log('PASS: README.md and CHANGELOG.md are included in this main promotion.');
  }
}
if (require.main===module) main();
module.exports={missingDocuments};
