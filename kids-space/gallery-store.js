/* Local-only drawing storage. Profile IDs scope every record and query. */
(()=>{'use strict';
const dbName='kids-space-gallery:'+new URL('.',document.currentScript.src).pathname;
let opening;
function db(){
 if(!opening)opening=new Promise((resolve,reject)=>{
  const req=indexedDB.open(dbName,1);
  req.onupgradeneeded=()=>{const store=req.result.createObjectStore('art',{keyPath:['owner','id']});store.createIndex('owner','owner')};
  req.onsuccess=()=>{const d=req.result;d.onversionchange=()=>{d.close();opening=null};resolve(d)};
  req.onerror=()=>reject(req.error);
 }).catch(e=>{opening=null;throw e});
 return opening;
}
async function transaction(mode,work){
 const d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction('art',mode),s=tx.objectStore('art');let value;
  tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Storage transaction cancelled'));
  try{work(s,v=>{value=v},tx)}catch(e){tx.abort();reject(e)}
 });
}
function exists(owner){try{return JSON.parse(localStorage.getItem('kids-space-v1')).profiles.some(p=>p.id===owner)}catch{return false}}
function forProfile(owner){
 if(!owner)throw new Error('No profile');
 return {
  list:()=>transaction('readonly',(s,done)=>{const r=s.index('owner').getAll(owner);r.onsuccess=()=>done(r.result.sort((a,b)=>b.updatedAt-a.updatedAt))}),
  put:record=>transaction('readwrite',(s,done,tx)=>{
   if(!exists(owner)){tx.abort();return}
   const r=s.get([owner,record.id]);r.onsuccess=()=>{
    if(r.result){s.put({...record,owner});done(true);return}
    const c=s.index('owner').count(owner);c.onsuccess=()=>{if(c.result>=50){done(false);return}s.put({...record,owner});done(true)};
   };
  }),
  remove:id=>transaction('readwrite',s=>s.delete([owner,id]))
 };
}
function clearProfile(owner){return transaction('readwrite',s=>{const r=s.index('owner').openCursor(owner);r.onsuccess=()=>{const c=r.result;if(c){c.delete();c.continue()}}})}
window.GalleryStore={forProfile,clearProfile,clearAll:()=>transaction('readwrite',s=>s.clear())};
})();
