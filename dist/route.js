(()=>{
  const landing=$('landing'), dashboard=$('dashboard');
  const title=document.title;
  let active=false;
  function route(){
    const match=/^#app\/(today|planner|focus|sleep|progress)$/.exec(location.hash);
    const next=!!match;
    if(!next&&!active)return;
    $('inkStyle').media=next?'not all':'all';
    $('appStyle').media=next?'all':'not all';
    landing.hidden=next;
    dashboard.hidden=!next;
    document.title=next?'IKIRU — Brand New Day':title;
    if(next){
      if(!active){
        const lang=$('lang').textContent==='EN'?'ja':'en';
        if(state.lang!==lang){state.lang=lang;save()}
      }
      switchPage(match[1]);
      dashboard.querySelector('.emblem').focus({preventScroll:true});
    }else{
      document.body.classList.remove('in-session');
      dispatchEvent(new CustomEvent('landing-return',{detail:state.lang}));
      const section=['#focus','#consistency'].includes(location.hash)?location.hash:'#discipline';
      document.querySelector(section).scrollIntoView({behavior:'instant'});
      landing.querySelector('.open').focus({preventScroll:true});
    }
    active=next;
  }
  addEventListener('hashchange',route);
  route();
})();
