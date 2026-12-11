/* Animated transparent animal features, anchored to the live face. */
window.ARAnimals=(()=>{
 const themes={dog:['#9a592f','#f3c99b','#b37555'],cat:['#54435c','#d0becb','#f2a6b9'],rabbit:['#b8a9b6','#fff5f5','#ef9fbc'],fox:['#bc4828','#ffab55','#fff0d9'],panda:['#161c28','#535565','#b5a6b5'],deer:['#83523d','#d5a16e','#f4c9a8']};
 function ears(g,id,x,y,w,a,now){
 const c=themes[id];if(!c)return;const t=now/1000;
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,w);
 for(const side of [-1,1]){
 g.save();g.translate(side*.38,.03);g.scale(side,1);
 const swing=Math.sin(t*(id==='dog'?4.2:2.7)+side*.9);
 g.rotate((id==='dog'?.22:.10)*swing+Math.max(-.2,Math.min(.2,a*.5))*side);
 const grad=g.createLinearGradient(-.13,-.6,.23,.24);grad.addColorStop(0,c[1]);grad.addColorStop(.55,c[0]);grad.addColorStop(1,c[0]);
 g.fillStyle=grad;g.beginPath();
 if(id==='dog'){g.moveTo(-.13,-.13);g.bezierCurveTo(.03,-.32,.33,-.12,.36,.19);g.bezierCurveTo(.41,.48,.18,.55,.05,.33);g.quadraticCurveTo(-.04,.08,-.13,-.13);}
 else if(id==='rabbit'){g.moveTo(-.13,.07);g.bezierCurveTo(-.19,-.37,-.06,-.85,.12,-.77);g.bezierCurveTo(.31,-.67,.23,-.23,.12,.07);}
 else if(id==='panda'){g.ellipse(.04,-.12,.23,.22,.3,0,Math.PI*2);}
 else if(id==='deer'){g.moveTo(-.13,.07);g.quadraticCurveTo(-.10,-.29,.37,-.48);g.quadraticCurveTo(.38,-.03,.12,.08);}
 else {g.moveTo(-.15,.09);g.quadraticCurveTo(-.06,-.23,.12,-.54);g.quadraticCurveTo(.27,-.39,.31,.09);g.quadraticCurveTo(.08,-.02,-.15,.09);}
 g.closePath();g.fill();
 g.fillStyle=c[2];g.globalAlpha=.85;g.beginPath();
 if(id==='dog')g.ellipse(.17,.14,.10,.23,-.35,0,Math.PI*2);
 else if(id==='rabbit')g.ellipse(.06,-.35,.064,.32,.14,0,Math.PI*2);
 else if(id==='panda')g.ellipse(.05,-.13,.13,.12,0,0,Math.PI*2);
 else {g.moveTo(-.05,.01);g.lineTo(id==='deer'?.30:.13,id==='deer'?-.36:-.39);g.quadraticCurveTo(.22,-.10,.20,.01);g.closePath();}
 g.fill();g.restore();}
 g.restore();
 }
 function face(g,id,f,now){
 const c=themes[id];if(!c||!f.eyes.w)return;const w=f.eyes.w;
 g.save();g.translate(f.nose.x,f.nose.y);g.rotate(f.eyes.angle);g.scale(w,w);
 const pulse=1+.06*Math.sin(now*.006);
 g.scale(pulse,pulse);g.fillStyle=id==='rabbit'?'#cc829d':'#382b35';g.beginPath();g.moveTo(-.13,-.035);g.quadraticCurveTo(0,-.13,.13,-.035);g.quadraticCurveTo(.12,.045,0,.095);g.quadraticCurveTo(-.12,.045,-.13,-.035);g.fill();
 g.fillStyle='#ffffff88';g.beginPath();g.ellipse(-.045,-.045,.037,.018,-.2,0,Math.PI*2);g.fill();
 if(['cat','rabbit','fox'].includes(id)){g.strokeStyle='#493746';g.lineWidth=.012;g.lineCap='round';for(const s of [-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(s*.13,.15+i*.04);g.quadraticCurveTo(s*.32,.10+i*.08,s*.52,.05+i*.13+Math.sin(now*.003+i)*.018);g.stroke();}}
 if(id==='deer'){g.fillStyle='#fff0cf';for(const s of [-1,1])for(let i=0;i<3;i++){g.beginPath();g.arc(s*(.26+i*.07),.06+(i%2)*.07,.025,0,Math.PI*2);g.fill();}}
 g.restore();
 }
 return {ears,face};
})();
