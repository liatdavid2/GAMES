/* Shared client-only video quality and recording duration policy. */
(() => {
 'use strict';
 const MAX_MS=300_000, FPS=30, LONG_EDGE=1280, SHORT_EDGE=720,
 VIDEO_BPS=8_000_000, AUDIO_BPS=192_000, TIMESLICE=250;
 const LIMIT_MESSAGE='High-quality 720p video · up to 5 minutes.';
 const SIZE_ERROR='Cannot save an empty or invalid video.';
 function dimensions(w,h){
   const factor=Math.min(1,LONG_EDGE/Math.max(w,h),SHORT_EDGE/Math.min(w,h));
   return {width:Math.max(2,Math.floor(w*factor/2)*2),height:Math.max(2,Math.floor(h*factor/2)*2)};
 }
 function createRecorder(stream){
   const hasAudio=stream.getAudioTracks().length>0;
   const types=hasAudio?['video/webm;codecs=vp9,opus','video/mp4;codecs=avc1.64001F,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm']:['video/webm;codecs=vp9','video/mp4;codecs=avc1.64001F','video/webm;codecs=vp8','video/mp4','video/webm'];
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
 // Stop only at the duration limit; never reject a video based on file size.
 function budget(){
   let requested=false;
   return {add(){},tick(elapsed,stop){
     if(elapsed>=MAX_MS&&!requested){requested=true;stop();}
   }};
 }
 function valid(blob){return !!blob&&blob.size>0;}
 window.ARVideo=Object.freeze({MAX_MS,FPS,LONG_EDGE,SHORT_EDGE,VIDEO_BPS,AUDIO_BPS,TIMESLICE,LIMIT_MESSAGE,SIZE_ERROR,dimensions,createRecorder,capture,budget,valid});
})();
