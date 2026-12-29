const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.textContent='';if(tag==='canvas')this.canvas=createCanvas(240,150)}
 append(...x){this.children.push(...x)}setAttribute(){}setPointerCapture(){}getBoundingClientRect(){return {left:0,top:0,width:240,height:150}}getContext(t){return this.canvas?.getContext(t)}
}
const window={},document={createElement:t=>new Element(t)},ctx={window,document,Math};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','learning/index.js'),'utf8'),ctx);const L=window.Learning;
const q={kind:'count',objects:['⭐','⭐','⭐'],answer:'3',subject:'math'};
const visual=L.renderPrompt(q,'quizQ');assert.equal(visual.children[0].children.length,3);assert.equal(visual.children[1].textContent,'= ?');
for(const [kind,trace] of [['trace-letter','B'],['trace-number','3']]){
 const box=L.renderPrompt({kind,trace,prompt:trace+' = ?',subject:kind==='trace-letter'?'english':'math'},'quizQ');const c=box.children[0];assert.equal(c.tagName,'canvas');
 const before=c.canvas.toBuffer('image/png');
 c.onpointerdown({clientX:70,clientY:60,pointerId:1,preventDefault(){}});c.onpointermove({clientX:150,clientY:80});c.onpointerup();
 assert.notDeepEqual(c.canvas.toBuffer('image/png'),before);
}
assert.equal(L.renderPrompt({subject:'math',prompt:'3 + 4 = ?',kind:'arithmetic'},'quizQ').textContent,'3 + 4 = ?');
for(let i=0;i<100;i++){
 const q=L.math(5);const {a,b,op}=q.visualOperands;
 const box=L.renderPrompt(q,'quizQ'),row=box.children[0];
 assert.equal(row.children[0].children.length,a);
 if(op==='+')assert.equal(row.children[2].children.length,b);
 else assert.equal(row.children[0].children.filter(e=>e.className==='removed').length,b);
 assert.equal(box.children[1].textContent,q.prompt);
}
console.log('PASS: count objects, number/letter tracing with pointer, clear arithmetic');
