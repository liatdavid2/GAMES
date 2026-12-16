/* Lightweight client-side illustration rig. Authored landmarks for these original
   sprites; GPU-local warps preserve the actual artwork. No camera/model/network. */
(() => {
 const faces = {"intro":[[[0.5642,0.1811],[0.5084,0.1468],[0.5792,0.117]]],"cinderella":[[[0.4044,0.1917],[0.3855,0.1401],[0.4315,0.1519]]],"aladdin":[[[0.5318,0.2241],[0.467,0.1814],[0.5399,0.1651]]],"sisters":[[[0.3308,0.1833],[0.2901,0.1287],[0.3512,0.1479]],[[0.6153,0.2722],[0.5584,0.2427],[0.6289,0.222]]],"mermaid":[[[0.6283,0.2299],[0.5661,0.196],[0.6148,0.1783]]],"peter":[[[0.6785,0.1747],[0.6337,0.1408],[0.6826,0.1201]]],"pinocchio":[[[0.5609,0.3096],[0.4916,0.2635],[0.5636,0.2323]]],"rapunzel":[[[0.581,0.277],[0.531,0.2503],[0.585,0.2266]]],"alice":[[[0.4917,0.239],[0.4374,0.1946],[0.5012,0.1738]]],"snowqueen":[[[0.5231,0.1366],[0.4593,0.1131],[0.5285,0.0993]]],"treasure":[[[0.537,0.1693],[0.5112,0.1309],[0.5574,0.1337]]],"final":[[[0.5642,0.1811],[0.5084,0.1468],[0.5792,0.117]]]};
 const gestures={intro:[[.30,.28],[.83,.24]],aladdin:[[.20,.34],[.78,.32]],sisters:[[.15,.27],[.80,.38]],peter:[[.35,.16],[.88,.23]],pinocchio:[[.27,.43],[.75,.51]],snowqueen:[[.18,.36],[.82,.36]],treasure:[[.34,.22],[.75,.25]],final:[[.30,.28],[.83,.24]]};
 const avatar=document.getElementById('avatar'),image=document.getElementById('drawing');
 const canvas=document.createElement('canvas'); canvas.id='actorRig';canvas.setAttribute('aria-hidden','true');image.after(canvas);
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 let gl,program,texture,kind='',active=false,ready=false,frame=0,started=0,pulse=-1e5,last=0,uniforms={};
 const vert='attribute vec2 p; varying vec2 uv; void main(){gl_Position=vec4(p,0.,1.);uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);}';
 const frag=`precision mediump float;
 varying vec2 uv; uniform sampler2D tex; uniform vec2 mouth[2], eyeL[2], eyeR[2], hand[2]; uniform float size[2], aperture[2], blink[2], motion;
 vec2 deform(vec2 q,vec2 c,vec2 radius,float a){vec2 d=q-c;vec2 z=d/radius;float g=exp(-dot(z,z)*1.8);return q-vec2(0.,d.y*a*g);}
 void main(){
  vec2 q=uv;
  for(int i=0;i<2;i++){
   if(size[i]>0.){
    float s=size[i];vec2 head= (mouth[i]+(eyeL[i]+eyeR[i])*.5)*.5;
    vec2 r=(q-head)/vec2(s*.26,s*.27);
    q.x+=motion*.003*exp(-dot(r,r)*2.);
    q=deform(q,mouth[i],vec2(s*.10,s*.074),aperture[i]);
    q=deform(q,eyeL[i],vec2(s*.071,s*.052),blink[i]);
    q=deform(q,eyeR[i],vec2(s*.071,s*.052),blink[i]);
   }
   if(hand[i].x>0.){vec2 d=(q-hand[i])/vec2(.13,.15);q.y+=motion*.010*exp(-dot(d,d)*2.5)*(i==0?1.:-1.);}
  }
  gl_FragColor=texture2D(tex,clamp(q,0.,1.));
 }`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 function init(){try{
  gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)return false;
  program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  for(const key of ['mouth[0]','eyeL[0]','eyeR[0]','hand[0]','size[0]','aperture[0]','blink[0]','motion','tex'])uniforms[key]=gl.getUniformLocation(program,key);
  gl.uniform1i(uniforms.tex,0);return true;
 }catch(e){console.warn('Illustration animation unavailable',e);gl=null;return false;}}
 function load(){
  ready=false;avatar.classList.remove('rig-ready');
  if(!faces[kind]||!image.complete||!image.naturalWidth||reduce.matches)return;
  if(!gl&&!init())return;
  try{
   const ratio=Math.min(1,900/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.round(image.naturalWidth*ratio);canvas.height=Math.round(image.naturalHeight*ratio);
   gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   const fs=faces[kind],arr=(j)=>new Float32Array([...(fs[0]?.[j]||[-1,-1]),...(fs[1]?.[j]||[-1,-1])]);
   gl.uniform2fv(uniforms['mouth[0]'],arr(0));gl.uniform2fv(uniforms['eyeL[0]'],arr(1));gl.uniform2fv(uniforms['eyeR[0]'],arr(2));
   const hand=gestures[kind]||[];gl.uniform2fv(uniforms['hand[0]'],new Float32Array([...(hand[0]||[-1,-1]),...(hand[1]||[-1,-1])]));
   gl.uniform1fv(uniforms['size[0]'],new Float32Array(fs.map((f)=>Math.max(.65,Math.min(1.15,Math.abs(f[2][0]-f[1][0])/.062))).concat([0]).slice(0,2)));
   ready=true;if(active)start();
  }catch(e){console.warn('Illustration rig fallback',e);ready=false;}
 }
 function paint(now){
  frame=0;if(!active||!ready||reduce.matches||document.hidden||document.body.dataset.photo==='on'){avatar.classList.remove('rig-ready');return;}
  if(now-last<32){frame=requestAnimationFrame(paint);return;}last=now;
  const t=(now-started)/1000; const word=Math.max(0,1-(now-pulse)/210);
  const phoneme=(Math.sin(t*19)+Math.sin(t*31+1.3)*.42)*.5+.5;
  const open=(phoneme-.6)*1.4+word*.27;
  const wink=(offset)=>{const b=(t+offset)%4.1;return b>3.78?-2.5*Math.sin(Math.PI*(b-3.78)/.32):0;};
  gl.useProgram(program);gl.uniform1fv(uniforms['aperture[0]'],new Float32Array([open,kind==='sisters'?(Math.sin(t*17+1)*.32-.36):0]));gl.uniform1fv(uniforms['blink[0]'],new Float32Array([wink(0),wink(1.5)]));gl.uniform1f(uniforms.motion,Math.sin(t*3.1));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  avatar.classList.add('rig-ready');frame=requestAnimationFrame(paint);
 }
 function start(){if(!frame&&ready&&active&&!reduce.matches)frame=requestAnimationFrame(paint);}
 function stop(){cancelAnimationFrame(frame);frame=0;avatar.classList.remove('rig-ready');}
 image.addEventListener('load',load);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;stop();gl=null;});
 canvas.addEventListener('webglcontextrestored',()=>{gl=null;load();});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 reduce.addEventListener?.('change',()=>{if(reduce.matches)stop();else load();});
 window.TaleActor={
  select(name){if(kind===name)return;kind=name;stop();ready=false;},
  speak(on){active=on;if(on){started=performance.now();pulse=started;start();}else stop();},
  word(){pulse=performance.now();},
  refresh(){if(active)start();},
  load
 };
})();
