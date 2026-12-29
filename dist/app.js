'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ja={'Today':'今日','Routine':'時間割','Study':'勉強','Sleep':'睡眠','Progress':'進捗','Your momentum':'継続ポイント','Settings':'設定','FOCUS STATION':'集中ステーション','STUDY MODE':'勉強モード','Lock in.':'集中しよう。','Start focus':'集中開始','Pause':'一時停止','Resume':'再開','Reset timer':'リセット','YOUR SOUNDTRACK':'音楽','City radio':'シティラジオ','Choose your own music':'好きな音楽を選ぶ','Volume':'音量','Add your music':'音楽を追加','Every day is a new beginning.':'毎日が新しい始まり。','Activity':'活動','Start':'開始','End':'終了','Category':'種類','Repeat every day':'毎日繰り返す','Save block':'予定を保存','Your name':'名前','Language':'言語','Data stays in this browser.':'データはこのブラウザに保存されます。','Save settings':'設定を保存','Log sleep':'睡眠を記録','Wake-up date':'起床日','Bedtime':'就寝時刻','Wake time':'起床時刻','Manual time-in-bed estimate, not measured sleep.':'手動で記録した就床時間です。','Save sleep':'睡眠を保存','Deep work':'集中作業','Ready':'準備完了','Running':'集中中','Paused':'一時停止中','A BRAND NEW DAY':'新しい一日','Make today count.':'今日を大切に。','Your day is yours to write.':'自分の一日を、自分で描こう。','Daily completion':'今日の達成率','Completed blocks':'完了した予定','Study today':'今日の勉強','Your daily routine':'今日の時間割','Morning to night':'朝から夜まで','Add block':'予定を追加','No blocks for this day.':'予定はありません。','Work':'仕事','Rest':'休憩','Edit':'編集','Delete':'削除','Complete':'完了','Undo':'元に戻す','Start study':'勉強開始','Plan your day':'一日を計画','Build your own morning-to-night routine.':'朝から夜までの予定を作ろう。','Previous':'前日','Next':'翌日','Today’s plan':'今日の予定','Focus sessions':'集中セッション','Minutes studied':'勉強時間（分）','Session history':'集中履歴','No sessions yet.':'まだ記録がありません。','Start a session from your timetable or the focus station.':'時間割や集中ステーションから開始できます。','Rest well':'しっかり休もう','Latest sleep log':'最新の睡眠記録','No sleep recorded':'睡眠記録はありません','Weekly sleep':'週間の睡眠','Sleep history':'睡眠履歴','Your progress':'あなたの進捗','Last seven days':'過去7日間','Momentum points':'継続ポイント','Weekly completion':'週間達成率','Time block':'予定','Edit block':'予定を編集','End time must be after start time.':'終了時刻は開始時刻より後にしてください。','Saved':'保存しました','Focus complete!':'集中セッション完了！','Pause the current session first.':'現在のセッションを一時停止してください。','Morning routine':'朝のルーティン','Wake up':'起床','Exercise':'運動','Breakfast':'朝食','Study / deep work':'勉強・集中作業','Lunch break':'昼休み','Project work':'プロジェクト作業','Evening walk':'夕方の散歩','Dinner':'夕食','Review & reading':'振り返り・読書','Wind down':'就寝準備','End and start cannot be equal.':'開始と終了は異なる時刻にしてください。','Original lo-fi loop':'オリジナルのローファイ音楽','Choose a local audio file first.':'音楽ファイルを選択してください。','Local file':'ローカルファイル','Music could not be played.':'音楽を再生できません。','Delete this block?':'この予定を削除しますか？','Delete this sleep log?':'この記録を削除しますか？'};
const defaults=[['07:00','07:15','Wake up','routine'],['07:15','07:45','Exercise','routine'],['07:45','08:30','Breakfast','rest'],['09:00','11:00','Study / deep work','study'],['12:30','13:15','Lunch break','rest'],['14:00','17:00','Project work','work'],['18:00','18:30','Evening walk','rest'],['19:30','20:15','Dinner','rest'],['21:00','21:45','Review & reading','study'],['22:30','23:00','Wind down','sleep']].map((r,i)=>({id:'default-'+i,start:r[0],end:r[1],name:r[2],cat:r[3],repeat:true,default:true}));
const key='ikiru.newday.v1';function dateKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function shift(day,n){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)}
const fresh=()=>({name:'',lang:'en',blocks:defaults,checks:{},sessions:[],sleep:[],timer:{duration:25,remaining:1500,end:null,task:'Study',mode:'study'},volume:.5});
let state;try{state={...fresh(),...JSON.parse(localStorage.getItem(key)||'{}')}}catch{state=fresh()}
let page='today',day=dateKey(),editing=null,noticeTimer,objectUrl=null;
const categories={routine:['Routine','#facb76'],study:['Study','#68a3fc'],work:['Work','#b49cff'],rest:['Rest','#6cdbac'],sleep:['Sleep','#8497d9']};
function t(s){return state.lang==='ja'?(ja[s]||s):s}
function save(){
  let ok=false;
  try{ok=persist(state,localStorage,key)}catch{}
  $('storageError').hidden=ok;
  $('storageError').textContent=t('Changes are temporary. Export your data before leaving.');
  return ok;
}
function toast(s){if(s==='Saved'&&!$('storageError').hidden){s='Changes are temporary. Export your data before leaving.';}$('toast').textContent=t(s);$('toast').style.display='block';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').style.display='none',2500)}
function todayBlocks(d){return state.blocks.filter(b=>applies(b,d)).sort((a,b)=>a.start.localeCompare(b.start))}
function done(b,d){return (state.checks[d]||[]).includes(b.id)}
function dayStats(d){const blocks=todayBlocks(d),n=blocks.filter(b=>done(b,d)).length;return{n,total:blocks.length,pct:blocks.length?Math.round(n/blocks.length*100):0}}
function completedMinutes(d){return state.sessions.filter(s=>s.date===d).reduce((n,s)=>n+s.minutes,0)}
function time(s){const [h,m]=s.split(':').map(Number);return new Intl.DateTimeFormat(state.lang==='ja'?'ja-JP':'en-IN',{hour:'numeric',minute:'2-digit'}).format(new Date(2020,0,1,h,m))}
function niceDate(d){return new Intl.DateTimeFormat(state.lang==='ja'?'ja-JP':'en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date(d+'T12:00:00'))}
function duration(m){return Math.floor(m/60)+'h '+m%60+'m'}
function points(){return pointsFor(state,dateKey())}
function taskName(b){return b.default?t(b.name):b.name}
function taskHtml(b,d){const checked=done(b,d);return '<div class="task '+(isCurrent(b,d)?'current ':'')+(checked?'done':'')+'" style="--cat:'+categories[b.cat][1]+'"><div class="tasktime">'+esc(time(b.start))+'<small>'+esc(time(b.end))+'</small></div><div class="taskstripe"></div><div class="taskmain"><b>'+esc(taskName(b))+'</b><small>'+esc(t(categories[b.cat][0]))+(isCurrent(b,d)?' · '+t('Now'):'')+'</small></div><div class="task-actions">'+((b.cat==='study'||b.cat==='work')?'<button class="study-play" data-action="study" data-id="'+esc(b.id)+'" title="'+esc(t(b.cat==='work'?'Start work':'Start study'))+'">▶ '+esc(t(categories[b.cat][0]))+'</button>':'')+'<button class="check" '+(d>dateKey()?'disabled':'')+' data-action="check" data-id="'+esc(b.id)+'" aria-label="'+esc(t(checked?'Undo':'Complete')+' · '+taskName(b))+'">'+(checked?'✓':'')+'</button><button class="tiny" data-action="edit" data-id="'+esc(b.id)+'" aria-label="'+esc(t('Edit')+' · '+taskName(b))+'">⋯</button></div></div>'}
function timeline(d){const list=todayBlocks(d);return '<div class="timeline">'+(list.length?list.map(b=>taskHtml(b,d)).join(''):'<div class="empty">'+esc(t('No blocks for this day.'))+'</div>')+'</div>'}
function addButton(){return '<button class="primary" data-action="add">＋ '+esc(t('Add block'))+'</button>'}
function chart(vals,max,unit){return '<div class="chart">'+vals.map((v,i)=>'<div class="bar-item"><small>'+(v===null?'—':esc(v.toFixed(unit==='h'?1:0))+unit)+'</small><i style="min-height:0;height:'+(v===null?0:Math.max(2,v/max*78))+'%"></i><small>'+esc(new Intl.DateTimeFormat(state.lang==='ja'?'ja-JP':'en',{weekday:'short'}).format(new Date(shift(dateKey(),i-6)+'T12:00:00')))+'</small></div>').join('')+'</div>'}
function render(){const current=dateKey();$('sleepDate').max=current;document.documentElement.lang=state.lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$('dateLabel').textContent=niceDate(current);updateRank();$('langBtn').textContent=state.lang==='en'?'日本語':'EN';$('profileBtn').textContent=(state.name||'I').charAt(0).toUpperCase();document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false')});$('soundBtn').ariaLabel=t('Music');$('quickBtn').ariaLabel=t('Focus timer');$('profileBtn').ariaLabel=t('Settings');$('langBtn').ariaLabel=words('Switch to Japanese','英語に切り替え');let html='';
if(page==='today')html=dailyView(current);
if(page==='planner'){html='<h1 class="page-title">'+esc(t('Plan your day'))+'</h1><p class="page-sub">'+esc(t('Build your own morning-to-night routine.'))+'</p><div class="date-nav"><button class="small-btn" data-action="prev" aria-label="'+esc(t('Previous'))+'">‹</button><input type="date" id="planDate" aria-label="'+words("Routine date","日付")+'" value="'+esc(day)+'"><button class="small-btn" data-action="next" aria-label="'+esc(t('Next'))+'">›</button><button class="small-btn" data-action="now">'+esc(t('Today'))+'</button></div><div class="section-head"><div><h2>'+esc(niceDate(day))+'</h2><p>'+dayStats(day).n+'/'+dayStats(day).total+' '+esc(t('Completed blocks'))+'</p></div>'+addButton()+'</div>'+timeline(day)}
if(page==='focus')html=sessionPage(current);
if(page==='sleep')html=sleepView(current)
if(page==='progress')html=progressView(current);
document.body.classList.toggle('in-session',page==='focus');
$('view').innerHTML=html;
if($('goal'))$('goal').oninput=e=>{state.timer.task=e.target.value.trim()||defaultTask(focusMode(state.timer));save()};if(page==="progress")showActivity(current);updateTimer();document.querySelectorAll('#taskCat option').forEach(o=>o.textContent=t(categories[o.value][0]))}
function switchPage(p){if($('dashboard')&&!$('dashboard').hidden&&location.hash!=='#app/'+p)history.replaceState(null,'','#app/'+p);if($('toolsPanel').open)$('toolsPanel').close();page=p;day=dateKey();render();window.scrollTo({top:0,behavior:'instant'})}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>switchPage(b.dataset.page));

$('view').addEventListener('change',e=>{if(e.target.id==='planDate'){day=e.target.value||dateKey();render()}});
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const d=page==='planner'?day:dateKey(),id=b.dataset.id,block=state.blocks.find(x=>x.id===id&&applies(x,d));switch(b.dataset.action){
case'openFocus':switchPage('focus');break;case'openPlanner':switchPage('planner');break;case'openToday':switchPage('today');break;case'openSleep':switchPage('sleep');break;
case'add':openEditor(null);break;case'edit':openEditor(block);break;case'check':{if(d>dateKey()||!block)return;const prior=points();if(d<state.firstDay)state.firstDay=d;const list=state.checks[d]||(state.checks[d]=[]);if(list.includes(id))list.splice(list.indexOf(id),1);else list.push(id);save();render();showReward(prior);break}
case 'mode':case 'minutes':case 'custom':case 'resetTimer':case 'zen':case 'musicToggle':case 'break':sessionAction(b);break;
case 'study':
 if(!block||state.timer.break||(focusBusy(state.timer)&&focusMode(state.timer)!==block.cat)){toast('Resume or reset the current session first.');break}
 changeMode(state.timer,block.cat);
 if(!launch(state.timer,taskName(block),Date.now())){toast('Resume or reset the current session first.');break}
 save();switchPage('focus');break;
case'prev':day=shift(day,-1);render();break;case'next':day=shift(day,1);render();break;case'now':day=dateKey();render();break;case'focusToggle':toggleTimer();render();break;
case'logSleep':openNight(id);break;
case'planSleep':openPlan();break;
case'deleteSleep':if(confirm(t('Delete this sleep log?'))){state.sleep=state.sleep.filter(x=>x.date!==id);save();render()}break;}});
function openEditor(block){editing=block||null;$('scopeNote').textContent=t('Daily changes apply from the selected day onward.');$('dialogTitle').textContent=t(block?'Edit block':'Time block');$('taskName').value=block?taskName(block):'';$('taskStart').value=block?.start||'09:00';$('taskEnd').value=block?.end||'10:00';$('taskCat').value=block?.cat||'routine';$('repeat').checked=block?.repeat??true;$('formError').textContent='';let del=$('deleteBlock');if(!del){del=document.createElement('button');del.id='deleteBlock';del.type='button';del.className='text-btn';$('editForm').append(del);del.onclick=()=>{if(confirm(t('Delete this block?'))){state.blocks=revise(state.blocks,editing,null,page==='planner'?day:dateKey());save();$('editDialog').close();render()}}}del.textContent=t('Delete');del.hidden=!block;$('editDialog').showModal()}
$('editForm').onsubmit=e=>{
 e.preventDefault();
 const start=$('taskStart').value,end=$('taskEnd').value,name=$('taskName').value.trim(),date=page==='planner'?day:dateKey();
 if(!name||end<=start){$('formError').textContent=t(!name?'Activity':'End time must be after start time.');return}
 const entry={id:editing?.id||crypto.randomUUID(),start,end,name,cat:$('taskCat').value,repeat:$('repeat').checked,date,from:date,until:editing?.until};
 if(editing?.default&&taskName(editing)===name){entry.default=true;entry.name=editing.name}
 const conflict=state.blocks.find(b=>b!==editing&&collision(entry,b));
 if(conflict){$('formError').textContent=t('Overlaps with')+' '+taskName(conflict)+' ('+conflict.start+'–'+conflict.end+')';return}
 state.blocks=revise(state.blocks,editing,entry,date);
 save();$('editDialog').close();render();toast('Saved')
};
document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function mins(s){const [h,m]=s.split(':').map(Number);return h*60+m}
setupSleep();
function settings(){$('nameInput').value=state.name;$('language').value=state.lang;$('settingsDialog').showModal()}
$('profileBtn').onclick=settings;$('langBtn').onclick=()=>{state.lang=state.lang==='en'?'ja':'en';save();render()};$('saveSettings').onclick=()=>{state.name=$('nameInput').value.trim()||'';state.lang=$('language').value;save();$('settingsDialog').close();render()};
function remaining(){return state.timer.end?Math.max(0,Math.ceil((state.timer.end-Date.now())/1000)):state.timer.remaining}
function updateTimer(){let r=remaining();if(state.timer.end&&r===0){const wasBreak=state.timer.break,prior=points();finishFocus(state,dateKey(new Date(state.timer.end)));r=state.timer.remaining;save();if(wasBreak)toast('Break complete!');else showReward(prior,true);setTimeout(render,0)}const clock=String(Math.floor(r/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0');syncSession(r);if($('liveClock'))$('liveClock').textContent=clock;$('quickClock').textContent=focusBusy(state.timer)?clock:'';$('timer').textContent=clock;$('zenTime').textContent=clock;$('zenTask').textContent=t(state.timer.task);$('zenToggle').textContent=t(state.timer.end?'Pause':'Start focus');if($('mainTimer'))$('mainTimer').textContent=clock;$('timerTask').textContent=t(state.timer.task);$('timerRing').style.setProperty('--angle',(360*(1-r/(state.timer.duration*60)))+'deg');$('timerStatus').textContent=t(state.timer.end?'Running':r<state.timer.duration*60?'Paused':'Ready');$('timerToggle').innerHTML='<span>'+(state.timer.end?'Ⅱ':'▶')+'</span> '+esc(t(state.timer.end?'Pause':r<state.timer.duration*60?'Resume':'Start focus'));document.querySelectorAll('[data-min]').forEach(b=>{b.classList.toggle('selected',+b.dataset.min===state.timer.duration);b.disabled=!!state.timer.end})}
function toggleTimer(){$('zenReward').textContent='';if(state.timer.end&&!remaining()){updateTimer();return}if(state.timer.end){state.timer.remaining=remaining();state.timer.end=null}else state.timer.end=Date.now()+state.timer.remaining*1000;save();updateTimer()}
$('timerToggle').onclick=()=>{toggleTimer();if(page==='focus'||page==='today')render()};$('resetTimer').onclick=()=>{if(focusBusy(state.timer)&&!confirm(t('Reset this session?')))return;
if(state.timer.break)restoreFocus(state.timer);else state.timer.task=defaultTask(focusMode(state.timer));state.timer.end=null;state.timer.remaining=state.timer.duration*60;save();updateTimer();if(page==='focus'||page==='today')render()};$('presets').onclick=e=>{const b=e.target.closest('[data-min]');if(b&&!state.timer.end){if(!canChange())return;state.timer.duration=+b.dataset.min;state.timer.remaining=state.timer.duration*60;save();updateTimer();if(page==='focus'||page==='today')render()}};
setInterval(updateTimer,400);
const audio=$('audio');audio.volume=state.volume;$('volume').value=state.volume;$('volume').oninput=e=>{audio.volume=+e.target.value;state.volume=audio.volume;save()};audio.onplay=()=>{$('musicToggle').textContent='Ⅱ';$('musicToggle').setAttribute('aria-label','Pause music')};audio.onpause=()=>{$('musicToggle').textContent='▶';$('musicToggle').setAttribute('aria-label','Play music')};
$('musicToggle').onclick=async()=>{if(!audio.getAttribute('src')){$('musicMessage').textContent=t('Choose a local audio file first.');return}try{if(audio.paused)await audio.play();else audio.pause();$('musicMessage').textContent=''}catch{$('musicMessage').textContent=t('Music could not be played.')}};
$('musicFile').onchange=e=>{const f=e.target.files[0];if(!f)return;audio.pause();if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(f);audio.src=objectUrl;$('original').hidden=false;$('trackDesc').dataset.t='Local file';$('trackName').textContent=f.name;$('trackDesc').textContent=t('Local file');$('musicMessage').textContent=''};
function isCurrent(b,d){
 const now=new Date(),clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 return d===dateKey()&&b.start<=clock&&b.end>clock&&!done(b,d);
}
