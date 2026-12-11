/* GPU bloom on a transparent effects-only layer; camera pixels stay untouched. */
window.DanceBloom=(()=>{
 const surface=document.createElement('canvas'),gl=surface.getContext('webgl',{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false});
 let program,texture,px,sampler,buffer,available=false;
 if(gl)try{
 const shader=(kind,src)=>{const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const vs=shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}');
 const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;
 varying vec2 uv;uniform sampler2D tex;uniform vec2 px;
 vec3 sampleGlow(vec2 p){vec4 s=texture2D(tex,p);return s.rgb*s.a;}
 void main(){vec3 base=sampleGlow(uv), halo=vec3(0.);
 for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a))*px;
 halo+=sampleGlow(uv+d*3.)*.038+sampleGlow(uv+d*9.)*.025+sampleGlow(uv+d*20.)*.013;}
 vec3 col=clamp(base+halo*.7,0.,1.);float alpha=max(max(col.r,col.g),col.b);
 gl_FragColor=vec4(col/max(alpha,.0001),alpha);}`);
 program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 px=gl.getUniformLocation(program,'px');sampler=gl.getUniformLocation(program,'tex');texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);available=true;
 }catch(e){console.warn('Bloom fallback',e);}
 function draw(layer,target){target.save();target.globalCompositeOperation='screen';target.globalAlpha=1;
 if(available&&!gl.isContextLost())try{const w=Math.max(2,Math.round(layer.width*.65)),h=Math.max(2,Math.round(layer.height*.65));if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;}gl.viewport(0,0,w,h);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,layer);gl.uniform1i(sampler,0);gl.uniform2f(px,1/layer.width,1/layer.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);target.drawImage(surface,0,0,layer.width,layer.height);target.restore();return;}catch(e){available=false;}
 target.globalAlpha=.23;target.filter='blur(9px)';target.drawImage(layer,0,0);target.filter='none';target.globalAlpha=.88;target.drawImage(layer,0,0);target.restore();}
 return {draw,get accelerated(){return available;}};
})();
