(() => {
'use strict';
const root=document.documentElement, themeBtn=document.getElementById('theme-toggle'),panel=document.getElementById('theme-panel');
const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
const dim='<path d="M12 3a9 9 0 1 0 0 18Z"/><path d="M12 3a9 9 0 0 1 0 18M16 7l3 3m-3 4 3 3"/>';
const moon='<path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z"/>';
const icons={light:sun,dim,dark:moon};
const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
const ar=()=>root.lang!=='en', tx=(a,b)=>ar()?a:b;
const choices=[...panel.querySelectorAll('[data-theme-choice]')];
function label(el,value){el.setAttribute('aria-label',value);el.title=value;}
function sync(){
 const theme=root.dataset.theme||'light';
 themeBtn.innerHTML=svg(icons[theme]||sun);
 label(themeBtn,tx('خيارات الإضاءة','Lighting modes'));
 choices.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.themeChoice===theme)));
}
choices.forEach(el=>{
 el.insertAdjacentHTML('afterbegin',svg(icons[el.dataset.themeChoice]));
 el.addEventListener('click',()=>{
  root.dataset.theme=el.dataset.themeChoice;
  try{localStorage.setItem('burj-theme',root.dataset.theme);}catch(e){}
  panel.hidden=true;themeBtn.setAttribute('aria-expanded','false');sync();themeBtn.focus();
 });
});
function closePanel(){panel.hidden=true;themeBtn.setAttribute('aria-expanded','false');}
themeBtn.addEventListener('click',()=>{panel.hidden=!panel.hidden;themeBtn.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)choices.find(c=>c.getAttribute('aria-pressed')==='true')?.focus();});
document.addEventListener('click',e=>{if(!e.target.closest('.site-settings'))closePanel();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){closePanel();themeBtn.focus();}});
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang']});
sync();
})();
