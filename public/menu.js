// Task 19: toggle all side/bottom menu controls without changing the gameplay HUD.
export function installMenuToggle(doc){
 const toggle=doc.getElementById('menuToggle');
 if(!toggle)return null;
 let hidden=false;
 function setHidden(value){
  hidden=Boolean(value);
  if(hidden){
   const panel=doc.getElementById('panel');
   if(panel&&!panel.hidden)doc.getElementById('close')?.click();
   // Release mobile movement buttons before their controls disappear.
   for(const button of doc.querySelectorAll('[data-move]'))button.dispatchEvent(new Event('pointercancel'));
  }
  doc.body.classList.toggle('menu-hidden',hidden);
  toggle.textContent=hidden?'Show Menu':'Hide Menu';
  toggle.setAttribute('aria-expanded',String(!hidden));
 }
 toggle.addEventListener('click',()=>setHidden(!hidden));
 setHidden(false);
 return {setHidden,get hidden(){return hidden;}};
}
if(typeof document!=='undefined')installMenuToggle(document);
