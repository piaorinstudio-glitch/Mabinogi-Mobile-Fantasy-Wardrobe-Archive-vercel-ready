document.getElementById("mobileSources")?.addEventListener("click",()=>document.getElementById("openSources")?.click());
(()=>{
  const trigger=document.getElementById('mobileCategoryTrigger');
  const nav=document.getElementById('archiveCategoryNav');
  if(!trigger||!nav)return;
  const toolbar=trigger.closest('.toolbar-shell');
  const value=document.getElementById('mobileCategoryValue');
  const media=window.matchMedia('(max-width:760px)');
  const audit=document.getElementById('archiveAuditDate');
  if(!toolbar||!value||!audit)return;
  const auditParent=audit.parentElement, auditNext=audit.nextSibling;
  function updateCategory(){
    const active=nav.querySelector('.category.active');
    if(active) value.textContent=active.querySelector('.cat-zh')?.textContent.trim() || active.textContent.trim();
    nav.querySelectorAll('.category').forEach(item=>{if(item===active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');});
  }
  function setOpen(open){
    const shown=Boolean(open&&media.matches);
    toolbar.classList.toggle('mobile-category-open',shown);
    trigger.setAttribute('aria-expanded',String(shown));
  }
  trigger.addEventListener('click',()=>setOpen(trigger.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',e=>{
    const selected=e.target.closest('.category');
    if(!selected)return;
    updateCategory();setOpen(false);
    if(media.matches)trigger.focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{if(!toolbar.contains(e.target))setOpen(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&trigger.getAttribute('aria-expanded')==='true'){setOpen(false);trigger.focus({preventScroll:true});}
  });
  function applyLayout(){
    setOpen(false);
    if(media.matches)document.getElementById('archiveTools').append(audit);
    else auditParent.insertBefore(audit,auditNext);
    updateCategory();
  }
  if(media.addEventListener)media.addEventListener('change',applyLayout);
  else media.addListener(applyLayout);
  window.addEventListener('hashchange',updateCategory);
  applyLayout();
})();
