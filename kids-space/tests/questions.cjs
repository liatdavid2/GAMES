const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const ctx={window:{},Math};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','learning.js'),'utf8'),ctx);
const L=ctx.window.Learning;
let count=0;
for(let age=3;age<=12;age++)for(let level of ['auto','easy','hard'])for(let i=0;i<100;i++)for(let subject of ['math','english']){
  const q=L.question(subject,{age,level,custom:[]});
  assert.equal(q.options.length,4);
  assert.equal(new Set(q.options).size,4);
  assert(q.options.includes(q.answer));
  assert.equal(q.subject,subject);
  count++;
}
console.log('PASS: '+count+' questions');
