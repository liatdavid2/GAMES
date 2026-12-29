/* Network-first, release-specific cache and local-data-preserving update path. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),scope='https://example.test/kids-space/',handlers={},cache=new Map();
let network=true,lastOptions,installRequests=[],fallbackLookups=[];
const saved={match:async req=>{const key=typeof req==='string'?req:req.url;fallbackLookups.push(key);return cache.get(key)},put:async(req,r)=>cache.set(req.url,r),addAll:async requests=>{installRequests=requests;for(const req of requests)cache.set(req.url,new Response('installed:'+req.url))}};
const self={registration:{scope},addEventListener:(e,f)=>handlers[e]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
const ctx={self,location:{origin:'https://example.test'},URL,Request,Response,caches:{open:async()=>saved,keys:async()=>[],delete:async()=>{}},fetch:async(req,o)=>{lastOptions=o;if(!network)throw Error('offline');return new Response('fresh:'+req.url)},console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),ctx);
(async()=>{
 let install;handlers.install({waitUntil:p=>install=p});await install;
 assert(installRequests.every(r=>r.cache==='reload'));
 assert(installRequests.some(r=>r.url===scope+'core/games.js?v=22'));
 const request=new Request(scope+'core/games.js?v=22');let response;handlers.fetch({request,respondWith:p=>response=p});assert.match(await (await response).text(),/^fresh:/);assert.equal(lastOptions.cache,'no-store');
 network=false;handlers.fetch({request,respondWith:p=>response=p});assert.match(await (await response).text(),/^fresh:/);
 const index=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(index.includes('core/games.js?v=22'));assert(index.includes('v22 · Refresh'));
 const refresh=fs.readFileSync(path.join(root,'refresh.html'),'utf8');assert(!/localStorage|indexedDB|deleteDatabase/.test(refresh));assert(refresh.includes('r.scope===scope'));
 assert(JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).games.includes('Snake'));
 console.log('PASS: network-first versioned game scripts, cache reload/fallback, version marker and refresh preserving saved profiles.');
})().catch(e=>{console.error(e);process.exitCode=1});
