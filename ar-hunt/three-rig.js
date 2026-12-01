'use strict';
/* Original procedural 3D meshes, WebGL lighting and orthographic camera.
   No external 3D engine or model downloads. All vertex positions are 3D. */
const ThreeRig=(()=>{
 const supported=k=>['unicorn','robot','dino','dragon','alien','lion','penguin'].includes(k);
 let gl,cv,prog,meshes,loc,error='',ready=false;
 const V=(x,y,z=0)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(1e-6,len(a))),mid=(a,b)=>mul(add(a,b),.5),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const I=[V(1,0,0),V(0,1,0),V(0,0,1)];
 const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
 function init(){if(ready)return true;if(error)return false;try{
  cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL unavailable');
  const shader=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;uniform mat3 axes;uniform vec3 center,scale;uniform vec2 frameCenter,frameSize;uniform float zoom;varying mediump vec3 normal;varying mediump vec3 pos;void main(){pos=center+axes*(p*scale);normal=normalize(axes*(n/max(scale,vec3(.001))));vec2 xy=(pos.xy-frameCenter)*zoom/frameSize*2.;gl_Position=vec4(xy.x,-xy.y,-pos.z/1800.,1.);}`));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 color;uniform float gloss;varying mediump vec3 normal;varying mediump vec3 pos;void main(){vec3 N=normalize(normal);vec3 L=normalize(vec3(-.45,-.65,.95));vec3 H=normalize(L+vec3(0.,0.,1.));float d=max(dot(N,L),0.);float fill=max(dot(N,normalize(vec3(.8,.05,.55))),0.);float rim=pow(1.-max(N.z,0.),2.);float spec=pow(max(dot(N,H),0.),mix(12.,65.,gloss))*gloss;vec3 c=color*(.60+.48*d+.15*fill)+vec3(.13,.10,.19)*rim+vec3(1.,.95,.88)*spec*.52;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
  loc={};for(let k of ['axes','center','scale','frameCenter','frameSize','zoom','color','gloss'])loc[k]=gl.getUniformLocation(prog,k);loc.p=gl.getAttribLocation(prog,'p');loc.n=gl.getAttribLocation(prog,'n');
  const buffer=(vertices,indices)=>{let a=gl.createBuffer(),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,a);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);return {a,b,count:indices.length};};
  // Superellipsoid = rounded cube at exponent .45; ordinary sphere at 1.
  function surface(e){let v=[],idx=[],rows=20,cols=32;const pow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);for(let j=0;j<=rows;j++){let t=Math.PI*j/rows;for(let i=0;i<=cols;i++){let a=2*Math.PI*i/cols;let q=[pow(Math.sin(t)*Math.cos(a),e),pow(Math.cos(t),e),pow(Math.sin(t)*Math.sin(a),e)];let normal=unit(q.map(x=>pow(x,2/e-1)));v.push(...q,...normal);}}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  function horn(){let v=[],idx=[],N=32,R=16;for(let j=0;j<=R;j++){let t=j/R,r=Math.max(.015,1-t);for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,x=Math.cos(a),z=Math.sin(a);v.push(r*x,1-2*t,r*z,...unit([x,-.5,z]));}}for(let j=0;j<R;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1);}return buffer(v,idx);}
  meshes={sphere:surface(1),box:surface(.48),horn:horn()};gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);ready=true;return true;
 }catch(e){error=String(e.message||e);console.warn('3D:',error);return false;}}
 let boundMesh;
 function shape(type,p,s,col,axes=I,gloss=.48){if(s.some(v=>!Number.isFinite(v)||v<=0)||p.some(v=>!Number.isFinite(v)))return;let mesh=meshes[type];if(boundMesh!==mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.a);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(loc.p);gl.enableVertexAttribArray(loc.n);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.b);boundMesh=mesh;}gl.uniformMatrix3fv(loc.axes,false,new Float32Array(axes.flat()));gl.uniform3fv(loc.center,p);gl.uniform3fv(loc.scale,s);gl.uniform3fv(loc.color,hex(col));gl.uniform1f(loc.gloss,gloss);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);}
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
   const body=kind==='dragon'?'#f0a06f':'#77d590',belly=kind==='dragon'?'#ffe2a6':'#dff7a8',accent=kind==='dragon'?'#b982ef':'#ffd36e',dark=kind==='dragon'?'#a34f58':'#2a7b61';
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
  }
  // Eyes
  const eyeColor=kind==='robot'?'#3acbff':kind==='alien'?'#7d55ff':kind==='lion'?'#8d4add':kind==='penguin'?'#5ab6ff':kind==='dragon'?'#8d4add':kind==='dino'?'#4bb980':'#8d4add';
  const browColor=kind==='robot'?'#64e8ff':kind==='alien'?'#65c38a':kind==='lion'?'#a36a3c':kind==='penguin'?'#5d7fa7':kind==='dragon'?'#a36ab8':kind==='dino'?'#5a9462':'#a36ab8';
  const outline=kind==='robot'?'#06224e':kind==='penguin'?'#233b57':kind==='lion'?'#704538':kind==='dino'?'#2f6b5e':kind==='dragon'?'#7c4253':kind==='alien'?'#4e786d':'#734d81';
  for(let s of [-1,1]){let open=clamp(s<0?(f.left??1):(f.right??1),.035,1),x=s*(mech?.34:.34),y=mech?-.06:-.10,z=mech?.825:.585,rx=.235,ry=.29;let g=clamp(f.gaze||0,-1,1)*.065;
   B(x,y,z,rx+.027,ry*open+.02,.10,outline,.55);B(x,y,z+.055,rx,ry*open,.09,'#fffdf9',.55);
   if(open>.12){B(x+g,y+.025,z+.13,.143,.202*open,.055,eyeColor,.92);B(x+g,y+.022,z+.174,.088,.142*open,.034,'#1c153f',.8);B(x+g-.04,y-.052*open,z+.205,.044,.057*open,.016,'#ffffff',.6);B(x+g+.052,y+.075*open,z+.199,.018,.025*open,.012,'#ffffff',.6);}
   B(x,y-.35-(f.brow||0)*.09,z-.055,.17,.033,.04,browColor,.55);
  }
  if(kind==='unicorn'){B(0,.29,.68,.43,.24,.20,'#fff4fb',.5);for(let s of [-1,1]){B(s*.18,.25,.852,.046,.025,.021,'#b77d9a');B(s*.52,.26,.49,.13,.077,.07,'#f6b5d6');}}
  if(kind==='lion'){B(0,.32,.66,.48,.26,.19,'#ffe29e',.45);}
  if(kind==='penguin'){for(let s of [-1,1])B(s*.19,.21,.77,.045,.028,.022,'#253d59',.45);}
  if(kind==='dino'||kind==='dragon'){for(let s of [-1,1])B(s*.19,.25,.80,.045,.028,.022,'#815861',.45);}
  if(kind==='alien'){B(0,.30,.68,.30,.18,.16,'#cfeee0',.45);}
  const my=mech?.32:(kind==='penguin'?.40:.48),mz=mech?.805:(kind==='penguin'?.80:.73),mw=(.20+.07*sm)*(1-(f.round||0)*.24),mh=.028+.15*m;
  B(0,my+.045*m,mz,mw,mh,.072,mech?'#06112e':outline,.3);
  if(m>.16){B(0,my-.035,mz+.05,mw*.77,.025,.019,'#fff9e8',.35);B(0,my+.045*m+mh*.50,mz+.048,mw*.58,mh*.32,.019,kind==='penguin'?'#f7aa4d':'#f878aa',.45);}
 }
 function hand(kind,p,r,axis=I){
  if(kind==='unicorn'){box(p,[r*.86,r*.90,r*.72],'#b461db',axis,.85);box(add(p,mul(axis[1],-r*.50)),[r*.87,r*.19,r*.73],'#ffd16c',axis,.9);}
  else if(kind==='robot'){box(p,[r*.88,r*.85,r*.65],'#2777e7',axis,.85);for(let i=0;i<3;i++){let q=add(add(p,mul(axis[0],(i-1)*r*.51)),mul(axis[1],r*.64));ball(q,[r*.23,r*.40,r*.28],'#48a5f5',axis,.8);}ball(add(p,mul(axis[2],r*.59)),[r*.33,r*.34,r*.14],'#ffc951',axis,.9);}
  else if(kind==='dino'||kind==='dragon'){box(p,[r*.88,r*.82,r*.66],kind==='dragon'?'#ef9f6f':'#6ed18b',axis,.78);for(let i=0;i<3;i++){let q=add(add(p,mul(axis[0],(i-1)*r*.44)),mul(axis[1],r*.60));ball(q,[r*.18,r*.34,r*.22],kind==='dragon'?'#ffd36f':'#f7ea8e',axis,.76);}}
  else if(kind==='alien'){ball(p,[r*.78,r*.82,r*.65],'#99e2a4',axis,.78);for(let i=0;i<3;i++){let q=add(add(p,mul(axis[0],(i-1)*r*.46)),mul(axis[1],r*.58));ball(q,[r*.14,r*.30,r*.18],'#d7ff86',axis,.82);}}
  else if(kind==='lion'){ball(p,[r*.84,r*.84,r*.68],'#efb65b',axis,.75);for(let i=0;i<3;i++){let q=add(add(p,mul(axis[0],(i-1)*r*.45)),mul(axis[1],r*.58));ball(q,[r*.17,r*.30,r*.18],'#8c5a44',axis,.8);}}
  else if(kind==='penguin'){box(p,[r*.72,r*.76,r*.42],'#314967',axis,.75);box(add(p,mul(axis[1],r*.42)),[r*.78,r*.18,r*.22],'#ffb34c',axis,.86);}
  else {ball(p,[r*.8,r*.8,r*.6],'#cccccc',axis,.7);}
 }
 const P=p=>V(p.x,p.y,clamp(p.z||0,-95,95));
 function avatar(kind,o){let f=o.renderFace||o.state||o.face||{},m=o.voice||0,robot=kind==='robot',skin=robot?'#dce8ff':'#f6dfef',accent=robot?'#2478e4':'#c779e7';
  if(!o.points){let r=o.size*.40;head(kind,V(o.x,o.y,0),r,f,m);for(let h of o.hands||[]){let palm=P(h.points[9]),wrist=P(h.points[0]);hand(kind,palm,r*.30,align(wrist,palm));}return;}
  let p=o.points,S=mid(P(p[11]),P(p[12])),w=Math.max(15,len(sub(P(p[11]),P(p[12])))),valid=i=>DanceRig.visible(p[i]),held=i=>p[i]&&(valid(i)||p[i].held)&&Number.isFinite(p[i].x)&&Number.isFinite(p[i].y),H=valid(23)&&valid(24)?mid(P(p[23]),P(p[24])):add(S,V(0,w*1.1,0)),t=Math.max(w*.65,len(sub(H,S))),C=mid(S,H),a=align(S,H),r=w*.66;
  // Legs are always present in 3D: tracked when visible, otherwise kept in a natural pose.
  for(let i=0;i<2;i++){let hip=held(23+i)?P(p[23+i]):add(H,V((i?1:-1)*w*.20,-w*.02,0));let knee=held(25+i)?P(p[25+i]):add(hip,V((i?1:-1)*w*.02,w*.58,0));let ankle=held(27+i)?P(p[27+i]):add(knee,V((i?1:-1)*w*.04,w*.62,0));tube(hip,knee,w*.17,skin);ball(knee,[w*.16,w*.16,w*.16],accent);tube(knee,ankle,w*.15,skin);box(add(ankle,V(0,w*.08,w*.07)),[w*.22,w*.15,w*.27],accent,I,.8);}
  shape(robot?'box':'sphere',C,[w*.58,t*.61,w*.37],skin,a,.62);
  if(robot){box(add(C,V(0,0,w*.31)),[w*.43,t*.39,w*.13],accent,a,.85);ball(add(C,V(0,0,w*.44)),[w*.18,w*.18,w*.07],'#73e7ff',a,.9);ball(add(C,V(0,0,w*.50)),[w*.10,w*.10,w*.05],'#ffce55',a,.9);}else{ball(add(C,V(0,0,w*.27)),[w*.37,t*.42,w*.16],'#fff4fb',a);ball(add(S,V(0,t*.18,w*.31)),[w*.15,w*.13,w*.09],'#ffc95c',a,.85);ball(add(S,V(0,t*.18,w*.40)),[w*.09,w*.09,w*.05],'#ef67ad',a,.9);}
  for(let i=0;i<2;i++){let A=P(p[11+i]),sg=Math.sign(A[0]-S[0])|| (i?-1:1),B=held(13+i)?P(p[13+i]):add(A,V(sg*w*.32,t*.32,0)),D=held(15+i)?P(p[15+i]):add(B,V(sg*w*.16,t*.32,0));ball(A,[w*.19,w*.19,w*.19],accent);tube(A,B,w*.15,skin);ball(B,[w*.145,w*.145,w*.145],robot?'#34568d':skin);tube(B,D,w*.13,skin);hand(kind,D,w*.19,align(B,D));}
  let N=valid(0)?P(p[0]):add(S,V(0,-w*.70,0));N=add(N,V(0,-r*.10,w*.10));tube(S,add(N,V(0,r*.40,0)),w*.15,skin);head(kind,N,r,f,m);
 }
 function render(ctx,kind,list,frame,dim,width,height){if(!supported(kind)||!init()||gl.isContextLost())return false;try{let ratio=Math.min(1,1200/Math.max(width,height)),W=Math.max(2,Math.round(width*ratio)),H=Math.max(2,Math.round(height*ratio));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);boundMesh=null;gl.uniform2f(loc.frameCenter,frame.x,frame.y);gl.uniform2f(loc.frameSize,dim.w,dim.h);gl.uniform1f(loc.zoom,frame.scale);for(let o of list)avatar(kind,o);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cv,0,0,width,height);ctx.restore();return true;}catch(e){console.warn('3D render:',e);return false;}}
 return {supported,init,render,get error(){return error}};
})();
