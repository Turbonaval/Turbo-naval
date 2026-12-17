(() => {
 const menu=document.querySelector('.tn-contact-menu'); if(!menu)return;
 const summary=menu.querySelector('summary');
 document.addEventListener('click',e=>{if(menu.open && !menu.contains(e.target)) menu.open=false;});
 menu.querySelectorAll('.tn-contact-dropdown a').forEach(a=>a.addEventListener('click',()=>{queueMicrotask(()=>{menu.open=false;});}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.open){e.preventDefault();menu.open=false;summary.focus();}});
})();
