'use strict';
function focusMode(item){return item.mode==='work'?'work':'study'}
function focusTotals(sessions,today){
  const totals={study:0,work:0,count:0};
  for(const item of sessions)if(item.date===today){totals[focusMode(item)]+=item.minutes;totals.count++}
  return totals;
}
function defaultTask(mode){return mode==='work'?'Deep work':'Study'}
function focusBusy(timer){return !!timer.end||!!timer.break||timer.remaining!==timer.duration*60}
function changeMode(timer,mode){
  if(focusBusy(timer)||focusMode(timer)===mode)return false;
  const duration=mode==='work'?50:25;
  Object.assign(timer,{mode,duration,remaining:duration*60,task:defaultTask(mode)});
  return true;
}
function restoreFocus(timer){
  timer.duration=timer.previous||25;timer.remaining=timer.duration*60;timer.end=null;
  timer.task=timer.previousTask||defaultTask(focusMode(timer));timer.break=false;
  delete timer.previous;delete timer.previousTask;
}
function finishFocus(data,date){
  const timer=data.timer;
  if(!timer.end)return;
  if(timer.break){restoreFocus(timer);return}
  data.sessions.push({date,minutes:timer.duration,task:timer.task,mode:focusMode(timer)});
  timer.end=null;timer.remaining=timer.duration*60;
}
if(typeof module!=='undefined')module.exports={changeMode,focusTotals,finishFocus};
else Object.assign(ja,{
 'Focus':'集中','Focus today':'今日の集中','Focus minutes':'集中時間（分）','Focus time':'集中時間',
 'Start work':'仕事開始','Start study':'勉強開始','Session goal':'セッションの目標',
 'What are you focusing on?':'何に集中しますか？','Sessions':'セッション','Break':'休憩',
 'Reset this session?':'このセッションをリセットしますか？','Focus timer':'集中タイマー',
 'Study minutes':'集中時間（分）','Focus session':'集中セッション','Minutes studied':'集中時間（分）'
});
function modeTitle(item){return t(focusMode(item)==='work'?'Work':'Study')}
function sessionPage(today){
  const timer=state.timer,mode=focusMode(timer),busy=focusBusy(timer),totals=focusTotals(state.sessions,today);
  const tr=x=>esc(t(x)), disabled=busy?'disabled':'', goal=timer.task===defaultTask(mode)?'':timer.task;
  const history=state.sessions.slice(-30).reverse().map(s=>
    '<div class="history-row"><div><small class="type-'+focusMode(s)+'">'+esc(modeTitle(s))+' · '+esc(s.date)+'</small><br><b>'+tr(s.task)+'</b></div><b>'+s.minutes+'m</b></div>').join('');
  const modes=['study','work'].map(m=>'<button data-action="mode" data-mode="'+m+'" aria-pressed="'+(mode===m)+'" '+disabled+'>'+tr(m==='work'?'Work':'Study')+'</button>').join('');
  const presets=[15,25,50,90].map(n=>'<button data-action="minutes" data-length="'+n+'" aria-pressed="'+(!timer.break&&timer.duration===n)+'" '+disabled+'>'+n+'m</button>').join('');
  const action=timer.end?'Pause':timer.remaining<timer.duration*60?'Resume':timer.break?'Resume':mode==='work'?'Start work':'Start study';
  return '<div class="session '+(timer.break?'resting':mode)+'">'+
    '<div class="focus-head"><h1>'+tr('Focus')+'</h1><button data-action="zen">⛶ &nbsp;'+tr('Zen mode')+'</button></div>'+
    '<section class="dial-card"><div class="timer-glass"><div class="mode-switch">'+modes+'</div>'+
    (busy?'<div class="goal-label">'+tr(timer.task)+'</div>':'<input id="goal" maxlength="100" aria-label="'+tr('Session goal')+'" value="'+esc(goal)+'" placeholder="'+tr('What are you focusing on?')+'">')+
    '<div class="dial" id="dial"><div><small>'+esc(timer.break?t('Break'):modeTitle(timer))+'</small><strong id="mainTimer" role="timer"></strong><span id="dialStatus"></span></div></div>'+
    '<div class="lengths">'+presets+'<button data-action="custom" '+disabled+' aria-pressed="'+(!timer.break&&![15,25,50,90].includes(timer.duration))+'">'+tr('Custom')+'</button></div>'+
    '<div class="launch-row"><button data-action="resetTimer" aria-label="'+tr('Reset timer')+'" title="'+tr('Reset timer')+'">↺</button><button data-action="focusToggle">'+(timer.end?'Ⅱ':'▶')+' &nbsp;'+tr(action)+'</button><button data-action="musicToggle" aria-label="'+tr('Music')+'" id="sessionMusic">♫</button></div>'+
    '<button class="take-five" data-action="break" '+disabled+'>'+tr('5 min break')+'</button></div></section>'+
    '<div class="focus-head"><h2>'+tr('Focus today')+'</h2><span>'+totals.count+' · '+tr('Sessions')+'</span></div>'+
    '<div class="split-total"><div class="type-study">'+tr('Study')+' <b>'+totals.study+'m</b></div><div class="type-work">'+tr('Work')+' <b>'+totals.work+'m</b></div></div>'+
    '<section class="panel"><h2>'+tr('Session history')+'</h2>'+(history||'<p class="muted">'+tr('No sessions yet.')+'</p>')+'</section></div>';
}
function sessionAction(button){
  const timer=state.timer,action=button.dataset.action;
  if(action==='mode'){
    if(changeMode(timer,button.dataset.mode)){save();render()}
  }else if(action==='minutes'){
    if(!canChange())return;
    timer.duration=Number(button.dataset.length);timer.remaining=timer.duration*60;save();render();
  }else $(action).click();
}
function syncSession(seconds){
  const timer=state.timer;
  const zen=$('zenDialog');
  if(zen.dataset.mode!==focusMode(timer))zen.dataset.mode=focusMode(timer);
  $('sideMode').textContent=timer.break?t('Break'):modeTitle(timer);
  if(!$('dial'))return;
  $('dial').style.setProperty('--sweep',seconds/(timer.duration*60)*360+'deg');
  $('dialStatus').textContent=t(timer.end?'Running':seconds<timer.duration*60?'Paused':'Ready')+' · '+timer.duration+'m';
  $('sessionMusic').setAttribute('aria-pressed',String(!$('audio').paused));
}
