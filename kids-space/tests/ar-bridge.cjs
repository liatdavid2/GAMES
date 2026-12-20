const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','ar_world','kids-space-bridge.js'),'utf8');
let stopped=0,delegate=0,resolvePending;
const window={parent:{KidsSpaceCanOpenAR:()=>true,KidsSpaceCanPlayAR:()=>true},KidsSpaceStopAR:()=>delegate++,addEventListener(){}};
const document={currentScript:{src:'https://example.test/kids-space/ar_world/kids-space-bridge.js'},querySelectorAll:()=>[],addEventListener(){}};
const mediaDevices={getUserMedia:()=>new Promise(resolve=>{resolvePending=resolve})};
const context={window,document,navigator:{mediaDevices},location:{href:document.currentScript.src,replace(){throw Error('Unexpected redirect')}},URL,DOMException};
const makeStream=()=>({getTracks:()=>[{stop(){stopped++}}]});
(async()=>{
 vm.createContext(context);vm.runInContext(source,context);
 let pending=mediaDevices.getUserMedia({video:true});resolvePending(makeStream());await pending;
 window.KidsSpaceARBridge.pause();assert.equal(stopped,1);assert.equal(delegate,1);await assert.rejects(mediaDevices.getUserMedia({video:true}),{name:'NotAllowedError'});
 window.KidsSpaceARBridge.resume();
 pending=mediaDevices.getUserMedia({video:true});window.KidsSpaceARBridge.pause();resolvePending(makeStream());await assert.rejects(pending,{name:'AbortError'});assert.equal(stopped,2);
 let redirected;const top={addEventListener(){}};top.parent=top;
 vm.runInNewContext(source,{window:top,document,location:{href:document.currentScript.src,replace:u=>redirected=u},URL});
 assert.equal(redirected,'https://example.test/kids-space/');
 console.log('PASS: AR bridge stops live streams, rejects pending permission after pause, resumes safely and routes direct entries to Kids Space.');
})().catch(e=>{console.error(e);process.exit(1)});
