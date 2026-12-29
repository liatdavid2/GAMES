(() => {
 const theme=window.ARWorld;
 const age=new URLSearchParams(location.search).get('age')==='6'?'6':'3-5';
 const withAge=href=>href+(href.includes('?')?'&':'?')+'age='+age;
 if(theme){
 document.title='AR WORLD · '+theme.name;
 const avatar=document.getElementById('avatarWorld');
 if(avatar){avatar.href=withAge('studio.html?world='+encodeURIComponent(theme.id));avatar.hidden=!theme.avatars.length; if(theme.avatars.length){
 const style=document.createElement('style');style.textContent='.ar-editor .avatar-world:not([hidden]){display:grid!important;}@media(max-width:800px){.ar-editor .avatar-world:not([hidden]){left:94px!important;right:auto!important;top:max(8px,env(safe-area-inset-top));}}';document.head.append(style);
 }else avatar.style.display='none';}
 const back=document.querySelector('.filter-tab');if(back)back.href=withAge('body-filters.html?world='+encodeURIComponent(theme.id));
 }else{
 const logo=document.querySelector('.brand .logo');if(logo){const a=document.createElement('a');a.className=logo.className;a.textContent='⌂';a.href=withAge('../../index.html');a.title='AR WORLD · Home';a.setAttribute('aria-label','Back to home');a.style.textDecoration='none';logo.replaceWith(a);}
 }
 for(const a of document.querySelectorAll('a[href="../../index.html"]'))a.href=withAge('../../index.html');
})();
