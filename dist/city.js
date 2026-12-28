(() => {
  const stage=document.createElement('div');
  stage.className='city-stage';stage.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');
  stage.append(canvas);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const zen=document.getElementById('zenDialog');
  let engine,failed=false,busy=false,visible=false,frame=0,last=0,host;
  let enabled=true,home3D=true,zen3D=false;
  try{
    home3D=localStorage.getItem('ikiru.3d')!=='off';
    zen3D=localStorage.getItem('ikiru.zenCity')==='on';
  }catch{}
  const control=document.createElement('button');
  control.className='scene-toggle';control.type='button';
  function label(){
    const jp=document.documentElement.lang==='ja';
    control.textContent=zen.open?(enabled?(jp?'写真に戻す':'Show photo'):(jp?'3Dの街':'3D skyline')):enabled?(jp?'2D に切替':'View 2D'):(jp?'3D に切替':'View 3D');
    control.setAttribute('aria-pressed',String(enabled));
  }
  function stop(){cancelAnimationFrame(frame);frame=0}
  function run(time){
    if(document.hidden||!visible||!enabled||!engine||!host)return;
    if(time-last>=1000/engine.fps){engine.draw(time,false);last=time}
    frame=requestAnimationFrame(run);
  }
  function refresh(){
    stop();
    if(!host||!enabled||!engine||!visible||document.hidden)return;
    const r=host.getBoundingClientRect();
    engine.resize(r.width,r.height);
    const pct=dayStats(dateKey()).pct;
    engine.light(pct,host===zen||document.body.dataset.sky==='night'?1:0);
    engine.draw(performance.now(),reduce.matches);stage.classList.add('ready');
    if(!reduce.matches)frame=requestAnimationFrame(run);
  }
  function fallback(){
    stop();failed=true;stage.remove();control.remove();engine?.dispose();engine=null;
  }
  async function load(){
    if(busy||engine||failed||!enabled||!visible)return;
    busy=true;
    try{
      const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
      const mod=await import('./skyline.js');
      engine=mod.skyline(canvas,gl);refresh();
    }catch(e){console.warn('Using illustrated skyline',e);fallback()}
    finally{busy=false}
  }
  const size=new ResizeObserver(refresh);
  const viewport=new IntersectionObserver(([entry])=>{
    if(entry.target!==host)return;
    visible=entry.isIntersecting;
    if(visible)load();refresh();
  });
  function pointer(e){
    if(!engine||!enabled||reduce.matches)return;
    const rect=host.getBoundingClientRect();
    engine.point(2*(e.clientX-rect.left)/rect.width-1,2*(e.clientY-rect.top)/rect.height-1);
  }
  function reset(){engine?.point(0,0)}
  function mount(){
    if(failed)return;
    const next=zen.open?zen:document.querySelector('.hero');
    enabled=zen.open?zen3D:home3D;label();
    if(next===host){refresh();return}
    stop();size.disconnect();viewport.disconnect();
    host?.removeEventListener('pointermove',pointer);host?.removeEventListener('pointerleave',reset);
    stage.remove();control.remove();host=next;visible=false;reset();
    if(!host)return;
    host.prepend(stage);host.append(control);stage.hidden=!enabled;
    host.addEventListener('pointermove',pointer,{passive:true});
    host.addEventListener('pointerleave',reset);
    size.observe(host);viewport.observe(host);
  }
  control.onclick=()=>{
    enabled=!enabled;stage.hidden=!enabled;label();
    if(zen.open)zen3D=enabled;else home3D=enabled;
    try{localStorage.setItem(zen.open?'ikiru.zenCity':'ikiru.3d',enabled?'on':'off')}catch{}
    if(enabled)load();refresh();
  };
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();stage.classList.remove('ready')});
  canvas.addEventListener('webglcontextrestored',refresh);
  new MutationObserver(mount).observe(document.getElementById('view'),{childList:true});
  new MutationObserver(mount).observe(zen,{attributes:true,attributeFilter:['open']});
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-sky']});
  reduce.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',e=>{stop();if(!e.persisted)fallback()});
  window.addEventListener('pageshow',refresh);
  mount();
})();
