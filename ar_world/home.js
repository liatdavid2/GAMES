(() => {
 const age=document.getElementById('age');
 try {const saved=localStorage.getItem('arworld.age'); if (saved && [...age.options].some(x=>x.value===saved))age.value=saved;
 age.addEventListener('change',()=>localStorage.setItem('arworld.age',age.value));}catch{}
})();
