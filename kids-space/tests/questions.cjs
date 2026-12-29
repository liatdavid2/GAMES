const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const ctx={window:{},Math};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','learning/index.js'),'utf8'),ctx);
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
// Verify actual arithmetic and exact age tiers, not only answer membership.
for(let age=3;age<=12;age++){
 const seen=new Set();
 for(let i=0;i<300;i++){
  const q=L.math(age,'auto');
  assert.equal(q.options.length,4);
  if(q.kind==='count'){assert.equal(q.objects.length,+q.answer);assert(+q.answer<= (age===3?5:10));seen.add('count');continue}
  if(q.kind==='trace-number'){assert.equal(q.trace,q.answer);seen.add('trace');continue}
  const m=q.prompt.match(/^(\d+)(%)? ([+−×÷]) (\d+) = \?$/);assert(m,q.prompt);
  let a=+m[1],b=+m[4],op=m[3];if(m[2])a/=100;
  const expected={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
  assert.equal(+q.answer,expected,q.prompt);
  seen.add(m[2]?'%':op);
 }
 if(age<=4)assert.deepEqual([...seen].sort(),['count','trace']);
 else if(age<=6)assert.deepEqual([...seen].sort(),['+','−'].sort());
 else if(age<=8)assert.deepEqual([...seen].sort(),['×','÷'].sort());
}
for(let i=0;i<100;i++){
 const t=L.english(3,'auto');assert.equal(t.kind,'trace-letter');assert.equal(t.answer,t.trace);
 const q=L.english(5,'auto');assert.equal(q.kind,'first-letter');assert(/^[A-Z]$/.test(q.answer));
 const s=L.english(6,'auto');if(s.kind==='starts-with'){assert.equal(s.answer[0].toUpperCase(),s.prompt[0]);assert.equal(s.options.filter(o=>o[0].toUpperCase()===s.prompt[0]).length,1)}
}
console.log('PASS: age bands, arithmetic correctness, counting, tracing and first-letter recognition');
