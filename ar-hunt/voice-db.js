const audioDB=()=>new Promise((resolve,reject)=>{let q=indexedDB.open('magic-kingdom-voice-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('clips');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
async function voiceGet(n){let db=await audioDB();return new Promise((resolve,reject)=>{let tx=db.transaction('clips','readonly'),q=tx.objectStore('clips').get(n);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close()})}
async function voicePut(n,blob){let db=await audioDB();return new Promise((resolve,reject)=>{let tx=db.transaction('clips','readwrite');tx.objectStore('clips').put(blob,n);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
// New story recordings are isolated from earlier riddle recordings.
const clipId=(n,phase)=>n===0?'tales-intro':`tales-station-${String(n).padStart(2,'0')}-${phase}`;
const clipName=(id,ext)=>`${id}.${ext}`;
const hintText=n=>n<10?(window.HUNT_CLUES?.locations?.[n]||'בקשו מההורה רמז למקום הבא.'):(window.HUNT_CLUES?.treasure||'חזרו למארגן יום ההולדת לקבל את האוצר האמיתי!');
const clipText=(n,phase)=>n===0?introNarration():phase==='hint'?hintText(n):activityNarration(MISSIONS[n-1]);
