// Lightweight contract test for the browser interaction script (Node.js).
// It checks events on a synthetic DOM, not real browser layout or paint.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','script.js'),'utf8');
class Element {
 constructor(id){this.id=id;this.style={setProperty(k,v){this[k]=v}};this.listeners={};this.children=[];this.attrs={};this.dataset={};this.hidden=false;this.open=false;this.offsetHeight=100;this.scrollLeft=0;this.scrollWidth=1000;this.clientWidth=600;this.width=260;this.top=0;this._text='';this.classes=new Set();this.classList={add:(...k)=>k.forEach(v=>this.classes.add(v)),remove:(...k)=>k.forEach(v=>this.classes.delete(v)),contains:k=>this.classes.has(k),toggle:(k,force)=>{const on=force===undefined?!this.classes.has(k):force;if(on)this.classes.add(k);else this.classes.delete(k);return on}}}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 emit(k,e={}){for(const f of this.listeners[k]||[])f({target:this,key:'',preventDefault(){},...e})}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 getBoundingClientRect(){return {left:0,right:this.width,top:this.top,bottom:this.top+this.offsetHeight,width:this.width,height:this.offsetHeight}}
 get textContent(){return this.children.length?this.children.map(x=>x.textContent).join(''):this._text}
 set textContent(v){this._text=String(v);this.children=[]}
 replaceChildren(...c){this.children=c;this._text=''}
 append(...c){this.children.push(...c)}
 focus(){this.focused=true}
 showModal(){this.open=true}
 close(){this.open=false;this.emit('close')}
 contains(el){return this===el||this.children.includes(el)}
 scrollBy(v){this.scrollLeft=Math.max(0,Math.min(this.scrollWidth-this.clientWidth,this.scrollLeft+v.left));this.emit('scroll')}
 querySelector(k){return this.selectors?.[k]||null}
 querySelectorAll(k){return this.groups?.[k]||[]}
 animate(){return {cancel(){}}}
}
const map=new Map();const get=id=>{if(!map.has(id))map.set(id,new Element(id));return map.get(id)};
const types=['Rings','Necklaces','Earrings','Bracelets'];
const products=types.map((type,i)=>{const p=new Element(type);p.dataset={type,name:'Product '+i,price:'₹'+i,pos:'0% 0%'};p.selectors={'.heart':new Element('heart'+i),'.product-image':new Element('image'+i)};return p});
const filters=['All',...types].map(type=>Object.assign(new Element(type),{dataset:{filter:type}}));
const quick=types.map(type=>Object.assign(new Element(type),{dataset:{quickFilter:type}}));
const chapterButtons=[0,1,2].map(i=>Object.assign(new Element('chapter'+i),{dataset:{chapter:i}}));
const chapterImages=[0,1,2].map(i=>new Element('chapterImg'+i));
const journey=get('#journey'),sticky=new Element('sticky');journey.offsetHeight=1600;journey.top=100;sticky.offsetHeight=600;journey.selectors={'.journey-sticky':sticky,'.journey-chapter':new Element('chapter')};journey.groups={'.journey-img':chapterImages,'[data-chapter]':chapterButtons};
const track=get('#collection-track');track.scrollWidth=1000;track.clientWidth=600;
const nav=get('.navlinks');nav.groups={'a':[new Element('navLink')]};
for(const id of ['#detail','#saved'])get(id).selectors={'.close':new Element(id+'close')};
const doc=new Element('document'),root=new Element('html');root.scrollHeight=3000;
const groups={'.product':products,'[data-filter]':filters,'[data-quick-filter]':quick,'.reveal':products};
doc.querySelector=get;doc.querySelectorAll=k=>groups[k]||[];doc.documentElement=root;doc.createElement=tag=>new Element(tag);doc.createTextNode=text=>Object.assign(new Element('text'),{textContent:text});
const events=new Element('window');let lastScroll=null;const frames=[];
const ctx={document:doc,window:{},Element,matchMedia:q=>({matches:q.includes('reduced-motion')?false:false}),innerHeight:800,scrollY:0,addEventListener:(...a)=>events.addEventListener(...a),requestAnimationFrame:f=>{frames.push(f);return frames.length},getComputedStyle:e=>({gap:'20px',top:'100px'}),scrollTo:obj=>lastScroll=obj,console};
vm.createContext(ctx);vm.runInContext(source,ctx);
function flush(){while(frames.length)frames.shift()()}
function check(name,f){f();console.log('PASS '+name)}
flush();
check('mobile navigation toggles and Escape restores focus',()=>{get('.menu-toggle').emit('click');assert.equal(get('.menu-toggle').getAttribute('aria-expanded'),'true');doc.emit('keydown',{key:'Escape'});assert.equal(get('.menu-toggle').getAttribute('aria-expanded'),'false');assert(get('.menu-toggle').focused)});
check('every category filter and All',()=>{for(const b of filters){b.emit('click');flush();const expected=b.dataset.filter==='All'?4:1;assert.equal(products.filter(p=>!p.hidden).length,expected);assert.equal(get('#product-count').textContent,expected+' '+(expected===1?'piece':'pieces'));assert.equal(b.getAttribute('aria-pressed'),'true')}filters[0].emit('click');flush()});
check('collection rail chooses matching category',()=>{quick[2].emit('click');flush();assert.equal(products.filter(p=>!p.hidden)[0].dataset.type,'Earrings');filters[0].emit('click');flush()});
check('product detail opens with correct name and returns focus',()=>{const img=products[1].querySelector('.product-image');img.emit('click');assert.equal(get('#detail').open,true);assert.equal(get('#detail-name').textContent,'Product 1');get('#detail').querySelector('.close').emit('click');assert(img.focused)});
check('favourites toggle, list, and remove',()=>{products[0].querySelector('.heart').emit('click');assert.equal(get('#fav-count').textContent,'1');get('#favorites').emit('click');assert(get('#saved').open);const row=get('#saved-list').children[0];assert(row.children[0].textContent.includes('Product 0'));row.children[1].emit('click');assert.equal(get('#fav-count').textContent,'0');assert(get('#saved-list').textContent.includes('Save pieces'));get('#saved').querySelector('.close').emit('click');assert(get('#favorites').focused)});
check('carousel next, previous, boundaries',()=>{track.scrollLeft=0;track.emit('scroll');assert(get('#carousel-prev').disabled);get('#carousel-next').emit('click');assert(track.scrollLeft>0);get('#carousel-next').emit('click');assert(get('#carousel-next').disabled);get('#carousel-prev').emit('click');assert(track.scrollLeft<400)});
check('Light Atelier slider, clamping and reset',()=>{const input=get('#light-position');input.value=75;input.emit('input');assert.equal(get('#light-stage').style['--lx'],'75%');input.value=150;input.emit('input');assert.equal(get('#light-stage').style['--lx'],'100%');get('#light-reset').emit('click');assert.equal(input.value,50)});
check('story switches from Stone to Craft to Wear',()=>{journey.top=-350;events.emit('scroll');flush();assert.equal(chapterButtons[1].getAttribute('aria-pressed'),'true');journey.top=-800;events.emit('scroll');flush();assert.equal(chapterButtons[2].getAttribute('aria-pressed'),'true');assert.equal(chapterImages[1].getAttribute('aria-hidden'),'true');chapterButtons[0].emit('click');assert(lastScroll&&Number.isFinite(lastScroll.top))});
console.log('All 8 synthetic-DOM interaction checks passed.');
