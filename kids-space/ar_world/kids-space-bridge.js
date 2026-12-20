/* Same-origin integration. Media streams remain in the local browser. */
(()=>{'use strict';
 const root=new URL(document.currentScript.src.replace(/kids-space-bridge\.js(?:\?.*)?$/,''),location.href);
 let embedded=false;try{embedded=window.parent!==window&&typeof window.parent.KidsSpaceCanOpenAR==='function'&&window.parent.KidsSpaceCanOpenAR()}catch{}
 if(!embedded){location.replace(new URL('../',root).href);return}
 const streams=new Set();let suspended=false,generation=0;
 const media=navigator.mediaDevices;
 if(media?.getUserMedia){
  const original=media.getUserMedia.bind(media);
  media.getUserMedia=async constraints=>{
   const mark=generation;
   if(suspended)throw new DOMException('Learning break','NotAllowedError');
   const stream=await original(constraints);
   if(suspended||mark!==generation){stream.getTracks().forEach(t=>t.stop());throw new DOMException('Learning break','AbortError')}
   streams.add(stream);return stream;
  };
 }
 function pause(){
  suspended=true;generation++;
  try{window.KidsSpaceStopAR?.()}catch{}
  for(const stream of streams){stream.getTracks().forEach(t=>t.stop())}streams.clear();
  for(const v of document.querySelectorAll('video,audio'))try{v.pause();if(v.srcObject)v.srcObject.getTracks().forEach(t=>t.stop())}catch{}
 }
 function resume(){suspended=false}
 window.KidsSpaceARBridge={pause,resume};
 window.addEventListener('pagehide',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{try{if(window.parent.KidsSpaceCanPlayAR())resume()}catch{}}});
})();
