document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reduced) {
  const observer = new IntersectionObserver(entries => entries.forEach(e => {if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.09});
  document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
} else document.querySelectorAll('.reveal').forEach(e=>e.classList.add('visible'));
const hero=document.querySelector('.hero'), heroImage=document.querySelector('.hero-image');
if(!reduced && matchMedia('(pointer:fine)').matches){
 hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();heroImage.style.transform='scale(1.06) translate('+((e.clientX-r.left)/r.width-.5)*14+'px,'+((e.clientY-r.top)/r.height-.5)*12+'px)'});
 hero.addEventListener('pointerleave',()=>heroImage.style.transform='scale(1.03)');
}
const progress=document.querySelector('.progress');
let progressPending=false;
function updateProgress(){progressPending=false;const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.max(0,Math.min(100,scrollY/max*100)):0)+'%'}
function scheduleProgress(){if(!progressPending){progressPending=true;requestAnimationFrame(updateProgress)}}
addEventListener('scroll',scheduleProgress,{passive:true});addEventListener('resize',scheduleProgress);updateProgress();
const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.navlinks');
function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu')}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
document.addEventListener('pointerdown',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false)});
const header=document.querySelector('#site-header');
function syncHeader(){document.documentElement.style.setProperty('--header-height',header.offsetHeight+'px');if(typeof scheduleJourney==='function')scheduleJourney()}
if('ResizeObserver' in window)new ResizeObserver(syncHeader).observe(header);
else addEventListener('resize',syncHeader);

const products=[...document.querySelectorAll('.product')], saved=new Set(), detail=document.querySelector('#detail'), favDialog=document.querySelector('#saved');
let current;
function renderSaved(){document.querySelector('#fav-count').textContent=saved.size;products.forEach(p=>{const b=p.querySelector('.heart');const active=saved.has(p);b.setAttribute('aria-pressed',String(active));b.textContent=active?'♥':'♡'});document.querySelector('#detail-save').textContent=saved.has(current)?'Remove from favourites':'Save to favourites';const list=document.querySelector('#saved-list');list.replaceChildren();if(!saved.size){list.textContent='Save pieces you love by selecting the heart.';return;}saved.forEach(p=>{const row=document.createElement('div');row.className='saved-item';const label=document.createElement('span');label.textContent=p.dataset.name+' · '+p.dataset.price;const remove=document.createElement('button');remove.textContent='Remove';remove.addEventListener('click',()=>toggle(p));row.append(label,remove);list.append(row)})}
function toggle(p){saved.has(p)?saved.delete(p):saved.add(p);renderSaved()}
const dialogOpeners=new WeakMap();
function openDialog(dialog,trigger){if(dialog.open)return;dialogOpeners.set(dialog,trigger);dialog.showModal()}

products.forEach(p=>{p.querySelector('.heart').addEventListener('click',()=>toggle(p));p.querySelector('.product-image').addEventListener('click',()=>{current=p;document.querySelector('#detail-name').textContent=p.dataset.name;document.querySelector('#detail-price').textContent=p.dataset.price;document.querySelector('#detail-type').textContent=p.dataset.type;document.querySelector('.detail-image').style.setProperty('--pos',p.dataset.pos);renderSaved();openDialog(detail,p.querySelector('.product-image'))})});
document.querySelector('#detail-save').addEventListener('click',()=>{if(current)toggle(current)});
document.querySelector('#favorites').addEventListener('click',()=>{renderSaved();openDialog(favDialog,document.querySelector('#favorites'))});
[detail,favDialog].forEach(d=>{d.addEventListener('close',()=>dialogOpeners.get(d)?.focus());d.querySelector('.close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});

// Collection filters, available from both the collection bar and the catalogue.
const filterButtons=[...document.querySelectorAll('[data-filter]')];
const grid=document.querySelector('.products');
function filterCollection(type){
 let count=0;
 products.forEach(p=>{
  const show=type==='All'||p.dataset.type===type;
  p.hidden=!show;
  if(show){count++;p.classList.add('visible')}
 });
 grid.classList.toggle('filtered',type!=='All');
 filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===type)));
 document.querySelector('#product-count').textContent=count+' '+(count===1?'piece':'pieces');
 if(!reduced && grid.animate)grid.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:350,easing:'ease-out'});
}
filterButtons.forEach(b=>b.addEventListener('click',()=>filterCollection(b.dataset.filter)));
document.querySelectorAll('[data-quick-filter]').forEach(a=>a.addEventListener('click',()=>filterCollection(a.dataset.quickFilter)));
products.forEach(p=>{p.classList.add('visible');const h=p.querySelector('.heart');h.addEventListener('click',()=>{if(!reduced){h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop')}})});

// Light Atelier — the cursor or slider controls the illuminated area.
const lightStage=document.querySelector('#light-stage');
const lightSlider=document.querySelector('#light-position');
function setLight(x,y=50){
 const cx=Math.max(0,Math.min(100,x)),cy=Math.max(0,Math.min(100,y));
 lightStage.style.setProperty('--lx',cx+'%');
 lightStage.style.setProperty('--ly',cy+'%');
 lightSlider.value=Math.round(cx);
}
function pointLight(e){
 const r=lightStage.getBoundingClientRect();
 if(r.width&&r.height)setLight((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);
}
lightStage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons===1)pointLight(e)});
lightStage.addEventListener('pointerdown',pointLight);
lightSlider.addEventListener('input',()=>setLight(Number(lightSlider.value)));
document.querySelector('#light-reset').addEventListener('click',()=>setLight(50));

// V3: snap carousel. Buttons, keyboard and touch all use the same track.
const track=document.querySelector('#collection-track');
const prev=document.querySelector('#carousel-prev'),next=document.querySelector('#carousel-next');
const carouselProgress=document.querySelector('#carousel-progress');
function updateCarousel(){
 const max=Math.max(0,track.scrollWidth-track.clientWidth);
 const offset=Math.max(0,Math.min(max,track.scrollLeft));
 const fraction=max?offset/max:0;
 const width=track.scrollWidth?Math.min(100,track.clientWidth/track.scrollWidth*100):100;
 carouselProgress.style.width=width+'%';
 carouselProgress.style.left=(100-width)*fraction+'%';
 prev.disabled=offset<=2;next.disabled=offset>=max-2;
}
function advanceCarousel(dir){
 const item=products.find(p=>!p.hidden);
 if(item)track.scrollBy({left:dir*(item.getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap||'0')),behavior:reduced?'instant':'smooth'});
}
prev.addEventListener('click',()=>advanceCarousel(-1));
next.addEventListener('click',()=>advanceCarousel(1));
track.addEventListener('scroll',updateCarousel,{passive:true});
track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advanceCarousel(e.key==='ArrowLeft'?-1:1)}});
filterButtons.forEach(b=>b.addEventListener('click',()=>{track.scrollLeft=0;requestAnimationFrame(updateCarousel)}));
document.querySelectorAll('[data-quick-filter]').forEach(a=>a.addEventListener('click',()=>{track.scrollLeft=0;requestAnimationFrame(updateCarousel)}));
if('ResizeObserver' in window)new ResizeObserver(updateCarousel).observe(track);else addEventListener('resize',updateCarousel);
updateCarousel();

// V3: scroll-driven three-chapter story. Direct navigation remains available.
const journey=document.querySelector('#journey'), sticky=journey.querySelector('.journey-sticky');
const chapters=[
 {heading:'Born from ',em:'nature.',desc:'An emerald captures the depth and quiet energy of the natural world.'},
 {heading:'Shaped by ',em:'human hands.',desc:'The setting is imagined as a conversation between precise geometry and the patient work of a jeweller.'},
 {heading:'Made to ',em:'be yours.',desc:'The final piece belongs not to a display case, but to the moments you choose to remember.'}
];
const journeyImages=[...journey.querySelectorAll('.journey-img')], chapterButtons=[...journey.querySelectorAll('[data-chapter]')];
const chapterHeading=document.querySelector('#journey-heading'),chapterDescription=document.querySelector('#journey-description'),journeyProgress=document.querySelector('#journey-progress');
let activeChapter=0,scrollQueued=false;
function changeChapter(index){
 if(index===activeChapter)return;
 activeChapter=index;
 journeyImages.forEach((im,i)=>{im.classList.toggle('active',i===index);im.setAttribute('aria-hidden',String(i!==index))});
 chapterButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 const c=chapters[index], em=document.createElement('em');em.textContent=c.em;
 chapterHeading.replaceChildren(document.createTextNode(c.heading),em);chapterDescription.textContent=c.desc;
 if(!reduced){const ch=journey.querySelector('.journey-chapter');ch.classList.remove('changed');void ch.offsetWidth;ch.classList.add('changed')}
}
function updateJourney(){
 scrollQueued=false;
 if(reduced)return;
 const top=journey.getBoundingClientRect().top,stickyTop=parseFloat(getComputedStyle(sticky).top)||0;
 const range=Math.max(1,journey.offsetHeight-sticky.offsetHeight);
 const progress=Math.max(0,Math.min(1,(stickyTop-top)/range));
 changeChapter(Math.min(2,Math.floor(progress*3)));
 journeyProgress.style.width=progress*100+'%';
}
function scheduleJourney(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateJourney)}}
addEventListener('scroll',scheduleJourney,{passive:true});addEventListener('resize',scheduleJourney);scheduleJourney();syncHeader();
chapterButtons.forEach((b,i)=>b.addEventListener('click',()=>{
 if(reduced){changeChapter(i);return;}
 const stickyTop=parseFloat(getComputedStyle(sticky).top)||0;
 const top=journey.getBoundingClientRect().top+scrollY-stickyTop;
 const range=Math.max(0,journey.offsetHeight-sticky.offsetHeight);
 scrollTo({top:top+range*((i+.5)/3),behavior:'smooth'});
}));

// Custom desktop cursor and magnetic calls to action, opt-out via reduced motion.
if(!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 const cursor=document.querySelector('.custom-cursor');
 let x=-100,y=-100,queued=false;
 addEventListener('pointermove',e=>{
   x=e.clientX;y=e.clientY;
   if(!queued){queued=true;requestAnimationFrame(()=>{
    queued=false;cursor.style.left=x+'px';cursor.style.top=y+'px';cursor.style.transform='translate(-50%,-50%)';cursor.classList.add('visible');
   })}
   const target=e.target instanceof Element?e.target:null;
   cursor.classList.toggle('active',!!target?.closest('button,a,input'));
   cursor.style.opacity=target?.closest('#ring-canvas,input')?'0':'1';
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>cursor.classList.remove('visible'));
 document.querySelectorAll('.magnetic').forEach(b=>{
   b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.12)+'px,'+((e.clientY-r.top-r.height/2)*.18)+'px)'});
   b.addEventListener('pointerleave',()=>b.style.transform='');
 });
}
