'use strict';
const nightText=(en,jp)=>state.lang==='ja'?jp:en;
function nightLength(bed,wake){return (mins(wake)-mins(bed)+1440)%1440}
function nightDuration(n){
  const h=Math.floor(n/60), m=n%60;
  return nightText(h+'h'+(m?' '+m+'m':''),h+'時間'+(m?m+'分':''));
}
function planBed(wake,goal){
  const n=(mins(wake)-goal+1440)%1440;
  return [Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function sleepPlan(){
  const p=state.sleepPlan;
  return p && Number.isInteger(p.goal)&&p.goal>=60&&p.goal<=960&&/^([01]\d|2[0-3]):[0-5]\d$/.test(p.wake)?p:{goal:480,wake:'07:00'}
}
function nightDate(d,short=false){
  return new Intl.DateTimeFormat(nightText('en-GB','ja-JP'),short?{weekday:'short'}:{day:'numeric',month:'short',year:'numeric'}).format(new Date(d+'T12:00:00'))
}
function sleepView(today){
  const tr=nightText, {goal,wake}=sleepPlan(), bed=planBed(wake,goal);
  const rows=[...state.sleep].sort((a,b)=>b.date.localeCompare(a.date)),last=rows[0];
  const week=Array.from({length:7},(_,i)=>{
    const date=shift(today,i-6);
    return {date,n:rows.find(r=>r.date===date)?.minutes}
  });
  const logged=week.filter(x=>x.n), total=logged.length, met=logged.filter(x=>x.n>=goal).length;
  const avg=total?Math.round(logged.reduce((sum,x)=>sum+x.n,0)/total):0;
  const scale=Math.max(goal,...logged.map(x=>x.n))*1.15;
  const stat=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`;
  return `<div class="night">
    <header><h1>${t('Sleep')}</h1><button class="primary" data-action="logSleep">＋ ${t('Log sleep')}</button></header>
    <section class="panel moonrise">
      <small>${last?tr('Latest log','最新の記録')+' · '+nightDate(last.date):tr('Tonight’s plan','今夜の予定')}</small>
      <h2>${last?nightDuration(last.minutes):time(bed)}</h2>
      <div>${last?time(last.bed)+' → '+time(last.wake):tr('Bedtime for a ','就寝予定 · ')+time(wake)+tr(' wake-up',' 起床')}</div>
      <div class="night-caption">${last?(last.minutes>=goal?tr('Goal reached','目標達成'):nightDuration(goal-last.minutes)+tr(' below goal','不足')):tr('Log a night to see your progress.','睡眠を記録して進捗を確認しましょう。')}</div>
    </section>
    <section class="panel night-plan">
      <header><h2>${tr('Sleep schedule','睡眠スケジュール')}</h2><button data-action="planSleep">${tr('Adjust','変更')}</button></header>
      <div class="night-stats">${stat(t('Bedtime'),time(bed))}${stat(t('Wake time'),time(wake))}${stat(tr('Goal','目標'),nightDuration(goal))}</div>
    </section>
    <section class="panel">
      <header><h2>${tr('Last 7 days','過去7日間')}</h2><small>${tr(total+' of 7 logged','7日中'+total+'日記録')}</small></header>
      <div class="night-stats">${stat(tr('Average','平均'),avg?nightDuration(avg):'—')}${stat(tr('Goal met','目標達成'),total?met+' / '+total:'—')}</div>
      <div class="night-chart" style="--goal-n:${goal/scale}">
        ${week.map(({date,n})=>`<div><b>${n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'–'}</b>
          <button data-action="logSleep" data-id="${date}" aria-label="${nightDate(date)} · ${n?t('Edit')+' '+nightDuration(n):t('Log sleep')}"><i style="height:${100*(n||0)/scale}%"></i></button>
          <small>${date===today?t('Today'):nightDate(date,true)}</small></div>`).join('')}
      </div>
      <small class="night-key">${nightDuration(goal)} ${tr('goal · Select a day to log or edit','目標 · 日付を選んで記録・編集')}</small>
    </section>
    <section class="panel"><h2>${t('Sleep history')}</h2>
      ${rows.map(r=>`<div class="night-row"><div>${nightDate(r.date)}<small>${time(r.bed)} → ${time(r.wake)}</small></div><strong>${nightDuration(r.minutes)}</strong>
      <button data-action="logSleep" data-id="${esc(r.date)}">${t('Edit')}</button>
      <button data-action="deleteSleep" aria-label="${t('Delete')} ${esc(r.date)}" data-id="${esc(r.date)}">×</button></div>`).join('')||`<p>${t('No sleep recorded')}</p>`}
      <small>${t('Manual time-in-bed estimate, not measured sleep.')}</small>
    </section></div>`
}
function openNight(date){
  const tr=nightText,p=sleepPlan(),r=state.sleep.find(x=>x.date===date);
  $('sleepDate').value=date||dateKey();
  $('sleepDate').readOnly=!!r;
  $('bedTime').value=r?.bed||planBed(p.wake,p.goal);
  $('wakeTime').value=r?.wake||p.wake;
  $('sleepForm').querySelector('h2').textContent=r?tr('Edit sleep','睡眠を編集'):t('Log sleep');
  $('sleepForm').dataset.edit=r?.date||'';
  previewNight();
  $('sleepDialog').showModal()
}
function previewNight(){
  const bed=$('bedTime').value,wake=$('wakeTime').value,d=$('sleepDate').value;
  $('sleepError').textContent='';
  const n=bed&&wake&&nightLength(bed,wake);
  $('sleepEstimate').textContent=n&&d?nightDuration(n)+' · '+(bed>wake?nightText('Overnight','翌日起床'):nightText('Same day','当日起床')):'';
}
function openPlan(){
  const tr=nightText,p=sleepPlan(),dialog=$('nightPlan');
  dialog.innerHTML=`<form><div class="dialog-head"><h2>${tr('Sleep schedule','睡眠スケジュール')}</h2><button type="button" class="icon-btn" aria-label="${tr('Close','閉じる')}">×</button></div>
  <label>${t('Wake time')}<input required type="time" id="planWake" value="${p.wake}"></label>
  <label>${tr('Time in bed','目標時間')}<select id="nightGoal">${Array.from({length:61},(_,i)=>60+i*15).map(n=>`<option value="${n}" ${n===p.goal?'selected':''}>${nightDuration(n)}</option>`).join('')}</select></label>
  <output aria-live="polite"></output><button class="primary wide">${tr('Save schedule','予定を保存')}</button></form>`;
  dialog.querySelector('.icon-btn').onclick=()=>dialog.close();
  const form=dialog.querySelector('form');
  form.oninput=()=>dialog.querySelector('output').textContent=$('planWake').value?t('Bedtime')+' · '+time(planBed($('planWake').value,+$('nightGoal').value)):'';
  form.oninput();
  form.onsubmit=e=>{
    e.preventDefault();
    state.sleepPlan={goal:+$('nightGoal').value,wake:$('planWake').value};
    save();dialog.close();render();toast('Saved')
  };
  dialog.showModal()
}
function setupSleep(){
  const plan=document.createElement('dialog');
  plan.id='nightPlan';document.body.append(plan);
  $('sleepForm').oninput=previewNight;
  $('sleepForm').onsubmit=e=>{
    e.preventDefault();
    const date=$("sleepDate").value,bed=$('bedTime').value,wake=$('wakeTime').value,minutes=nightLength(bed,wake);
    if(!minutes){$('sleepError').textContent=t('End and start cannot be equal.');return}
    if(date!==$('sleepForm').dataset.edit&&state.sleep.some(r=>r.date===date)&&
       !confirm(nightText('Replace the existing log for ','記録を上書きしますか？ ')+nightDate(date)+nightText("?", "")))return;
    state.sleep=state.sleep.filter(s=>s.date!==date);
    state.sleep.push({date,bed,wake,minutes});
    save();$('sleepDialog').close();render();toast('Saved')
  }
}
