/* Shared client-only video quality and strict size policy. */
(() => {
 'use strict';
 const MAX_BYTES=5_000_000, MAX_MS=300_000, FPS=24, LONG_EDGE=854, SHORT_EDGE=480,
 VIDEO_BPS=700_000, AUDIO_BPS=64_000, TIMESLICE=250;
 const LIMIT_MESSAGE='Videos are limited to 5 MB or 5 minutes, whichever comes first.';
 const SIZE_ERROR='Cannot save: the browser created a file larger than 5 MB. Try a shorter video.';
 function dimensions(w,h){
   const factor=Math.min(1,LONG_EDGE/Math.max(w,h),SHORT_EDGE/Math.min(w,h));
   return {width:Math.max(2,Math.floor(w*factor/2)*2),height:Math.max(2,Math.floor(h*factor/2)*2)};
 }
 function createRecorder(stream){
   const hasAudio=stream.getAudioTracks().length>0;
   const types=hasAudio?['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/mp4','video/webm']:['video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4','video/webm'];
   const opts={videoBitsPerSecond:VIDEO_BPS,...(hasAudio?{audioBitsPerSecond:AUDIO_BPS}:{})};
   for(const mimeType of types){
     try{if(MediaRecorder.isTypeSupported(mimeType))return new MediaRecorder(stream,{...opts,mimeType});}catch{}
   }
   return new MediaRecorder(stream,opts);
 }
 // Use a fixed-resolution output canvas; never capture a low-res CSS preview.
 function capture(source){
   const output=document.createElement('canvas');
   Object.assign(output,dimensions(source.width,source.height));
   const ctx=output.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas unavailable');
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   let running=true,raf=0,last=-Infinity;
   function copy(t){
     if(!running)return;
     if(t-last>=1000/FPS-2){
       const scale=Math.min(output.width/source.width,output.height/source.height);
       const w=source.width*scale,h=source.height*scale;
       ctx.fillStyle='#000';ctx.fillRect(0,0,output.width,output.height);ctx.drawImage(source,(output.width-w)/2,(output.height-h)/2,w,h);last=t;
     }
     raf=requestAnimationFrame(copy);
   }
   copy(performance.now());
   let stream;
   try{stream=output.captureStream(FPS);}catch(e){running=false;cancelAnimationFrame(raf);throw e;}
   return {stream,stop(){running=false;cancelAnimationFrame(raf);stream.getVideoTracks().forEach(t=>t.stop());}};
 }
 // Keep a conservative reserve for delayed encoder data and container finalization.
 function budget(){
   let bytes=0,largest=0,requested=false,lastChunk=performance.now();
   function requestStop(stop){if(!requested){requested=true;stop();}}
   return {get bytes(){return bytes;},add(chunk,stop){
     bytes+=chunk.size;lastChunk=performance.now();largest=Math.max(largest,chunk.size);
     const reserve=Math.max(650_000,Math.min(2_000_000,largest*2));
     if(bytes>=MAX_BYTES-reserve)requestStop(stop);
   },tick(elapsed,stop){
     if(elapsed>=MAX_MS){requestStop(stop);return;}
     // Some MP4 encoders buffer chunks. Estimate the buffered output only
     // when no recent chunks have been delivered; still verify final bytes.
     const silence=performance.now()-lastChunk;
     if(silence>4000&&bytes+silence*(VIDEO_BPS+AUDIO_BPS)/8000>=MAX_BYTES-850000)requestStop(stop);
   }};
 }
 function valid(blob){return !!blob&&blob.size>0&&blob.size<=MAX_BYTES;}
 window.ARVideo=Object.freeze({MAX_BYTES,MAX_MS,FPS,LONG_EDGE,SHORT_EDGE,VIDEO_BPS,AUDIO_BPS,TIMESLICE,LIMIT_MESSAGE,SIZE_ERROR,dimensions,createRecorder,capture,budget,valid});
})();
