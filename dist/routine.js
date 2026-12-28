// Pure calendar and timer rules. Local dates are sortable ISO calendar keys.
function applies(b, date) {
  return b.repeat ? (!b.from || b.from <= date) && (!b.until || date < b.until) : b.date === date;
}
function collision(a,b) {
  if(a.end<=b.start || b.end<=a.start) return false;
  if(!a.repeat) return applies(b,a.date);
  if(!b.repeat) return applies(a,b.date);
  return (a.from||'') < (b.until||'9999-12-31') && (b.from||'') < (a.until||'9999-12-31');
}
function revise(blocks,old,next,date) {
  const list=blocks.filter(b=>b!==old);
  if(old?.repeat && (!old.from || old.from<date)) list.push({...old,until:date});
  if(next) list.push({...next,from:date,until:old?.until});
  return list;
}
function pointsFor(data,today){
  return Object.entries(data.checks).reduce((sum,[date,ids])=>sum+(date<=today?
    new Set(ids.filter(id=>data.blocks.some(b=>b.id===id&&applies(b,date)))).size*10:0),0)
    +data.sessions.filter(s=>s.date<=today).length*20;
}
function launch(timer,task,now){
  if(timer.end || (timer.remaining<timer.duration*60 && (timer.task!==task||timer.break)))return false;
  timer.task=task;timer.break=false;timer.end=now+timer.remaining*1000;return true;
}
function persist(data,storage,k){
  try{storage.setItem(k,JSON.stringify(data));return true}catch{return false}
}
if(typeof module!=='undefined')module.exports={applies,collision,revise,pointsFor,launch,persist};
