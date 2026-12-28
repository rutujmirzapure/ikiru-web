// One local calendar day per square. Weeks start on Monday.
function activityDays(today,move,stats){
  const start=move(today,-364), offset=(new Date(start+'T12:00:00').getDay()+6)%7;
  const days=Array.from({length:365},(_,i)=>{
    const date=move(start,i), n=stats(date).n;
    return {date,n,level:Math.min(4,n)};
  });
  return {days,offset,total:days.reduce((sum,d)=>sum+d.n,0)};
}
function showActivity(today){
  const root=document.getElementById('activity'), jp=state.lang==='ja';
  const {days,offset,total}=activityDays(today,shift,dayStats);
  const format=new Intl.DateTimeFormat(jp?'ja-JP':'en-US',{month:'short',day:'numeric',year:'numeric'});
  const month=new Intl.DateTimeFormat(jp?'ja-JP':'en-US',{month:'short'});
  const count=n=>jp?n+'件完了':n+' block'+(n===1?'':'s')+' completed';
  const labels=days.map(({date,n})=>format.format(new Date(date+'T12:00:00'))+' · '+count(n));
  const weekdays=jp?['月','水','金']:['Mon','Wed','Fri'];
  let months='',last=-4;
  const cells=days.map(({date,level},i)=>{
    const col=Math.floor((offset+i)/7), row=(offset+i)%7;
    if(date.endsWith('-01')&&col-last>=3&&col<=50){
      months+='<span style="grid-column:'+ (col+1) +';grid-row:1">'+month.format(new Date(date+'T12:00:00'))+'</span>';last=col;
    }
    return '<button type="button" class="sq l'+level+'" style="grid-column:'+(col+1)+';grid-row:'+(row+2)+'" aria-label="'+labels[i]+'" tabindex="'+(i===364?0:-1)+'"></button>';
  }).join('');
  root.innerHTML='<header><h2>'+(jp?'活動記録':'Routine activity')+'</h2><span>'+count(total)+(jp?' • 過去365日':' · Last 365 days')+'</span></header>'+
    '<div class="calendar"><div class="weekdays">'+weekdays.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="scrollweeks"><div class="squares">'+months+cells+'</div></div></div>'+
    '<footer><output></output><div class="levels">'+(jp?'少':'Less')+[0,1,2,3,4].map(i=>'<i class="sq l'+i+'"></i>').join('')+(jp?'多':'More')+'</div></footer>';
  const scroller=root.querySelector('.scrollweeks'),buttons=[...root.querySelectorAll('button')],output=root.querySelector('output');
  let selected=364;
  function select(i){
    buttons[selected].tabIndex=-1;buttons[selected].removeAttribute('aria-current');
    selected=i;buttons[i].tabIndex=0;buttons[i].setAttribute('aria-current','true');output.textContent=labels[i];
  }
  buttons.forEach((b,i)=>{
    b.onclick=b.onfocus=()=>select(i);
    b.onpointerenter=e=>{if(e.pointerType==='mouse')output.textContent=labels[i]};
    b.onkeydown=e=>{
      const target={ArrowLeft:i-7,ArrowRight:i+7,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:364}[e.key];
      if(Number.isInteger(target)){e.preventDefault();buttons[Math.max(0,Math.min(364,target))].focus()}
    };
  });
  scroller.onpointerleave=()=>output.textContent=labels[selected];
  select(364);scroller.scrollLeft=scroller.scrollWidth;
}
if(typeof module!=='undefined')module.exports={activityDays};
