(() => {
'use strict';
const dir = 'assets/tour/';
const steps = [
 {route:'home',file:'welcome',ar:'مرحبًا بكم',en:'Welcome',textAr:'حيّاكم الله في مؤسسة برج للمصاعد. معكم مهندس برج المصاعد، وراح آخذكم في جولة على خدماتنا وأعمالنا المنفّذة.',textEn:'Welcome to Burj Elevators. I will guide you through our services and completed work.',video:true},
 {route:'about',file:'expertise',ar:'خبرتنا الفنية',en:'Technical expertise',textAr:'لدينا ثماني سنوات من الخبرة في مجال المصاعد، وفريق فني يمتلك خبرات في أنظمة شندلر وأوتيس وكوني، ونعمل وفق مراحل واضحة تبدأ بالمعاينة وتنتهي بالتسليم والمتابعة.',textEn:'We have eight years of elevator experience and a technical team experienced with Schindler, Otis and Kone systems. We follow clear stages from site survey through delivery and follow-up.'},
 {route:'tour-services',file:'services',ar:'الخدمات والحلول',en:'Services & solutions',textAr:'سواء كنت تحتاج إلى تركيب مصعد جديد، أو صيانة مصعد قائم، أو تحديث أنظمة التحكم، أو تصميم كابينة تناسب مبناك، نساعدك في اختيار الحل المناسب لاحتياجك.',textEn:'From installing a new elevator to maintenance, control system modernization or cabin design, we help find a solution for your building.'},
 {route:'projects',file:'projects',ar:'معرض الأعمال',en:'Completed projects',textAr:'هنا تقدر تشوف صورًا فعلية من أعمالنا المنفذة، وتشطيبات الكبائن والمداخل والأنظمة الفنية، وتتعرف على خبراتنا الميدانية والجهات التي قدمنا لها خدماتنا.',textEn:'Explore real photographs of completed projects, cabin and entrance finishes, technical systems and organizations we have served.'},
 {route:'contact',file:'contact',ar:'تواصل معنا',en:'Contact us',textAr:'نخدمكم في رابغ، وفي مدينة جِدَّة. تقدر تتواصل معنا مباشرة أو عبر واتساب، وتشاركنا تفاصيل مشروعك حتى نحدد الخدمة والتكلفة المناسبة.',textEn:'We serve Rabigh and Jeddah. Call or message us on WhatsApp with your project details so we can identify an appropriate service and quotation.'}
];
const root = document.createElement('aside');root.className='burj-guide';root.setAttribute('aria-label','جولة المهندس');
root.innerHTML=`<button type="button" class="burj-guide-launch"><img src="${dir}engineer.webp" alt="" width="45" height="45"><span></span></button>
<section class="burj-guide-panel" hidden aria-labelledby="burj-guide-title">
 <div class="burj-guide-media" aria-hidden="true"><img class="burj-guide-portrait" src="${dir}engineer.webp" alt=""><video class="burj-guide-video" playsinline preload="none" hidden></video><canvas class="burj-guide-canvas" width="360" height="360" hidden></canvas><video class="burj-guide-key-source" playsinline preload="none"></video><audio class="burj-guide-audio" preload="none"></audio></div>
 <div class="burj-guide-card"><div class="burj-guide-top"><div><span class="burj-guide-name"></span><small class="burj-guide-count"></small></div><button type="button" class="burj-guide-close">×</button></div>
 <div class="burj-guide-progress" aria-hidden="true"><span></span></div><h2 id="burj-guide-title" class="burj-guide-title"></h2>
 <p class="burj-guide-copy" aria-live="polite"></p><span class="burj-guide-mode" aria-live="polite"></span>
 <div class="burj-guide-controls"><button type="button" class="burj-guide-prev"></button><button type="button" class="burj-guide-play"></button><button type="button" class="burj-guide-next"></button></div></div></section>`;
document.body.append(root);
const q=s=>root.querySelector(s);
const launch=q('.burj-guide-launch'),panel=q('.burj-guide-panel'),close=q('.burj-guide-close'),prev=q('.burj-guide-prev'),play=q('.burj-guide-play'),next=q('.burj-guide-next'),portrait=q('.burj-guide-portrait'),video=q('.burj-guide-video'),keyVideo=q('.burj-guide-key-source'),canvas=q('.burj-guide-canvas'),audio=q('.burj-guide-audio'),ctx=canvas.getContext('2d',{willReadFrequently:true});
const isAppleWebKit=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Safari/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent));
let index=0,activeMedia=null,activeMode='audio',session=0,raf=0,started=false,mediaError=false;
const ar=()=>document.documentElement.lang!=='en';
const tx=(a,e)=>ar()?a:e;
const number=n=>ar()?n.toLocaleString('ar-SA'):String(n);
function showStill(){portrait.hidden=false;video.hidden=true;canvas.hidden=true;cancelAnimationFrame(raf);}
function clearMedia(){
 session++;cancelAnimationFrame(raf);
 for(const el of [video,keyVideo,audio]){el.pause();el.removeAttribute('src');el.load();}
 activeMedia=null;started=false;mediaError=false;showStill();
}
function labels(){
 const s=steps[index],ending=index===steps.length-1;
 launch.querySelector('span').textContent=tx('جولة مع المهندس','Tour with the engineer');
 launch.setAttribute('aria-label',tx('ابدأ جولة الموقع مع المهندس','Start the site tour'));
 root.setAttribute('aria-label',tx('جولة المهندس','Engineer guided tour'));
 q('.burj-guide-name').textContent=tx('المهندس','The engineer');
 q('.burj-guide-count').textContent='  ·  '+number(index+1)+' / '+number(steps.length);
 q('.burj-guide-progress span').style.width=((index+1)/steps.length*100)+'%';
 q('.burj-guide-title').textContent=ar()?s.ar:s.en;
 q('.burj-guide-copy').textContent=ar()?s.textAr:s.textEn;
 q('.burj-guide-mode').textContent=mediaError?tx('يمكنك متابعة الجولة بالنص','Follow the tour using the text'):activeMode==='audio'?tx('شرح صوتي • العربية','Audio guide · Arabic'):tx('شرح مرئي • العربية','Video guide · Arabic');
 prev.textContent=tx('السابق','Back');prev.disabled=index===0;
 next.textContent=ending?tx('إنهاء','Finish'):tx('التالي','Next');
 close.setAttribute('aria-label',tx('إغلاق الجولة','Close tour'));
 play.textContent=activeMedia&&!activeMedia.paused?tx('إيقاف مؤقت','Pause'):started?tx('إعادة / متابعة','Replay / resume'):tx('تشغيل','Play');
 play.disabled=mediaError;
 launch.setAttribute('aria-expanded',String(!panel.hidden));launch.setAttribute('aria-controls','burj-guide-title');
}
function navigate(route){
 if(location.hash!=='#'+route){location.hash=route;}
 else{const el=document.getElementById(route);if(el)el.scrollIntoView({block:'start',behavior:'auto'});else window.scrollTo({top:0,behavior:'auto'});}
}
function paint(token){
 if(token!==session||activeMedia!==keyVideo||keyVideo.paused||keyVideo.ended||panel.hidden)return;
 try{
  ctx.drawImage(keyVideo,0,0,canvas.width,canvas.height);
  const im=ctx.getImageData(0,0,canvas.width,canvas.height),d=im.data;
  for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],ex=g-Math.max(r,b);if(ex>25&&g>75){const a=Math.max(0,Math.min(1,1-(ex-25)/60));d[i+3]=Math.round(255*a);d[i+1]=Math.min(g,Math.max(r,b)+12);}}
  ctx.putImageData(im,0,0);canvas.hidden=false;portrait.hidden=true;
 }catch(_){fallbackAudio(token);return;}
 raf=requestAnimationFrame(()=>paint(token));
}
function fallbackAudio(token){
 if(token!==session||panel.hidden||activeMedia===audio)return;
 const at=activeMedia?.currentTime||0;activeMedia?.pause();showStill();activeMode='audio';activeMedia=audio;audio.src=dir+steps[index].file+'.mp3?v=2';
 if(at>0)audio.addEventListener('loadedmetadata',()=>{try{audio.currentTime=Math.min(at,audio.duration)}catch(_){}},{once:true});
 audio.play().catch(()=>{labels()});labels();
}
function openStep(n){
 clearMedia();index=n;const s=steps[index],token=session;activeMode=s.video?'video':'audio';
 navigate(s.route);labels();
 activeMedia=s.video?(isAppleWebKit&&ctx?keyVideo:video):audio;
 if(activeMedia===keyVideo){keyVideo.src=dir+s.file+'-key.mp4';}
 else if(activeMedia===video){video.src=dir+s.file+'.webm';}
 else{audio.src=dir+s.file+'.mp3?v=2';}
 activeMedia.play().catch(()=>{if(token===session){if(activeMedia!==audio&&activeMedia.error)fallbackAudio(token);else labels();}});
 labels();
}
for(const el of [video,keyVideo,audio]){
 el.addEventListener('playing',()=>{if(el!==activeMedia||panel.hidden)return;started=true;mediaError=false;if(el===video){portrait.hidden=true;video.hidden=false;}else if(el===keyVideo){paint(session);}labels();});
 el.addEventListener('pause',()=>{if(el===activeMedia){cancelAnimationFrame(raf);labels();}});
 el.addEventListener('ended',()=>{if(el===activeMedia){showStill();labels();}});
 el.addEventListener('error',()=>{if(el!==activeMedia||panel.hidden)return;if(el!==audio)fallbackAudio(session);else{mediaError=true;showStill();labels();}});
}
launch.addEventListener('click',()=>{launch.hidden=true;panel.hidden=false;openStep(0);close.focus({preventScroll:true});});
function shut(restore=true){clearMedia();panel.hidden=true;launch.hidden=false;labels();if(restore)launch.focus({preventScroll:true});}
close.addEventListener('click',()=>shut());prev.addEventListener('click',()=>{if(index>0)openStep(index-1);});next.addEventListener('click',()=>index===steps.length-1?shut():openStep(index+1));
play.addEventListener('click',()=>{if(!activeMedia)return;if(activeMedia.paused){if(activeMedia.ended)activeMedia.currentTime=0;activeMedia.play().catch(()=>labels());}else activeMedia.pause();labels();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)shut();});
document.addEventListener('click',e=>{if(!panel.hidden&&!root.contains(e.target)&&e.target.closest('[data-goto]'))shut(false);});
new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
labels();
})();
