const find=s=>document.querySelector(s),links=[...document.querySelectorAll('nav a')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let jp=false,still=reduced.matches,paint,pending=false;
try{
 jp=JSON.parse(localStorage.getItem('ikiru.newday.v1'))?.lang==='ja';
 still=still||localStorage.getItem('ikiru.motion')==='off';
}catch{}
function draw(){
 pending=false;
 const offsets=links.map(a=>find(a.hash).offsetTop);
 const i=scrollY<offsets[1]?0:1;
 const t=Math.max(0,Math.min(2,i+(scrollY-offsets[i])/(offsets[i+1]-offsets[i])));
 const current=Math.round(t);
 links.forEach((a,n)=>n===current?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
 find('#next').href=links[(current+1)%3].hash;
 find('#next').firstChild.textContent=current===2?'↑  ':'↓  ';
 find('#next span').textContent=current===2?(jp?'最初へ':'Top'):(jp?'スクロール':'Scroll');
 const progress=still?current:t;
 find('.art').style.opacity=String(Math.max(0,1-progress*1.35));
 paint?.(progress);
}
function queue(){if(!pending){pending=true;requestAnimationFrame(draw)}}
function options(){
 document.documentElement.lang=jp?'ja':'en';
 document.documentElement.classList.toggle('still',still);
 document.querySelectorAll('[data-ja]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=jp?el.dataset.ja:el.dataset.en});
 document.querySelectorAll('a[href^="app.html"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('lang',jp?'ja':'en');a.href='app.html'+u.search+u.hash});
 find('#lang').textContent=jp?'EN':'日本語';
 find('#motion').textContent=jp?(still?'動き オフ':'動き オン'):(still?'Motion off':'Motion on');
 find('#motion').setAttribute('aria-pressed',String(!still));queue();
}
find('#lang').onclick=()=>{jp=!jp;options()};
find('#motion').onclick=()=>{still=!still;try{localStorage.setItem('ikiru.motion',still?'off':'on')}catch{}options()};
reduced.onchange=e=>{still=e.matches;options()};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('pageshow',queue);
options();
import('./blade.js').then(m=>{paint=m.katana(find('canvas'));queue()}).catch(()=>find('canvas').remove());
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
