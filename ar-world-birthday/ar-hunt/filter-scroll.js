/* Convert vertical mouse-wheel movement into horizontal scrolling only on
   overflowing filter strips. Native touch scrolling remains unchanged. */
document.addEventListener('wheel',e=>{
 const row=e.target.closest?.('.accessory-row,.style-bar,.panel .tools,.panel .colors,.panel #tattooStyles,.panel .finishes');
 if(!row||row.scrollWidth<=row.clientWidth+1||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?row.clientWidth:1);
 const max=row.scrollWidth-row.clientWidth;
 if((d>0&&row.scrollLeft>=max-1)||(d<0&&row.scrollLeft<=1))return;
 row.scrollLeft+=d;e.preventDefault();
},{passive:false});
window.addFilterScroll=(row)=>{
 const bar=document.createElement('div');bar.className='filter-scroll';bar.hidden=true;
 const button=(label,dir)=>{const b=document.createElement('button');b.type='button';b.textContent=dir<0?'‹':'›';b.setAttribute('aria-label',label);b.onclick=()=>row.scrollBy({left:dir*row.clientWidth*.75,behavior:'smooth'});return b;};
 const prev=button('Scroll filters left',-1),next=button('Scroll filters right',1),range=document.createElement('input');
 range.type='range';range.min=0;range.max=0;range.step=1;range.value=0;range.setAttribute('aria-label','Scroll filters');
 bar.append(prev,range,next);row.after(bar);
 const sync=()=>{const max=Math.max(0,row.scrollWidth-row.clientWidth);bar.hidden=max<=2;range.max=Math.ceil(max);range.value=Math.round(row.scrollLeft);prev.disabled=row.scrollLeft<=1;next.disabled=row.scrollLeft>=max-1;};
 range.oninput=()=>{row.scrollLeft=Number(range.value);};row.addEventListener('scroll',sync,{passive:true});
 const observer=new ResizeObserver(()=>{if(!row.isConnected){observer.disconnect();return;}sync();});observer.observe(row);
 requestAnimationFrame(sync);
};
