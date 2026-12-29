(() => {
'use strict';
const root=document.documentElement, themeBtn=document.getElementById('theme-toggle');
if(!themeBtn)return;
const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
const moon='<path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z"/>';
const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
const ar=()=>root.lang!=='en', tx=(a,b)=>ar()?a:b;
if(root.dataset.theme!=='dark')root.dataset.theme='light';
function sync(){
 const dark=root.dataset.theme==='dark';
 themeBtn.innerHTML=svg(dark?moon:sun);
 themeBtn.setAttribute('aria-pressed',String(dark));
 const label=dark?tx('الإضاءة الليلية مفعّلة، التبديل إلى النهارية','Dark mode on, switch to light'):tx('الإضاءة النهارية مفعّلة، التبديل إلى الليلية','Light mode on, switch to dark');
 themeBtn.setAttribute('aria-label',label);themeBtn.title=label;
}
themeBtn.addEventListener('click',()=>{
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('burj-theme',root.dataset.theme);}catch(e){}
 sync();
});
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang']});
sync();
})();
