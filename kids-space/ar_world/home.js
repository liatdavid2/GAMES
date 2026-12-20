(() => {
 const age=new URLSearchParams(location.search).get('age')==='6'?'6':'3-5';
 for(const link of document.querySelectorAll('.age-link')){
   if(link.dataset.age===age)link.setAttribute('aria-current','page');
   else link.removeAttribute('aria-current');
 }
 for(const link of document.querySelectorAll('.world, .brand')){
   const target=new URL(link.getAttribute('href'),location.href);target.searchParams.set('age',age);link.href=target.href;
 }
})();
