'use strict';
/* Original procedural 3D meshes, WebGL lighting and orthographic camera.
   No external 3D engine or model downloads. All vertex positions are 3D. */
const ThreeRig=(()=>{
 const styles={
 robot: {skin:'#dce8ff',accent:'#2478e4',dark:'#34568d',light:'#73e7ff',gold:'#ffce55',width:.58,depth:.37,arm:.15,leg:.17},
 unicorn:{skin:'#f6dfef',accent:'#c779e7',dark:'#a35dbf',light:'#fff4fb',gold:'#ffc95c',width:.55,depth:.37,arm:.15,leg:.17},
 dino:{skin:'#74c936',accent:'#4b9e34',dark:'#377c39',light:'#f5dd87',gold:'#ffb738',width:.59,depth:.46,arm:.17,leg:.23},
 dragon:{skin:'#a56be7',accent:'#7745bd',dark:'#63319d',light:'#ffe0a4',gold:'#ffd56a',width:.54,depth:.42,arm:.16,leg:.20},
 alien:{skin:'#92dc49',accent:'#7053d9',dark:'#448b55',light:'#d6f6a1',gold:'#ffd562',width:.47,depth:.32,arm:.13,leg:.15},
 lion:{skin:'#eda94c',accent:'#c67a32',dark:'#9c522f',light:'#ffdfa0',gold:'#eeb845',width:.58,depth:.40,arm:.18,leg:.20},
 penguin:{skin:'#304363',accent:'#263854',dark:'#1d2d48',light:'#fff6e9',gold:'#ffae35',width:.64,depth:.48,arm:.13,leg:.14},
 fairy:{skin:'#f7c8ae',accent:'#b86adf',dark:'#7940ac',light:'#ffdbef',gold:'#ffd467',width:.34,depth:.225,arm:.082,leg:.09},
 princess:{skin:'#f8c9ae',accent:'#e874b6',dark:'#b4438b',light:'#ffcee7',gold:'#ffd26b',width:.35,depth:.235,arm:.082,leg:.09},
 mermaid:{skin:'#f7c6ab',accent:'#7858cf',dark:'#27529e',light:'#a7eff0',gold:'#ffe0a3',width:.36,depth:.26,arm:.093,leg:.10},
 pirate:{skin:'#eeb88c',accent:'#8b3e94',dark:'#563a70',light:'#fff2d8',gold:'#edbe52',width:.50,depth:.32,arm:.14,leg:.17},
 wizard:{skin:'#ebbb9b',accent:'#6651c2',dark:'#3c2c87',light:'#e4d5ff',gold:'#ffd66b',width:.52,depth:.36,arm:.14,leg:.15},
 octopus:{skin:'#e158b2',accent:'#b32d92',dark:'#8c277f',light:'#ffd0d9',gold:'#ffd16b',width:.58,depth:.42,arm:.16,leg:.16},
 fox:{skin:'#e88842',accent:'#ad4c2b',dark:'#753b36',light:'#fff0ce',gold:'#ffd56b',width:.52,depth:.36,arm:.15,leg:.17},
 cat:{skin:'#b995dc',accent:'#8963bb',dark:'#654789',light:'#f8e7ff',gold:'#ffc7e1',width:.50,depth:.34,arm:.14,leg:.15},
 bunny:{skin:'#d5d9ee',accent:'#a39ac8',dark:'#827ba8',light:'#fff8fd',gold:'#f3aacc',width:.51,depth:.37,arm:.14,leg:.17},
 bear:{skin:'#b98657',accent:'#94623d',dark:'#75492f',light:'#f9dfb3',gold:'#ffc96c',width:.62,depth:.44,arm:.19,leg:.22},
 panda:{skin:'#e8e8f1',accent:'#30384d',dark:'#252a3f',light:'#fffaf1',gold:'#92df82',width:.63,depth:.44,arm:.19,leg:.22}
 };
 const supported=k=>Object.hasOwn(styles,k);
 const elegant=k=>['fairy','mermaid','princess'].includes(k);
 let gl,cv,prog,meshes,loc,error='',ready=false;
 const V=(x,y,z=0)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(1e-6,len(a))),mid=(a,b)=>mul(add(a,b),.5),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const I=[V(1,0,0),V(0,1,0),V(0,0,1)];
 const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
 function init(){if(ready)return true;if(error)return false;try{
  cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL unavailable');
  const shader=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;uniform mat3 axes;uniform vec3 center,scale;uniform vec2 frameCenter,frameSize;uniform float zoom,bend;varying mediump vec3 normal;varying mediump vec3 pos;varying mediump vec3 localPoint;void main(){localPoint=p;vec3 local=p*scale;local.y-=bend*scale.x*p.x*p.x;pos=center+axes*local;normal=normalize(axes*(n/max(scale,vec3(.001))));vec2 xy=(pos.xy-frameCenter)*zoom/frameSize*2.;gl_Position=vec4(xy.x,-xy.y,-pos.z/1800.,1.);}`));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 color;uniform float gloss,faceTint;varying mediump vec3 normal;varying mediump vec3 pos;varying mediump vec3 localPoint;void main(){vec3 N=normalize(normal);vec3 L=normalize(vec3(-.45,-.65,.95));vec3 H=normalize(L+vec3(0.,0.,1.));float d=max(dot(N,L),0.);float fill=max(dot(N,normalize(vec3(.8,.05,.55))),0.);float rim=pow(1.-max(N.z,0.),2.);float spec=pow(max(dot(N,H),0.),mix(12.,65.,gloss))*gloss;float bx=(abs(localPoint.x)-.59)/.25;float by=(localPoint.y-.30)/.23;float blush=faceTint*exp(-bx*bx-by*by)*smoothstep(.05,.65,localPoint.z);vec3 base=mix(color,vec3(.91,.43,.49),blush*.35);vec3 c=base*(.60+.48*d+.15*fill)+vec3(.13,.10,.19)*rim+vec3(1.,.95,.88)*spec*.52;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
  loc={};for(let k of ['axes','center','scale','frameCenter','frameSize','zoom','color','gloss','bend','faceTint'])loc[k]=gl.getUniformLocation(prog,k);loc.p=gl.getAttribLocation(prog,'p');loc.n=gl.getAttribLocation(prog,'n');
  const buffer=(vertices,indices)=>{let a=gl.createBuffer(),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,a);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);return {a,b,count:indices.length};};
  // Superellipsoid = rounded cube at exponent .45; ordinary sphere at 1.
  function surface(e){let v=[],idx=[],rows=20,cols=32;const pow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);for(let j=0;j<=rows;j++){let t=Math.PI*j/rows;for(let i=0;i<=cols;i++){let a=2*Math.PI*i/cols;let q=[pow(Math.sin(t)*Math.cos(a),e),pow(Math.cos(t),e),pow(Math.sin(t)*Math.sin(a),e)];let normal=unit(q.map(x=>pow(x,2/e-1)));v.push(...q,...normal);}}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  function horn(){let v=[],idx=[],N=32,R=16;for(let j=0;j<=R;j++){let t=j/R,r=Math.max(.015,1-t);for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,x=Math.cos(a),z=Math.sin(a);v.push(r*x,1-2*t,r*z,...unit([x,-.5,z]));}}for(let j=0;j<R;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  function gown(){const rows=24,cols=64,v=[],idx=[];const q=(t,u)=>{const rr=.30+.70*Math.pow(t,.79),wave=1+.085*Math.sin(u*10)*t;return [rr*wave*Math.cos(u),2*t-1,rr*wave*Math.sin(u)];};for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){let t=j/rows,u=i/cols*Math.PI*2,p=q(t,u),dt=sub(q(t+.001,u),q(Math.max(0,t-.001),u)),du=sub(q(t,u+.001),q(t,u-.001)),n=unit(cross(dt,du));v.push(...p,...n);}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  // Continuous sculpted facial surface: softly tapered jaw, cheeks and forehead.
  function softFace(){const rows=36,cols=64,v=[],idx=[];const q=(t,u)=>{let y=-Math.cos(t),s=Math.sin(t),front=Math.sin(u),jaw=1-.23*Math.pow(Math.max(0,y),1.35),x=s*Math.cos(u)*jaw,z=s*front;if(front>0){z+=.065*Math.exp(-Math.pow((Math.abs(x)-.57)/.24,2)-Math.pow((y-.28)/.28,2))*front;z-=.07*Math.exp(-Math.pow((Math.abs(x)-.46)/.26,2)-Math.pow((y+.14)/.25,2))*front;}return [x,y,z];};for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){let t=Math.PI*j/rows,u=i/cols*Math.PI*2,pt=q(t,u),tt=clamp(t,.001,Math.PI-.001),dt=sub(q(tt+.0005,u),q(tt-.0005,u)),du=sub(q(tt,u+.0005),q(tt,u-.0005)),n=unit(cross(dt,du));v.push(...pt,...n);}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  function costumeSurface(profile,folds=0,scallop=0,start=0,end=1){const rows=start>0?4:32,cols=64,v=[],idx=[];const q=(t,u)=>{t=clamp(t,0,1);const rr=profile(t),wave=1+folds*Math.pow(t,1.6)*Math.cos(u*10);return [rr*wave*Math.cos(u),2*t-1+scallop*Math.pow(t,5)*Math.cos(u*8),rr*wave*Math.sin(u)];};for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){let t=start+(end-start)*j/rows,u=i/cols*2*Math.PI,pt=q(t,u),dt=sub(q(t+.001,u),q(t-.001,u)),du=sub(q(t,u+.001),q(t,u-.001)),n=unit(cross(dt,du));v.push(...pt,...n);}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  const bodiceProfile=t=>.72+.22*Math.exp(-((t-.22)**2)/.055)-.15*Math.exp(-((t-.85)**2)/.075);
  const silkProfile=t=>.34+.66*Math.pow(t,.77);
  const petalProfile=t=>.33+.67*Math.sin(t*Math.PI*.50);
  meshes={bodice:costumeSurface(bodiceProfile),silk:costumeSurface(silkProfile,.095,.025),petals:costumeSurface(petalProfile,.115,.14),silkHem:costumeSurface(silkProfile,.095,.025,.955,1),petalHem:costumeSurface(petalProfile,.115,.14,.945,1),face:softFace(),gown:gown(),sphere:surface(1),box:surface(.48),gem:surface(1.8),horn:horn()};gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);ready=true;return true;
 }catch(e){error=String(e.message||e);console.warn('3D:',error);return false;}}
 let boundMesh,queue=null;
 function shape(type,p,s,col,axes=I,gloss=.48,bend=0){if(s.some(v=>!Number.isFinite(v)||v<=0)||p.some(v=>!Number.isFinite(v)))return;if(queue){queue.push({type,p,s,col,axes,gloss,bend});return;}let mesh=meshes[type];if(boundMesh!==mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.a);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(loc.p);gl.enableVertexAttribArray(loc.n);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.b);boundMesh=mesh;}gl.uniformMatrix3fv(loc.axes,false,new Float32Array(axes.flat()));gl.uniform3fv(loc.center,p);gl.uniform3fv(loc.scale,s);gl.uniform3fv(loc.color,hex(col));gl.uniform1f(loc.gloss,gloss);gl.uniform1f(loc.bend,bend);gl.uniform1f(loc.faceTint,type==='face'?1:0);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);}
 const ball=(p,s,c,a,g)=>shape('sphere',p,s,c,a,g),box=(p,s,c,a,g)=>shape('box',p,s,c,a,g);
 function align(a,b){let y=unit(sub(b,a));let x=unit(cross(y,Math.abs(y[2])>.92?V(1,0,0):V(0,0,1)));let z=unit(cross(x,y));return [x,y,z];}
 function tube(a,b,r,col,depth=r,style='sphere'){let d=len(sub(b,a));if(d<.001){ball(a,[r,r,depth],col);return;}shape(style,mid(a,b),[r,d/2+r*.55,depth],col,align(a,b));}
 function rotation(roll=0,yaw=0){let c=Math.cos(roll),s=Math.sin(roll),y=Math.cos(yaw),q=Math.sin(yaw);return [V(c*y,s*y,-q),V(-s,c,0),V(c*q,s*q,y)];}
 function local(center,r,axes,p){return add(center,axes.reduce((a,v,i)=>add(a,mul(v,p[i]*r)),V(0,0,0)));}
 function head(kind,center,r,f,voice){
  const a=rotation(f.roll||0,clamp(f.yaw||0,-.55,.55)),p=(x,y,z)=>local(center,r,a,[x,y,z]);
  const B=(x,y,z,sx,sy,sz,c,g)=>ball(p(x,y,z),[sx*r,sy*r,sz*r],c,a,g),Q=(x,y,z,sx,sy,sz,c,g)=>box(p(x,y,z),[sx*r,sy*r,sz*r],c,a,g);
  const m=clamp(voice||0,0,1),sm=clamp(f.smile||0,0,1);
  const mech=kind==='robot';
  const horned=kind==='unicorn'||kind==='dragon';
  if(mech){
   Q(0,0,0,.98,.82,.66,'#e8edff',.9);Q(0,.015,.38,.84,.68,.42,'#2579e9',.85);Q(0,.045,.57,.75,.56,.28,'#112e65',.92);
   for(let s of [-1,1]){B(s*.99,.02,.0,.22,.37,.34,'#1456cd',.9);B(s*1.10,.02,.09,.16,.25,.25,'#ffc248',.92);B(s*1.19,.02,.13,.085,.15,.15,'#75f2ff',.9);tube(p(s*.54,-.70,0),p(s*.76,-1.08,0),r*.055,'#ffc248');B(s*.76,-1.10,0,.15,.15,.15,'#53dfff',.95);}
   B(0,-.78,.40,.15,.12,.11,'#ffca42',.9);
  }else if(kind==='unicorn'){
   const rainbow=['#ff6fb8','#ffb45c','#ffe26b','#77e8c6','#51c9f4','#ac79eb'];
   for(let i=0;i<6;i++){let ang=-2.2+i*.34;B(-.76+Math.cos(ang)*.20,-.47+i*.235,-.17,.36,.43,.49,rainbow[i],.6);}B(.0,-.70,-.03,.68,.31,.57,'#eb75c6',.65);
   B(0,.02,0,.79,.77,.63,'#fff1fa',.65);B(0,.30,.40,.67,.49,.44,'#ffedf9',.55);
   for(let s of [-1,1]){B(s*.57,-.74,-.04,.22,.44,.20,'#fff3fb');B(s*.57,-.76,.10,.13,.29,.095,'#ef9bc6');}
   shape('horn',p(0,-.98,.31),[r*.20,r*.46,r*.20],'#f8c64d',a,.9);
   for(let i=0;i<3;i++)B(-.36+i*.27,-.59-i*.05,.40,.30,.18,.27,rainbow[i+3],.7);
  }else if(kind==='dino' || kind==='dragon'){
   const body=kind==='dragon'?'#a56be7':'#74c936',belly=kind==='dragon'?'#ffe2a6':'#dff7a8',accent=kind==='dragon'?'#b982ef':'#ffd36e',dark=kind==='dragon'?'#a34f58':'#2a7b61';
   B(0,.03,0,.82,.79,.62,body,.62);B(0,.30,.34,.69,.48,.42,belly,.48);
   for(let s of [-1,1]){B(s*.58,-.73,-.03,.23,.43,.21,body,.58);B(s*.58,-.76,.10,.14,.27,.10,accent,.72);}
   if(kind==='dragon'){for(let s of [-1,1]){B(s*.93,-.25,.0,.28,.17,.05,'#b78fe8',.55);B(s*1.09,-.12,.0,.20,.13,.04,'#d9c1ff',.5);} for(let i=0;i<3;i++)B(-.20+i*.20,-.92+i*.03,.37,.12,.18,.09,'#ffd46d',.76);}
   else {for(let i=0;i<5;i++)B(-.47+i*.23,-.90+Math.abs(2-i)*.02,.30,.10,.16,.09,'#ffe184',.72);}
   B(0,.25,.67,.41,.22,.18,belly,.44);for(let s of [-1,1])B(s*.47,.24,.49,.12,.07,.07,'#f4b9d0',.4);
  }else if(kind==='alien'){
   B(0,.02,0,.84,.82,.63,'#9be6aa',.6);B(0,.28,.30,.72,.50,.39,'#d9f9be',.5);
   for(let s of [-1,1]){tube(p(s*.32,-.82,.12),p(s*.55,-1.14,.18),r*.035,'#52816f');B(s*.60,-1.18,.20,.12,.13,.12,'#d7ff86',.85);}
   B(0,-.05,.48,.24,.18,.16,'#efffff',.4);
  }else if(kind==='lion'){
   B(0,.02,0,.79,.76,.59,'#efb65b',.6);B(0,.26,.30,.66,.44,.38,'#ffe09b',.45);
   for(let i=0;i<12;i++){let ang=i*Math.PI*2/12;B(Math.cos(ang)*.70+0.02,Math.sin(ang)*.64,.00,.22,.25,.14,'#c97443',.56);}
   for(let s of [-1,1])B(s*.63,-.62,-.01,.19,.24,.16,'#efb65b',.58);
   B(0,.17,.59,.14,.10,.10,'#8b5a55',.45);
  }else if(kind==='penguin'){
   B(0,.05,0,.70,.88,.54,'#2f4769',.68);B(0,.18,.27,.52,.61,.30,'#fff8e7',.4);
   B(0,.24,.65,.18,.10,.09,'#f6ae45',.6);
   for(let s of [-1,1])B(s*.72,-.03,.02,.15,.36,.06,'#314967',.65);
   }else if(['fox','cat','bunny','bear','panda'].includes(kind)){
   const d=styles[kind],rabbit=kind==='bunny',round=['bear','panda'].includes(kind);
   for(let sign of [-1,1]){if(rabbit){B(sign*.42,-1.00,-.03,.23,.64,.20,d.skin,.48);B(sign*.42,-1.03,.13,.13,.47,.075,d.gold,.45);}else if(round){B(sign*.66,-.59,-.05,.30,.30,.22,kind==='panda'?d.accent:d.skin);B(sign*.66,-.59,.13,.18,.17,.075,kind==='panda'?'#738094':'#e6aa88');}else{shape('horn',p(sign*.59,-.78,-.03),[r*.31,r*.48,r*.23],d.skin,rotation(sign*.24),.55);shape('horn',p(sign*.59,-.80,.14),[r*.17,r*.29,r*.10],kind==='fox'?'#ffbf9e':'#efacd4',rotation(sign*.24),.45);}}
   B(0,.04,0,.81,.76,.63,d.skin,.55);B(0,.32,.40,.57,.38,.32,d.light,.48);
   if(kind==='panda')for(let sign of [-1,1])B(sign*.34,-.08,.49,.32,.40,.20,d.accent,.42);
   B(0,.23,.77,.13,.09,.085,d.dark,.65);if(kind==='fox'||kind==='cat')for(let sign of [-1,1])for(let i=0;i<3;i++)tube(p(sign*.39,.30+i*.07,.66),p(sign*.85,.23+i*.13,.60),r*.013,d.dark);
   if(rabbit){Q(-.058,.40,.72,.05,.09,.037,'#fffdf7');Q(.058,.40,.72,.05,.09,.037,'#fffdf7');}
  }else if(kind==='octopus'){
   B(0,.03,0,.91,.88,.64,'#e158b2',.77);B(0,.29,.30,.73,.46,.36,'#f783cb',.55);for(let i=0;i<5;i++)B(-.56+i*.27,-.55-Math.sin(i)*.09,.48,.065,.09,.027,'#ffb7e5',.6);
   Q(0,-.83,-.02,.63,.22,.49,'#eaf4ff',.75);Q(0,-.69,.15,.64,.08,.45,'#345ca0',.8);B(0,-.83,.47,.16,.14,.06,'#ffd16b',.9);
  }else if(elegant(kind)){
   const mer=kind==='mermaid',pr=kind==='princess',hair=mer?'#db611c':pr?'#98502d':'#78412e',hi=mer?'#f6a04f':pr?'#d99a55':'#b47549',low=mer?'#bb4716':hair;
   // A compact sculpted face, softly rounded cheeks, chin, ears and a long layered hairstyle.
   B(0,-.10,-.19,.83,.89,.58,hair,.60);
   for(let sign of [-1,1]){for(let j=0;j<5;j++){let x=sign*(.64+.085*j+.06*Math.sin(j*1.7)),y=-.28+j*.30;let col=mer&&j>2?low:hair;B(x,y,-.17,.28,.37,.30,col,.62);B(x-sign*.08,y-.055,.045,.12,.29,.13,mer&&j>2?'#ed812c':hi,.73);}B(sign*.69,.13,.13,.115,.17,.11,styles[kind].skin,.40);B(sign*.72,.14,.20,.053,.10,.05,'#e9a88c',.38);}
   shape('face',p(0,.015,.12),[r*.70,r*.79,r*.56],styles[kind].skin,a,.18);
   // Small integrated nose, without protruding nostril dots or cheek spheres.
   B(0,.115,.655,.043,.10,.051,styles[kind].skin,.19);B(0,.19,.678,.058,.047,.050,styles[kind].skin,.22);
   for(let sign of [-1,1])B(sign*.039,.211,.703,.012,.009,.009,'#d99b86',.15);
   // Side-parted sculpted locks: each lock consists of overlapping curved volumes and a fine highlight.
   for(let j=0;j<6;j++){let x=-.53+j*.19,y=-.60-.12*Math.sin(j*.64);let ax=rotation(-.42+j*.12);ball(p(x,y,.36),[r*.26,r*.18,r*.25],hair,ax,.65);ball(p(x-.025,y-.05,.56),[r*.15,r*.055,r*.040],hi,ax,.66);}
   for(let sign of [-1,1]){B(sign*.70,.34,.22,.039,.045,.040,'#ffe0a1',.90);B(sign*.70,.43,.24,.047,.064,.043,mer?'#fff1e4':pr?'#e56ac5':'#f5a3dd',.87);}
   const flower=(x,y,z,sz,col)=>{for(let i=0;i<5;i++){let ang=i*2*Math.PI/5;B(x+Math.cos(ang)*sz*.70,y+Math.sin(ang)*sz*.70,z,sz*.53,sz*.60,sz*.28,col,.67);}B(x,y,z+sz*.24,sz*.38,sz*.38,sz*.26,'#ffe17e',.87);};
   if(kind==='fairy'){for(let j=0;j<7;j++){let x=(j-3)*.19,y=-.70-.15*Math.cos((j-3)*.4);B(x,y+.04,.46,.13,.065,.055,'#79ac60',.53);flower(x,y,.53,j===3?.155:.115,['#f6a8d9','#caa0f6','#ffe1a1'][j%3]);}}
   if(pr){for(let j=-3;j<=3;j++){let x=j*.15,y=-.76-.045*(3-Math.abs(j));B(x,y,.43,.105,.045,.055,'#ffd26b',.90);B(x,y-.055,.46,.045,.12+.035*(3-Math.abs(j)),.045,'#ffd26b',.90);B(x,y-.13-.025*(3-Math.abs(j)),.51,.039,.055,.030,'#f48cd9',.95);}shape('gem',p(0,-1.01,.53),[r*.12,r*.16,r*.065],'#f75fc4',a,.95);}
   if(mer){for(let j=0;j<8;j++){let u=j/7;B(-.58+.99*u,-.62-.19*Math.sin(u*Math.PI),.52,.048,.046,.042,'#fff3e3',.88);}for(let j=0;j<5;j++){let x=-.52+(j-2)*.045;ball(p(x,-.69,.59),[r*.045,r*.13,r*.034],'#ffd3a3',rotation((j-2)*.22),.75);}flower(-.66,-.46,.53,.10,'#ff9fc2');}
  }else if(['pirate','wizard'].includes(kind)){
   const d=styles[kind],hair=kind==='fairy'?'#bc4dca':kind==='pirate'?'#86482e':'#d9ddf2';
   B(0,-.05,-.12,.88,.89,.61,hair,.56);for(let sign of [-1,1]){B(sign*.70,.17,-.09,.30,.65,.34,hair,.55);B(sign*.76,.03,.07,.15,.22,.13,d.skin);}
   B(0,.04,.10,.73,.77,.56,d.skin,.48);B(0,.19,.64,.11,.13,.105,'#e5a385',.55);for(let sign of [-1,1])B(sign*.48,.28,.54,.15,.09,.06,'#f19c9e',.45);
   for(let i=0;i<5;i++)B(-.49+i*.24,-.63+Math.sin(i)*.08,.34,.25,.23,.27,hair,.65);
   if(kind==='wizard'){Q(0,-.69,0,.99,.09,.57,d.dark,.72);shape('horn',p(0,-1.06,-.03),[r*.60,r*.59,r*.48],d.accent,a,.65);B(0,-.84,.47,.13,.13,.065,d.gold,.9);for(let sign of [-1,1])B(sign*.40,.46,.34,.28,.43,.22,'#f3f0ff',.44);}
   if(kind==='pirate'){Q(0,-.73,0,.99,.25,.56,d.dark,.75);Q(0,-.88,0,.70,.25,.45,d.accent,.75);B(0,-.86,.52,.18,.15,.07,d.gold,.9);for(let sign of [-1,1])B(sign*.82,.24,.18,.08,.09,.05,d.gold,.9);}
   if(kind==='fairy'){for(let i=0;i<5;i++)B(-.43+i*.215,-.80-Math.sin(i*Math.PI/4)*.20,.38,.105,.17,.09,d.gold,.9);B(0,-.98,.48,.15,.15,.10,'#e960b9',.92);}
  }
  // Small modeled details, not flat decals. Keep the existing robot unchanged.
  const J=(x,y,z,sx,sy,sz,col)=>shape('gem',p(x,y,z),[sx*r,sy*r,sz*r],col,a,.94);
  const detail=styles[kind];
  if(elegant(kind)){
   // Details are supplied by the new sculpted head.
  }else if(kind==='fairy'){
   // Sculpted flowing hair locks, gold tiara, earrings, tiny flower petals.
   for(let sign of [-1,1]){for(let j=0;j<5;j++){let x=sign*(.66+.07*Math.sin(j)),y=-.29+j*.19;B(x,y,-.01,.20,.25,.20,j%2?'#a637ae':'#dc69d8',.78);B(x-sign*.045,y-.035,.145,.065,.17,.045,'#ed9ae9',.85);}B(sign*.78,.26,.29,.053,.08,.055,'#ffd367',.9);J(sign*.78,.38,.30,.065,.095,.049,'#ed75db');}
   for(let j=-2;j<=2;j++){let x=j*.19,y=-.76-Math.cos(j*.6)*.13;B(x,y,.48,.11,.055,.045,'#ffd36b',.95);J(x,y-.055,.53,.047,.07,.045,j===0?'#fc69c9':'#8ee9ff');}
   for(let j=0;j<5;j++){let ang=j*2*Math.PI/5;B(-.64+Math.cos(ang)*.09,-.51+Math.sin(ang)*.09,.39,.082,.075,.05,'#ffb3e8',.75);}J(-.64,-.51,.46,.06,.06,.05,'#ffdc72');
   for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*(.37+j*.055),.265+(j%2)*.045,.63,.015,.014,.012,'#d8897c',.5);
  }else if(kind==='unicorn'){
   for(let j=0;j<4;j++)B(.03,-1.22+j*.15,.47-j*.012,.095+j*.023,.025,.035,'#fff0a0',.85);
   for(let j=0;j<4;j++)B(-.68,-.42+j*.22,.31,.085,.16,.055,['#f7a3ed','#ffdd94','#85eafa','#d6b0ff'][j],.82);
  }else if(kind==='dino'||kind==='dragon'){
   for(let sign of [-1,1])for(let j=0;j<3;j++){B(sign*(.49+j*.075),-.40+j*.22,.45-j*.02,.055,.072,.03,kind==='dragon'?'#dbadf8':'#4b9e34',.72);}
   if(kind==='dragon')for(let sign of [-1,1])J(sign*.61,-.70,.13,.12,.29,.12,'#ffd56a');
  }else if(kind==='lion'){
   for(let j=0;j<12;j++){let v=j*Math.PI/6;B(Math.cos(v)*.77,Math.sin(v)*.71,-.04,.15,.22,.13,j%2?'#eaa043':'#b45c2a',.72);}for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*(.33+j*.07),.31+(j%2)*.06,.81,.018,.017,.01,'#a25f3a',.45);
  }else if(kind==='penguin'){
   B(0,-.75,-.06,.62,.23,.48,'#2b70bb',.78);B(0,-.66,.21,.64,.075,.40,'#e8f5ff',.75);B(0,-.98,-.02,.17,.17,.17,'#ffb84c',.72);J(0,-.73,.52,.10,.095,.05,'#ffcb62');
  }else if(kind==='alien'){
   for(let sign of [-1,1]){B(sign*.78,-.06,0,.28,.17,.13,'#78be38',.6);B(sign*.79,-.05,.10,.18,.10,.06,'#c0f28a',.55);}for(let j=-1;j<=1;j++)B(j*.17,-.52,.49,.065,.05,.03,'#6bb43d',.7);
  }else if(kind==='octopus'){
   for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*(.61+j*.025),-.21+j*.19,.49,.055,.045,.025,'#ffa6db',.75);J(0,-.83,.53,.105,.13,.045,'#ffdc81');
  }else if(kind==='wizard'||kind==='pirate'){
   for(let j=-2;j<=2;j++)B(j*.18,-.70,.47,.055,.025,.03,detail.gold,.9);J(0,-.86,.57,.105,.11,.045,kind==='wizard'?'#9eeaff':'#ec73bc');
  }else if(kind!=='robot'){
   for(let sign of [-1,1]){B(sign*.48,.25,.59,.075,.04,.02,'#ee9bb0',.5);if(kind==='cat'||kind==='fox')for(let j=0;j<3;j++)B(sign*(.33+j*.065),.30+(j%2)*.055,.72,.016,.016,.012,detail.dark,.45);}
   if(kind==='bunny'){for(let j=0;j<3;j++)B(-.12+j*.12,-.62,.50,.085,.10,.08,'#f3aacc',.75);J(0,-.61,.59,.065,.065,.04,'#ffdf86');}
  }
  // Delicate human-style face: shallow almond-like eyes, fine lash lines,
  // softly sculpted lips. All expression controls continue to follow tracking.
  if(elegant(kind)){
   const mer=kind==='mermaid',pr=kind==='princess',iris=mer?'#2799b6':pr?'#8660b6':'#9465bc',rim=mer?'#246078':'#5c417e',skin=styles[kind].skin;
   const arc=(pts,rr,col)=>{for(let i=1;i<pts.length;i++)tube(p(...pts[i-1]),p(...pts[i]),r*rr,col);};
   for(let s of [-1,1]){const opening=clamp(s<0?(f.left??1):(f.right??1),0,1),x=s*.278,y=-.115,z=.595,rx=.222,ry=.184,op=Math.max(.02,opening),g=clamp(f.gaze||0,-1,1)*.039;
    if(opening>.09){
     B(x,y,z,rx,ry*op,.080,'#dcae9f',.19);B(x,y,z+.018,rx*.98,ry*.95*op,.075,'#fffaf5',.22);
     B(x+g,y+.007,z+.085,.138,.163*op,.033,rim,.52);B(x+g,y+.008,z+.104,.122,.145*op,.028,iris,.61);
     B(x+g,y+.009,z+.130,.075,.105*op,.019,'#241c38',.56);
     B(x+g-.035,y-.041*op,z+.149,.029,.034*op,.009,'#fffdf9',.4);B(x+g+.035,y+.044*op,z+.143,.013,.016*op,.008,'#f0e6ff',.4);
     const lash=[];for(let j=0;j<=8;j++){let u=j/8*Math.PI;lash.push([x+rx*Math.cos(u),y-ry*op*Math.sin(u),z+.045+.046*Math.sin(u)]);}arc(lash,.012,'#513345');
     for(let j=0;j<3;j++){let xx=x+s*(.152+j*.025),yy=y-ry*op*(.72-j*.23);arc([[xx,yy,z+.083],[xx+s*.026,yy-.031*op,z+.070],[xx+s*.037,yy-.050*op,z+.062]],.0075,'#513345');}
    }else{const lid=[];for(let j=0;j<=8;j++){let u=j/8;lid.push([x-rx+2*rx*u,y+.019*Math.sin(Math.PI*u),z+.042+.025*Math.sin(Math.PI*u)]);}arc(lid,.012,'#6e434b');}
    const brow=[];for(let j=0;j<=8;j++){let u=j/8,bx=x+s*(-.139+u*.286),by=y-.23-.065*Math.sin(Math.PI*u)-(f.brow||0)*.075;brow.push([bx,by,.12+.56*Math.sqrt(Math.max(.05,1-(bx/.70)**2-((by-.015)/.79)**2))+.014]);}arc(brow,.014,mer?'#a54e29':'#89523d');
   }
   const tongue=clamp(f.tongue||0,0,1),op=Math.max(m,tongue*.45),mw=(.150+.044*sm)*(1-(f.round||0)*.28),mh=.015+.103*op+.020*sm,my=.365,mz=.627,curve=sm*.34;
   const lip=(y,z,w,h,depth,col,bend)=>shape('sphere',p(0,y,z),[r*w,r*h,r*depth],col,a,.24,bend);
   // A narrow rose lip outline, shallow mouth cavity, visible teeth only when appropriate.
   lip(my,mz,mw+.012,mh+.018,.027,'#cb7880',curve);lip(my,mz+.019,mw,mh,.020,'#7a3c4c',curve);
   if(op>.19||sm>.53)lip(my-.005,mz+.036,mw*.76,Math.min(.021,mh*.37),.009,'#fff6e7',curve*.82);
   if(op>.19)lip(my+mh*.53,mz+.034,mw*.52,mh*.24,.008,'#df8a96',0);
   if(tongue>.45){const drop=.06+.105*tongue;B(0,my+.05+drop*.46,mz+.065,mw*.52,drop,.039,'#e88c9e',.25);}
   return;
  }
  // Eyes
  const eyeColor=kind==='mermaid'?'#17a7c1':kind==='fairy'?'#8e50c9':kind==='princess'?'#885ac2':kind==='robot'?'#3acbff':kind==='alien'?'#7d55ff':kind==='lion'?'#8d4add':kind==='penguin'?'#5ab6ff':kind==='dragon'?'#8d4add':kind==='dino'?'#4bb980':'#8d4add';
  const browColor=elegant(kind)?'#87523d':kind==='robot'?'#64e8ff':kind==='alien'?'#65c38a':kind==='lion'?'#a36a3c':kind==='penguin'?'#5d7fa7':kind==='dragon'?'#a36ab8':kind==='dino'?'#5a9462':'#a36ab8';
  const outline=elegant(kind)?'#69404c':kind==='robot'?'#06224e':kind==='penguin'?'#233b57':kind==='lion'?'#704538':kind==='dino'?'#2f6b5e':kind==='dragon'?'#7c4253':kind==='alien'?'#4e786d':'#734d81';
  for(let s of [-1,1]){let open=clamp(s<0?(f.left??1):(f.right??1),.035,1),x=s*(mech?.34:.34),y=mech?-.06:-.10,z=mech?.825:elegant(kind)?.55:.585,rx=elegant(kind)?.202:.235,ry=elegant(kind)?.235:.29;let g=clamp(f.gaze||0,-1,1)*.065;
   B(x,y,z,rx+.027,ry*open+.02,.10,outline,.55);B(x,y,z+.055,rx,ry*open,.09,'#fffdf9',.55);
   if(open>.12){B(x+g,y+.025,z+.13,.143,.202*open,.055,eyeColor,.92);B(x+g,y+.022,z+.174,.088,.142*open,.034,'#1c153f',.8);B(x+g-.04,y-.052*open,z+.205,.044,.057*open,.016,'#ffffff',.6);B(x+g+.052,y+.075*open,z+.199,.018,.025*open,.012,'#ffffff',.6);}
   if(elegant(kind)){const by=y-.27-(f.brow||0)*.08;ball(p(x,by,z+.025),[r*.145,r*.024,r*.033],browColor,rotation(s*.13),.46);for(let j=0;j<3;j++){let u=x+s*(.13+j*.026),v=y-.145+j*.029;tube(p(u,v,z+.09),p(u+s*.050,v-.043,z+.08),r*.012,'#543448');}}else B(x,y-.35-(f.brow||0)*.09,z-.055,.17,.033,.04,browColor,.55);
  }
  if(kind==='unicorn'){B(0,.29,.68,.43,.24,.20,'#fff4fb',.5);for(let s of [-1,1]){B(s*.18,.25,.852,.046,.025,.021,'#b77d9a');B(s*.52,.26,.49,.13,.077,.07,'#f6b5d6');}}
  if(kind==='lion'){B(0,.32,.66,.48,.26,.19,'#ffe29e',.45);}
  if(kind==='penguin'){for(let s of [-1,1])B(s*.19,.21,.77,.045,.028,.022,'#253d59',.45);}
  if(kind==='dino'||kind==='dragon'){for(let s of [-1,1])B(s*.19,.25,.80,.045,.028,.022,'#815861',.45);}
  if(kind==='alien'){B(0,.30,.68,.30,.18,.16,'#cfeee0',.45);}
  const my=elegant(kind)?.41:mech?.32:(kind==='penguin'?.40:.48),mz=elegant(kind)?.67:mech?.805:(kind==='penguin'?.80:['lion','unicorn','alien','dino','dragon','fox','cat','bunny','bear','panda'].includes(kind)?.90:.77),mw=((elegant(kind)?.155:.20)+.07*sm)*(1-(f.round||0)*.24),mh=.028+.15*m;
  const tongue=clamp(f.tongue||0,0,1),open=Math.max(m,tongue*.45),ww=mw+sm*.09,hh=Math.max(.028+.15*open,.028+sm*.035),curve=sm*.68;
  const mouthMesh=(x,y,z,sx,sy,sz,col,g,bend=curve)=>shape('sphere',p(x,y,z),[sx*r,sy*r,sz*r],col,a,g,bend);
  mouthMesh(0,my+.045*open,mz,ww,hh,.072,mech?'#06112e':outline,.3);
  if(open>.16||sm>.50){mouthMesh(0,my-.015,mz+.060,ww*.76,Math.min(.030,hh*.36),.018,'#fff9e8',.35,curve*.76);if(open>.16)mouthMesh(0,my+.045*open+hh*.50,mz+.058,ww*.58,hh*.32,.019,kind==='penguin'?'#f7aa4d':'#f878aa',.45,0);}
  if(tongue>.45){let drop=.075+.15*tongue;B(0,my+.08+drop*.46,mz+.125,ww*.51,drop,.064,'#ef689c',.55);B(0,my+.10+drop*.70,mz+.177,.012,drop*.46,.007,'#c44978',.35);}

 }
 function hand(kind,p,r,axis=I){
  const fingerBall=(q,s,c,g=.82)=>ball(q,[r*s,r*(s*1.25),r*(s*.72)],c,axis,g);
  const fingerBox=(q,sx,sy,sz,c,g=.85)=>box(q,[r*sx,r*sy,r*sz],c,axis,g);
  if(kind==='unicorn'){
    box(p,[r*.92,r*.92,r*.76],'#b461db',axis,.85);
    box(add(p,mul(axis[1],-r*.50)),[r*.90,r*.20,r*.76],'#ffd16c',axis,.9);
    for(let i=-1;i<=1;i++) fingerBox(add(add(p,mul(axis[0],i*r*.24)),mul(axis[1],r*.58)),.12,.18,.16,'#ffd16c',.88);
  }
  else if(kind==='robot'){
    box(p,[r*.92,r*.88,r*.68],'#2777e7',axis,.86);
    for(let i=-1.5;i<=1.5;i+=1){let q=add(add(p,mul(axis[0],i*r*.32)),mul(axis[1],r*.76)); fingerBox(q,.16,.34,.20,'#48a5f5',.82);} 
    fingerBox(add(add(p,mul(axis[0],-r*.62)),mul(axis[2],r*.42)),.17,.28,.18,'#ffc951',.90);
    ball(add(p,mul(axis[2],r*.66)),[r*.34,r*.30,r*.16],'#9af6ff',axis,.92);
  }
  else if(kind==='dino'||kind==='dragon'){
    box(p,[r*.90,r*.84,r*.68],kind==='dragon'?'#ef9f6f':'#6ed18b',axis,.79);
    for(let i=-1;i<=1;i++){let q=add(add(p,mul(axis[0],i*r*.24)),mul(axis[1],r*.66)); fingerBall(q,.16,kind==='dragon'?'#ffd36f':'#f7ea8e',.80);} 
    fingerBall(add(add(p,mul(axis[0],r*.44)),mul(axis[1],r*.54)),.12,kind==='dragon'?'#ffd36f':'#f7ea8e',.80);
  }
  else if(kind==='alien'){
    ball(p,[r*.80,r*.84,r*.68],'#99e2a4',axis,.78);
    for(let i=-1;i<=1;i++){let q=add(add(p,mul(axis[0],i*r*.25)),mul(axis[1],r*.66)); fingerBall(q,.14,'#d7ff86',.84);} 
    fingerBall(add(add(p,mul(axis[0],r*.42)),mul(axis[1],r*.55)),.12,'#d7ff86',.84);
  }
  else if(kind==='lion'){
    ball(p,[r*.86,r*.86,r*.70],'#efb65b',axis,.76);
    for(let i=-1;i<=1;i++){let q=add(add(p,mul(axis[0],i*r*.25)),mul(axis[1],r*.66)); fingerBall(q,.15,'#8c5a44',.82);} 
    fingerBall(add(add(p,mul(axis[0],r*.42)),mul(axis[1],r*.55)),.11,'#8c5a44',.82);
  }
  else if(kind==='penguin'){
    box(p,[r*.78,r*.80,r*.44],'#314967',axis,.75);
    box(add(p,mul(axis[1],r*.46)),[r*.82,r*.20,r*.23],'#ffb34c',axis,.86);
    for(let i=-1;i<=1;i++) fingerBox(add(add(p,mul(axis[0],i*r*.18)),mul(axis[1],r*.58)),.10,.14,.12,'#ffb34c',.84);
  }
  else {
    const d=styles[kind],skin=kind==='panda'?d.accent:d.skin;ball(p,[r*.82,r*.73,r*.62],skin,axis,.65);
    for(let i=-1.5;i<=1.5;i++) fingerBall(add(add(p,mul(axis[0],i*r*.34)),mul(axis[1],r*.82)),.18,skin,.65);fingerBall(add(add(p,mul(axis[0],r*.70)),mul(axis[1],r*.18)),.20,skin,.65);if(['cat','fox','bear','bunny','panda'].includes(kind))ball(add(p,mul(axis[2],r*.58)),[r*.37,r*.29,r*.12],'#eaa1b6',axis,.45);
  }
 }
 // Convert live finger landmarks to a depth-aware hand. Near the face, map the
 // observed nose contact to the character's own muzzle/screen instead of its head centre.
 function trackedHand(kind,h,center,r,f,nose,depth){
  if(!h?.tracked||h.points?.length!==21)return null;
  let pts=h.points;if(pts.some(q=>!Number.isFinite(q.x)||!Number.isFinite(q.y)))return null;
  const wrist=pts[0],span=Math.max(1,...pts.map(q=>Math.hypot(q.x-wrist.x,q.y-wrist.y))),factor=Math.min(1,r*.62/span);if(factor<1)pts=pts.map(q=>({...q,x:wrist.x+(q.x-wrist.x)*factor,y:wrist.y+(q.y-wrist.y)*factor,z:(wrist.z||0)+((q.z||0)-(wrist.z||0))*factor}));
  const n=elegant(kind)?[0,.19,.728]:kind==='robot'?[0,.18,.91]:kind==='penguin'?[0,.24,.76]:['lion','fox','cat','bunny','bear','panda'].includes(kind)?[0,.23,.86]:[0,.25,.91];
  const target=local(center,r,rotation(f.roll||0,clamp(f.yaw||0,-.55,.55)),n);
  const contact=HandFusion.contact(h.points,nose),near=nose&&Math.hypot(pts[9].x-nose.x,pts[9].y-nose.y)<Math.max(r*.9,nose.size*.55);
  const front=near||contact?Math.max(depth,target[2]+r*.09):depth;
  const dx=contact?clamp(target[0]-pts[contact.i].x,-r*.5,r*.5):0,dy=contact?clamp(target[1]-pts[contact.i].y,-r*.5,r*.5):0;
  const ref=pts[0].z||0;
  return pts.map(q=>V(q.x+dx,q.y+dy,front+clamp((q.z||0)-ref,-r*.10,r*.18)));
 }
 function drawTrackedHand(kind,pts,r){
  const d=styles[kind],robot=kind==='robot',paw=['lion','fox','cat','bunny','bear','panda'].includes(kind),col=robot?d.accent:kind==='panda'?d.accent:d.skin;
  const wrist=pts[0],palm=mid(pts[0],pts[9]),axis=align(wrist,pts[9]);
  const palmWidth=clamp(len(sub(pts[5],pts[17]))*.63,r*.28,r*.75),palmLength=clamp(len(sub(wrist,pts[9]))*.65,r*.30,r*.95),thick=Math.max(2,palmWidth*.52);
  if(kind==='unicorn'||kind==='penguin'){hand(kind,palm,Math.max(r*.70,palmWidth),axis);return;}
  shape(robot?'box':'sphere',palm,[palmWidth,palmLength,thick],col,axis,.72);
  const chains=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
  for(const chain of chains){let a=chain[0],radius=clamp(palmWidth*.20,1.6,r*.19);if(a===1)tube(wrist,pts[a],radius,col);for(let j=0;j<3;j++){let A=pts[chain[j]],B=pts[chain[j+1]],rr=radius*(1-j*.13);tube(A,B,rr,robot?'#48a5f5':col,rr*.86,robot?'box':'sphere');if(robot&&j<2)ball(B,[rr*.87,rr*.87,rr*.87],d.dark,I,.65);}let tip=pts[chain[3]];ball(tip,[radius*.75,radius*.75,radius*.75],robot?d.light:['dino','dragon'].includes(kind)?d.gold:col,I,.68);}
  if(robot||paw)ball(add(palm,V(0,0,thick*.88)),[palmWidth*.42,palmLength*.42,thick*.25],robot?d.gold:'#eaa1b6',axis,.72);
 }
 function microphone(p,r){const axis=rotation(.16),at=(x,y,z)=>local(p,r,axis,[x,y,z]);tube(at(0,.24,0),at(0,-.50,0),r*.075,'#28364b',r*.075,'box');box(at(0,-.35,0),[r*.083,r*.038,r*.085],'#70d8ed',axis,.9);ball(at(0,-.63,0),[r*.15,r*.19,r*.15],'#b7c7d7',axis,.8);for(let i=-2;i<=2;i++){const y=i*.055;ball(at(0,-.63+y,.11),[r*.11*Math.sqrt(1-(i*.25)**2),r*.009,r*.025],'#536479',axis,.55);} }
 const P=p=>V(p.x,p.y,clamp(p.z||0,-95,95));
 function avatar(kind,o){const f=o.renderFace||o.state||o.face||{},m=o.voice||0,robot=kind==='robot',d=styles[kind],{skin,accent,dark,light,gold}=d;
  const bust=!o.points;
  if(bust){const r=o.size*.40,w=r*1.52,roll=f.roll||0,axis=rotation(roll),at=(x,y)=>{let q=local(V(o.x,o.y,0),r,axis,[x,y,0]);return {x:q[0],y:q[1],z:q[2],visibility:1,presence:1,inFrame:true};};let points=Array.from({length:33},()=>({x:o.x,y:o.y,visibility:0}));points[0]=at(0,0);for(let i=0;i<2;i++){let sign=i?1:-1,h=(o.hands||[]).find(q=>q.side===sign);points[11+i]=at(sign*w/(2*r),.91);points[23+i]=at(sign*.40,2.05);let wrist=h?.points?.[0]||at(sign*1.25,1.50);points[15+i]={...wrist,visibility:1,presence:1,inFrame:true};let A=points[11+i],el=h?.elbow||PortraitRig.armPose(A,wrist,sign,r).elbow;points[13+i]={...el,z:0,visibility:1,presence:1,inFrame:true};}o={...o,points,hands3D:[-1,1].map(sign=>(o.hands||[]).find(h=>h.side===sign)),nose:{x:o.x,y:o.y,size:o.size}};}
  let p=o.points,S=mid(P(p[11]),P(p[12])),w=Math.max(15,len(sub(P(p[11]),P(p[12])))),valid=i=>DanceRig.visible(p[i]),held=i=>p[i]&&(valid(i)||p[i].held)&&Number.isFinite(p[i].x)&&Number.isFinite(p[i].y),
      LH=held(23)?P(p[23]):null,RH=held(24)?P(p[24]):null,
      H=LH&&RH?mid(LH,RH):add(S,V(0,w*1.1,0)),t=Math.max(w*.65,len(sub(H,S))),C=mid(S,H),a=align(S,H),r=bust?o.size*.40:w*.66;
  const hipShift=clamp((H[0]-S[0])*.45,-w*.20,w*.20),hipLift=clamp(((LH?.[1]??H[1])-(RH?.[1]??H[1]))*.28,-w*.14,w*.14),pelvis=add(H,V(hipShift,-w*.03,0));
  const B=(x,y,z,sx,sy,sz,col,g=.55)=>ball(local(C,w,a,[x,y*t/w,z]),[sx*w,sy*t,sz*w],col,a,g),Q=(x,y,z,sx,sy,sz,col,g=.65)=>box(local(C,w,a,[x,y*t/w,z]),[sx*w,sy*t,sz*w],col,a,g);
  const pos=(x,y,z)=>local(C,w,a,[x,y*t/w,z]);
  const human=elegant(kind)||['pirate','wizard'].includes(kind),paw=['lion','fox','cat','bear','bunny','panda'].includes(kind),reptile=['dino','dragon'].includes(kind),bird=kind==='penguin',oct=kind==='octopus';
  // Wings, tail and extra tentacles are genuine depth-aware meshes, attached to the torso.
  if(kind==='dragon'){for(let sign of [-1,1]){let u=pos(sign*.25,-.15,-.30),v=pos(sign*.99,-.37,-.40),e=pos(sign*.82,.16,-.40);let wing=kind==='fairy'?'#b9e7fa':'#bc7fe8';ball(mid(u,v),[w*.53,w*.23,w*.10],wing,rotation(-sign*.52),.72);ball(mid(u,e),[w*.42,w*.20,w*.08],kind==='fairy'?'#eeaaf0':'#f4a5c8',rotation(sign*.50),.65);tube(u,v,w*.032,gold);tube(u,e,w*.024,gold);}}
  if(!bust&&['lion','fox','cat','unicorn','dino','dragon','bunny'].includes(kind)){let u=pos(.30,.40,-.35),v=pos(.77,.48,-.37),e=pos(1.03,.13,-.35);if(kind==='bunny'){B(.48,.44,-.25,.22,.16,.20,light);}else{tube(u,v,w*(reptile?.16:.095),skin);tube(v,e,w*(reptile?.10:.065),skin);ball(e,[w*.15,w*.16,w*.12],kind==='unicorn'?'#e281d6':accent);}}
  if(oct&&!bust){for(let sign of [-1,1])for(let j=0;j<3;j++){let u=pos(sign*.27,.38,-.24),v=pos(sign*(.58+j*.18),.66,-.24),e=pos(sign*(.80+j*.23),.40+j*.12,-.22);tube(u,v,w*.11,skin);tube(v,e,w*.075,accent);for(let k=0;k<3;k++)ball(add(add(v,mul(sub(e,v),k/3)),V(0,0,w*.085)),[w*.045,w*.04,w*.027],light);}}
  if(kind==='fairy'){for(let sign of [-1,1]){for(let j=0;j<2;j++){let root=pos(sign*.22,-.16,-.32),tip=pos(sign*(j?.92:1.22),j?.42:-.66,-.44),axis=align(root,tip),center=mid(root,tip),sz=len(sub(tip,root));ball(center,[w*(j?.25:.34),sz*.68,w*.055],j?'#e9b2ef':'#be9be9',axis,.82);ball(center,[w*(j?.19:.27),sz*.56,w*.063],j?'#ffd9e8':'#ead7fa',axis,.76);tube(root,tip,w*.016,'#ffe5a3');for(let k=1;k<5;k++){let v=add(root,mul(sub(tip,root),k/5));ball(add(v,V(0,0,w*.065)),[w*.021,w*.021,w*.019],'#fff0c3',I,.85);}}}}
  // The mermaid has a single tail, driven by the midpoint of the tracked legs.
  if(kind==='mermaid'&&!bust){const pair=(i,fallback)=>held(i)&&held(i+1)?mid(P(p[i]),P(p[i+1])):fallback;let K=pair(25,add(H,V(0,w*.67,0))),F=pair(27,add(K,V(0,w*.68,0)));if(len(sub(K,H))<w*.18)K=add(H,V(0,w*.45,0));if(len(sub(F,K))<w*.18)F=add(K,V(0,w*.45,0));const root=pos(0,.27,0),stops=[root,mid(H,K),K,mid(K,F),F];for(let i=0;i<4;i++){let u=stops[i],v=stops[i+1],rr=w*(.35-i*.065),ax=align(u,v);ball(mid(u,v),[rr,len(sub(v,u))*.65+w*.08,rr*.78],['#31b8c7','#229fbd','#287db9','#5264cf'][i],ax,.86);for(let row=0;row<3;row++){let y=add(u,mul(sub(v,u),(row+.5)/3));for(let j=-2;j<=2;j++){let ang=j*.37+(row%2)*.12;let z=rr*.77*Math.cos(ang),xx=rr*.79*Math.sin(ang);ball(add(add(y,mul(ax[0],xx)),mul(ax[2],z)),[rr*.19,w*.042,rr*.065],['#6cdde1','#52c6d9','#89b8ef'][(j+row+5)%3],ax,.83);}}}let axis=align(K,F);for(let sign of [-1,1]){let tip=add(F,add(mul(axis[0],sign*w*.55),mul(axis[1],w*.35)));ball(mid(F,tip),[w*.19,len(sub(tip,F))*.71,w*.075],'#8bc9ee',align(F,tip),.85);tube(F,tip,w*.016,'#d8efff');}}
  // Legs remain visible. Distinct feet, boots, claws and body colours.
  if(!bust&&kind!=='mermaid')for(let i=0;i<2;i++){
   let sign=Math.sign(P(p[11+i])[0]-S[0])||(i?1:-1),hip=held(23+i)?P(p[23+i]):add(H,V(sign*w*.23,0,0)),knee=held(25+i)?P(p[25+i]):add(hip,V(sign*w*.04,w*.58,0)),ankle=held(27+i)?P(p[27+i]):add(knee,V(sign*w*.04,w*.62,0));
   const upper=sub(knee,hip),lower=sub(ankle,knee),lift=clamp((H[1]-ankle[1])/(w*1.45),-.10,1.25),reach=.10+.16*Math.max(0,lift),sideBoost=.05+.07*Math.abs((hip[0]-H[0])/Math.max(1,w));
   knee=add(hip,mul(upper,1.10+reach*.28));
   ankle=add(knee,mul(lower,1.08+reach*.24));
   knee=add(knee,V(sign*w*sideBoost,-w*.03*Math.max(0,lift),Math.max(0,lift)*w*.15));
   ankle=add(ankle,V(sign*w*(sideBoost*.7),-w*.04*Math.max(0,lift),Math.max(0,lift)*w*.24));
   const legColor=kind==='panda'?accent:human&&!elegant(kind)?dark:skin,foot=bird?gold:robot||kind==='unicorn'||kind==='alien'||human?accent:skin;
   tube(hip,knee,w*d.leg,legColor);ball(knee,[w*d.leg*.94,w*d.leg*.94,w*d.leg*.94],robot?accent:legColor);tube(knee,ankle,w*d.leg*.88,legColor);
   let F=add(ankle,V(0,w*(.05+.03*Math.max(0,lift)),w*(.12+.12*Math.max(0,lift))));
   if(bird){ball(F,[w*.28,w*.11,w*.32],gold,I,.7);for(let j=-1;j<=1;j++)ball(add(F,V(j*w*.14,w*.015,w*.19)),[w*.085,w*.08,w*.15],gold,I,.7);}
   else if(paw||reptile){ball(F,[w*.25,w*.17,w*.27],foot,I,.5);for(let j=-1;j<=1;j++)ball(add(F,V(j*w*.14,w*.025,w*.21)),[w*.075,w*.075,w*.10],reptile?light:kind==='panda'?dark:light,I,.6);}
   else if(elegant(kind)){ball(F,[w*.145,w*.085,w*.21],accent,I,.78);ball(add(F,V(0,-w*.055,w*.11)),[w*.105,w*.027,w*.075],gold,I,.87);}
   else{box(F,[w*.22,w*.15,w*.27],foot,I,.8);box(add(F,V(0,w*.10,0)),[w*.23,w*.04,w*.28],robot?'#34568d':dark,I,.75);box(add(F,V(0,-w*.04,w*.18)),[w*.16,w*.07,w*.10],robot?light:gold,I,.85);}
  }
  const torsoColor=human?accent:skin;
  if(!bust&&!['fairy','princess'].includes(kind)){shape(robot?'sphere':'sphere',pelvis,[w*d.width*.62,t*.16,w*d.depth*.55],torsoColor,a,.54);for(let sign of [-1,1]){let cheek=local(pelvis,w,a,[sign*.18,(hipLift*sign)/w,-.12]);ball(cheek,[w*d.width*.23,t*.11,w*d.depth*.20],torsoColor,a,.40);}}
  const dressed=kind==='fairy'||kind==='princess';
  if(dressed){
   // Continuous softly fitted costume, a rounded shoulder line and soft matte material.
   ball(pos(0,-.32,0),[w*.34,t*.19,w*.205],skin,a,.20);
   shape('bodice',pos(0,-.035,.015),[w*.37,t*.36,w*.235],accent,a,.37);
   ball(pos(0,.31,0),[w*.245,t*.115,w*.18],accent,a,.35);
  }else shape(robot?'box':'sphere',add(C,V(hipShift*.35,-Math.abs(hipLift)*.12,0)),[w*d.width,t*(elegant(kind)?.52:.61),w*d.depth],torsoColor,a,.62);
  if(robot){box(add(C,V(0,0,w*.31)),[w*.43,t*.39,w*.13],accent,a,.85);ball(add(C,V(0,0,w*.44)),[w*.18,w*.18,w*.07],light,a,.9);ball(add(C,V(0,0,w*.50)),[w*.10,w*.10,w*.05],gold,a,.9);for(let sign of [-1,1])for(let j=0;j<2;j++)Q(sign*.31,.14+j*.10,.43,.06,.022,.035,light,.9);}
  else if(kind==='unicorn'){B(0,.02,.27,.37,.42,.16,light);B(0,-.34,.39,.15,.10,.09,gold,.85);B(0,-.34,.47,.09,.065,.05,'#ef67ad',.9);}
  else if(reptile){B(0,.03,.33,.38,.47,.17,light,.5);for(let j=0;j<4;j++)Q(0,-.26+j*.17,.48,.25-j*.015,.021,.024,kind==='dino'?'#e2b957':'#d2a067',.55);for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*(.41-j*.015),-.23+j*.18,.28,.063,.049,.039,accent,.58);}
  else if(bird){B(0,.04,.29,.44,.48,.24,light,.45);Q(0,-.42,.36,.49,.085,.20,'#4b9fe2',.75);B(0,-.35,.53,.15,.075,.07,gold,.85);}
  else if(kind==='alien'){B(0,.18,.23,.31,.34,.16,light);Q(0,-.21,.25,.44,.25,.15,accent,.78);Q(0,-.39,.31,.46,.055,.12,'#b4f5ff',.87);B(0,-.17,.42,.15,.11,.06,gold,.9);B(0,-.17,.48,.09,.07,.03,'#8feaff',.9);}
  else if(elegant(kind)){if(!dressed){B(0,-.40,.015,.43,.13,.20,skin,.40);B(0,-.12,.19,.31,.30,.12,accent,.72);B(0,.27,.035,.29,.22,.24,accent,.68);}}
  else if(human){Q(0,.25,.27,.43,.055,.14,dark,.75);Q(0,.25,.42,.13,.075,.055,gold,.9);if(kind==='fairy'||kind==='wizard'){shape('horn',pos(0,.43,.0),[w*.57,t*.28,w*.38],accent,a,.66);B(0,-.29,.32,.13,.08,.06,gold,.85);for(let i=-2;i<=2;i++)B(i*.16,.49,.31,.045,.035,.03,gold,.75);}else{Q(0,-.15,.25,.23,.32,.12,light,.5);for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*.28,-.24+j*.14,.36,.045,.036,.035,gold,.85);}}
  else if(oct){Q(0,-.34,.30,.46,.10,.15,'#3b85d9',.7);B(0,-.23,.43,.13,.09,.06,gold,.9);for(let i=0;i<4;i++)B(-.30+i*.20,.22,.36,.055,.045,.035,light,.65);}
  else {B(0,.05,.29,.40,.43,.19,light,.48);if(kind==='lion'||kind==='fox'){for(let i=-1;i<=1;i++)B(i*.16,-.30,.35,.18,.18,.12,light,.48);}if(kind==='panda'){Q(0,-.35,.25,.46,.12,.16,accent,.55);B(0,-.19,.45,.095,.14,.055,gold,.7);}else{Q(0,-.37,.27,.40,.060,.12,accent,.75);B(0,-.31,.43,.11,.09,.06,gold,.8);}}
  // Costume-specific small 3D accessories and layered surfaces.
  const G=(x,y,z,sx,sy,sz,col)=>shape('gem',pos(x,y,z),[sx*w,sy*t,sz*w],col,a,.93);
  if(elegant(kind)){
   const mer=kind==='mermaid',pr=kind==='princess';
   if(mer){
    for(let sign of [-1,1]){tube(pos(sign*.19,-.32,.24),pos(sign*.25,-.06,.29),w*.014,gold);tube(pos(sign*.25,-.06,.29),pos(sign*.10,.25,.28),w*.014,gold);for(let j=0;j<5;j++)B(sign*(.11+j*.025),-.20+j*.08,.31,.018,.015,.014,gold,.86);for(let j=0;j<4;j++)B(sign*(.025+j*.05),-.42+.022*j,.25,.025,.020,.020,'#fff2d2',.85);for(let j=0;j<5;j++)B(sign*(.12+j*.034),-.15-.022*Math.sin(j),.32,.037,.080,.025,['#b5a5ec','#ca9fed','#e0c2fa'][j%3],.84);}
    G(0,-.30,.34,.063,.065,.045,'#7ee9e8');G(0,.24,.34,.072,.055,.04,'#ffd986');B(0,.29,.21,.34,.08,.17,'#8ae4d9',.82);
   }else{
    // Fine neckline, embroidered seams, jewel pendant and small matching waist decoration.
    const trim=pr?'#f8d995':'#e7d4a1',pale=pr?'#ffe1ed':'#efdafa';
    for(let sign of [-1,1]){
     let last=pos(sign*.275,-.365,.13);
     for(let j=1;j<=8;j++){let u=j/8,pt=pos(sign*.275*(1-u),-.365+.13*Math.sin(u*Math.PI/2),.13+.115*Math.sin(u*Math.PI/2));tube(last,pt,w*.009,trim);last=pt;}
     let a0=pos(sign*.19,-.23,.19),a1=pos(sign*.205,-.03,.21),a2=pos(sign*.13,.31,.14);tube(a0,a1,w*.008,trim);tube(a1,a2,w*.008,trim);
     for(let j=0;j<5;j++)B(sign*(.028+j*.044),-.43+.055*(1-j/4),.185,.017,.017,.017,'#fff3dc',.68);
    }
    G(0,-.245,.255,.045,.045,.025,pr?'#f591cb':'#cfa1f5');
    for(let j=-1;j<=1;j++)B(j*.075,.03,.235,.018,.016,.012,trim,.75);
    // Waistband follows the actual hip position, including the lower-body motion in V32.
    const waist=add(pos(0,.30,0),V(hipShift*.65,0,0)),wa=align(S,waist);
    ball(waist,[w*.245,t*.042,w*.185],trim,wa,.70);
    const flower=(c,size,axes,col)=>{for(let j=0;j<5;j++){let ang=j*Math.PI*2/5,pt=add(c,add(mul(axes[0],Math.cos(ang)*size*.65),mul(axes[1],Math.sin(ang)*size*.65)));ball(pt,[size*.48,size*.55,size*.22],col,axes,.45);}ball(add(c,mul(axes[2],size*.29)),[size*.30,size*.30,size*.20],gold,axes,.78);};
    if(pr){for(let sign of [-1,1]){let a0=add(waist,V(0,0,w*.19)),a1=add(a0,V(sign*w*.15,-w*.04,w*.015));ball(mid(a0,a1),[w*.077,w*.105,w*.037],pale,align(a0,a1),.58);}shape('gem',add(waist,V(0,0,w*.23)),[w*.042,w*.052,w*.027],'#e57fb5',wa,.85);}else flower(add(waist,V(0,0,w*.20)),w*.080,wa,'#f8c4ed');
    if(!bust){
     const K=held(25)&&held(26)?mid(P(p[25]),P(p[26])):add(H,V(0,w*.65,0)),F=held(27)&&held(28)?mid(P(p[27]),P(p[28])):add(K,V(0,w*.65,0));
     // A tea-length princess dress and a shorter fairy petal skirt leave the moving shoes visible.
     const end=pr?add(K,mul(sub(F,K),.46)):add(H,mul(sub(K,H),.88));
     const hem=add(end,V(hipShift*.18,0,0)),sa=align(waist,hem),sl=Math.max(w*.42,len(sub(hem,waist))),spread=held(25)&&held(26)?len(sub(P(p[25]),P(p[26]))):w*.40;
     const sw=w*(pr?.74:.61)+Math.min(w*.14,Math.max(0,spread-w*.40)*.20),sz=sw*(pr?.62:.59);
     const axisPoint=(u,ang,rx,rz)=>add(add(waist,mul(sa[1],sl*u)),add(mul(sa[0],rx*Math.cos(ang)),mul(sa[2],rz*Math.sin(ang))));
     shape(pr?'silk':'petals',add(waist,mul(sa[1],sl*.50)),[sw,sl*.50,sz],pr?'#dc73ab':'#b78cdd',sa,.42);shape(pr?'silkHem':'petalHem',add(waist,mul(sa[1],sl*.50)),[sw*1.009,sl*.50,sz*1.009],pr?'#f5d6a3':'#f4c5e8',sa,.48);
     // Overlapping sculpted fabric tiers, with scalloped hems instead of floating decoration balls.
     if(pr){shape('petals',add(waist,mul(sa[1],sl*.32)),[sw*.83,sl*.32,sz*.86],'#f3a2cb',sa,.48);shape('petalHem',add(waist,mul(sa[1],sl*.32)),[sw*.838,sl*.32,sz*.868],'#ffdfae',sa,.50);}
     else{shape('petals',add(waist,mul(sa[1],sl*.31)),[sw*.85,sl*.31,sz*.88],'#efb1dc',sa,.42);shape('petalHem',add(waist,mul(sa[1],sl*.31)),[sw*.858,sl*.31,sz*.888],'#ffe0ec',sa,.46);shape('petals',add(waist,mul(sa[1],sl*.20)),[sw*.69,sl*.20,sz*.73],'#d6b5f3',sa,.42);shape('petalHem',add(waist,mul(sa[1],sl*.20)),[sw*.698,sl*.20,sz*.738],'#f5defa',sa,.46);}
     // Gold embroidery follows actual fabric folds; no time-driven sway.
     for(let j=0;j<10;j++){let ang=j*Math.PI/5,profile=u=>.34+.66*Math.pow(u,.77),last=null;for(let k=0;k<=5;k++){let u=.78+k*.040,rr=profile(u)*(1+.095*Math.pow(u,1.6)*Math.cos(ang*10));let pt=axisPoint(u,ang,sw*rr,sz*rr);if(last)tube(last,pt,w*.0055,trim);last=pt;}
      if(pr){let c=axisPoint(.70,ang,sw*.90,sz*.90);for(let k=0;k<3;k++){let v=add(c,mul(sa[1],w*.045*k));ball(v,[w*.014,w*.014,w*.014],trim,sa,.65);}}else{let u=.49,rr=(.33+.67*Math.sin(u/.62*Math.PI*.50))*.85;let c=axisPoint(u,ang,sw*rr,sz*rr);ball(c,[w*.019,w*.019,w*.019],pale,sa,.65);}
     }
    }
   }
  }else if(kind==='unicorn'){
   G(0,-.34,.53,.10,.075,.048,'#fc71c8');for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*(.14+j*.09),-.34-j*.026,.40,.048,.023,.034,gold,.9);
  }else if(reptile){
   for(let sign of [-1,1])for(let j=0;j<4;j++)B(sign*(.43+(j%2)*.03),-.28+j*.15,.28,.055,.052,.03,kind==='dragon'?'#ce9efa':'#459d30',.65);if(kind==='dragon'){G(0,-.31,.53,.12,.09,.055,'#f49ce4');for(let sign of [-1,1])G(sign*.80,-.22,-.26,.08,.055,.035,'#ffcb79');}
  }else if(bird){
   for(let j=-2;j<=2;j++)Q(j*.17,-.42,.49,.032,.085,.045,j%2?'#8be6ff':'#ffd977',.76);B(-.13,-.30,.52,.15,.095,.07,'#ed6bb8',.85);B(.13,-.30,.52,.15,.095,.07,'#ed6bb8',.85);G(0,-.30,.61,.095,.09,.06,gold);
  }else if(kind==='alien'){
   for(let sign of [-1,1])for(let j=0;j<2;j++)Q(sign*.29,-.23+j*.13,.43,.068,.022,.034,'#99f5ff',.94);G(0,-.17,.54,.075,.055,.05,'#b5f3ff');
  }else if(kind==='pirate'||kind==='wizard'){
   for(let sign of [-1,1]){Q(sign*.33,-.18,.25,.035,.28,.04,gold,.86);for(let j=0;j<4;j++)G(sign*.25,-.24+j*.14,.40,.04,.035,.035,gold);}G(0,.25,.50,.095,.055,.055,kind==='wizard'?'#80deff':'#ed7bb8');
  }else if(oct){
   for(let sign of [-1,1])for(let j=0;j<3;j++)B(sign*(.28+j*.07),.06+j*.12,.39,.038,.038,.025,'#f7b6d9',.8);G(0,-.23,.49,.11,.08,.055,gold);
  }else if(paw){
   // Collars, bow ties, badges and individually colored paw pads.
   if(kind==='lion'){Q(0,-.36,.40,.40,.055,.08,'#3157aa',.87);G(0,-.29,.52,.13,.10,.06,'#ffce64');G(0,-.14,.45,.065,.075,.045,'#7bcbff');}
   else{let col=kind==='panda'?'#76c55e':kind==='fox'?'#43b6ad':kind==='cat'?'#e683b9':kind==='bunny'?'#ac8de9':'#368ac9';B(-.11,-.31,.43,.13,.08,.075,col,.8);B(.11,-.31,.43,.13,.08,.075,col,.8);G(0,-.31,.53,.07,.065,.055,gold);}
  }
  let N=valid(0)?P(p[0]):add(S,V(0,-w*.70,0));if(!bust)N=add(N,V(0,-r*.10,w*.10));
  for(let i=0;i<2;i++){let A=P(p[11+i]),sg=Math.sign(A[0]-S[0])||(i?1:-1),B=held(13+i)?P(p[13+i]):add(A,V(sg*w*.32,t*.32,0)),D=held(15+i)?P(p[15+i]):add(B,V(sg*w*.16,t*.32,0));const front=C[2]+w*d.depth;A=add(A,V(0,0,w*.12));B=V(B[0],B[1],Math.max(B[2],front+w*.09));D=V(D[0],D[1],Math.max(D[2],front+w*.24));const mic=bust&&o.micSide===(i?1:-1),h=o.hands3D?.[i],live=trackedHand(kind,h,N,r,f,mic?null:o.nose,Math.max(D[2],front+w*.24));if(live)D=live[0];if(bust){const arm=PortraitRig.armPose({x:A[0],y:A[1]},{x:D[0],y:D[1]},sg,r);B=V(arm.elbow.x,arm.elbow.y,B[2]);}const grip=live?mid(live[0],live[9]):h?.points?.[9]?V(h.points[9].x,h.points[9].y,D[2]):D;const armColor=kind==='panda'?accent:human?skin:skin;if(elegant(kind)){let inner=pos(sg*.235,-.36,0);tube(inner,A,w*(dressed?.087:.107),skin,w*(dressed?.084:.105));if(dressed){const sleeveAxis=align(A,B),sleeve=add(A,mul(sub(B,A),.12));ball(sleeve,[w*.112,w*.135,w*.108],kind==='princess'?'#f39dcb':'#d9b0ed',sleeveAxis,.40);let edge=add(sleeve,mul(sleeveAxis[1],w*.086));ball(edge,[w*.106,w*.027,w*.104],kind==='princess'?'#ffdbed':'#f8d8ee',sleeveAxis,.45);for(let j=-1;j<=1;j++)ball(add(sleeve,V(j*w*.052,0,w*.095)),[w*.014,w*.066,w*.016],'#ffe0ed',sleeveAxis,.45);}}
   if(bird){tube(A,B,w*.15,skin,w*.085);tube(B,D,w*.12,skin,w*.065);ball(D,[w*.10,w*.19,w*.06],skin,align(B,D));}
   else{ball(A,[w*d.arm*(dressed?.96:1.25),w*d.arm*(dressed?.96:1.25),w*d.arm*(dressed?.96:1.25)],robot||(human&&!elegant(kind))||kind==='alien'?accent:armColor);tube(A,B,w*d.arm,armColor);ball(B,[w*d.arm,w*d.arm,w*d.arm],robot?dark:armColor);tube(B,D,w*d.arm*.88,armColor);if(elegant(kind)){ball(add(D,mul(sub(B,D),.10)),[w*.105,w*.032,w*.10],gold,align(B,D),.90);}else if(robot||human||kind==='alien')box(mid(B,D),[w*d.arm*1.02,w*.07,w*d.arm*.96],gold,align(B,D),.85);if(mic){const hr=w*.16;box(grip,[hr*.78,hr*.78,hr*.65],robot?accent:armColor,I,.75);for(let j=0;j<4;j++)ball(add(grip,V((j-1.5)*hr*.34,0,hr*.44)),[hr*.19,hr*.43,hr*.27],robot?'#48a5f5':armColor,I,.72);}else if(live)drawTrackedHand(kind,live,w*(elegant(kind)?.14:.19));else if(bust&&o.hands3D?.[i]){let h=o.hands3D[i],palm=P(h.points[9]),wrist=P(h.points[0]);palm[2]=D[2];wrist[2]=D[2];hand(kind,palm,w*.19,align(wrist,palm));}else hand(kind,D,w*(elegant(kind)?.14:.19),align(B,D));}if(mic){if(bird)ball(grip,[w*.11,w*.12,w*.08],skin,I,.65);microphone(add(grip,V(0,0,w*.06)),r);}}
  tube(S,add(N,V(0,r*.40,0)),w*(elegant(kind)?.10:.15),human?skin:kind==='panda'?light:skin);head(kind,N,r,f,m);
 }
 function render(ctx,kind,list,frame,dim,width,height){if(!supported(kind)||!init()||gl.isContextLost())return false;try{let ratio=Math.min(1,1200/Math.max(width,height)),W=Math.max(2,Math.round(width*ratio)),H=Math.max(2,Math.round(height*ratio));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);boundMesh=null;
 queue=[];for(let o of list)avatar(kind,o);let shapes=queue;queue=null;
 let x=frame.x,y=frame.y,scale=frame.scale;if(shapes.length){let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(let q of shapes){const extent=i=>q.s.reduce((sum,v,j)=>sum+Math.abs(q.axes[j][i])*v,0);let ex=extent(0),ey=extent(1)+Math.abs(q.bend||0)*q.s[0];minX=Math.min(minX,q.p[0]-ex);maxX=Math.max(maxX,q.p[0]+ex);minY=Math.min(minY,q.p[1]-ey);maxY=Math.max(maxY,q.p[1]+ey);}x=(minX+maxX)/2;y=(minY+maxY)/2;scale=Math.min(1.22,dim.w*.83/Math.max(1,maxX-minX),dim.h*.83/Math.max(1,maxY-minY));}
 gl.uniform2f(loc.frameCenter,x,y);gl.uniform2f(loc.frameSize,dim.w,dim.h);gl.uniform1f(loc.zoom,scale);for(let q of shapes)shape(q.type,q.p,q.s,q.col,q.axes,q.gloss,q.bend);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cv,0,0,width,height);ctx.restore();return true;}catch(e){queue=null;console.warn('3D render:',e);return false;}}
 return {supported,init,render,get error(){return error}};
})();
