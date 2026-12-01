const audioDB=()=>new Promise((resolve,reject)=>{let q=indexedDB.open('ar-hunt-voice-v5',1);q.onupgradeneeded=()=>q.result.createObjectStore('clips');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
async function voiceGet(n){let db=await audioDB();return new Promise((resolve,reject)=>{let tx=db.transaction('clips','readonly'),q=tx.objectStore('clips').get(n);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close()})}
async function voicePut(n,blob){let db=await audioDB();return new Promise((resolve,reject)=>{let tx=db.transaction('clips','readwrite');tx.objectStore('clips').put(blob,n);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
// Separate recordings prevent old combined riddle/activity clips from playing early.
const clipId=(n,phase)=>n===0?'intro-v9':`station-${String(n).padStart(2,'0')}-${phase}`;
const clipName=(id,ext)=>`${id}.${ext}`;
// After station n, point to location n+1; after the last station, to the real treasure.
const hintText=n=>n<10?(window.HUNT_CLUES?.locations?.[n]||'בקשו מההורה רמז למקום הבא.'):(window.HUNT_CLUES?.treasure||'חזרו למארגן יום ההולדת כדי לקבל את האוצר האמיתי!');
const clipText=(n,phase)=>n===0?introNarration():phase==='hint'?hintText(n):phase==='task'?activityNarration(MISSIONS[n-1]):riddleNarration(MISSIONS[n-1]);
