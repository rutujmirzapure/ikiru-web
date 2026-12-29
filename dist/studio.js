'use strict';
Object.assign(ja,{
  'Make today':'今日を','count.':'大切に。','Custom':'時間設定','5 min break':'5分休憩','Zen mode':'集中画面','Exit':'閉じる',
  'Music':'音楽','Set timer':'設定する','Study minutes':'勉強時間（分）','Export data':'書き出す','Import data':'読み込む',
  'Overlaps with':'予定が重複しています','Daily changes apply from the selected day onward.':'繰り返しの変更は選択日から適用されます。',
  'Now':'現在','Break complete!':'休憩終了！','Resume or reset the current session first.':'再開またはリセットしてください。',
  'Replace this browser’s data with the backup?':'このブラウザのデータを置き換えますか？','Invalid backup':'無効なバックアップです。',
  'Changes are temporary. Export your data before leaving.':'変更は一時的です。終了前にデータを書き出してください。'
});
function canChange(){
 if(state.timer.end||state.timer.remaining!==state.timer.duration*60||state.timer.break){
   toast('Resume or reset the current session first.');return false;
 }
 return true;
}
$('custom').onclick=()=>{
 if(!canChange())return;
 $('minutes').value=state.timer.duration;
 $('durationDialog').showModal();
};
$('durationForm').onsubmit=e=>{
 e.preventDefault();
 const minutes=Number($('minutes').value);
 if(!Number.isInteger(minutes)||minutes<1||minutes>180||!canChange())return;
 state.timer.duration=minutes;state.timer.remaining=minutes*60;
 save();render();$('durationDialog').close();
};
$('break').onclick=()=>{
 if(!canChange())return;
 state.timer={mode:focusMode(state.timer),previousTask:state.timer.task,previous:state.timer.duration,duration:5,remaining:300,task:'5 min break',break:true,end:Date.now()+300000};
 save();render();
};
$('zen').onclick=()=>{$('zenReward').textContent='';$('zenDialog').showModal();updateTimer()};
$('zenToggle').onclick=()=>{toggleTimer();render()};
$('zenMusic').onclick=()=>$('musicToggle').click();
$('original').onclick=()=>{
 audio.pause();if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;
 audio.src='assets/focus.mp3';$('musicFile').value='';$('trackName').textContent='First Light';
 $('trackDesc').dataset.t='Original lo-fi loop';$('trackDesc').textContent=t('Original lo-fi loop');
 $('original').hidden=true;
};
$('export').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'ikiru-2',data:state})],{type:'application/json'}));
 a.download='ikiru-'+dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
function valid(s){
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&dateKey(new Date(d+'T12:00:00'))===d;
 const clock=d=>typeof d==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(d);
 const name=v=>typeof v==='string'&&v.length<=100;
 const count=n=>Number.isInteger(n)&&n>0&&n<=180;
 const timer=s.timer;
 return name(s.name)&&['en','ja'].includes(s.lang)&&Number.isFinite(s.volume)&&s.volume>=0&&s.volume<=1&&
 Array.isArray(s.blocks)&&s.blocks.every(b=>name(b.id)&&name(b.name)&&clock(b.start)&&clock(b.end)&&b.start<b.end&&
 Object.hasOwn(categories,b.cat)&&typeof b.repeat==='boolean'&&(b.repeat||date(b.date))&&(!b.from||date(b.from))&&(!b.until||date(b.until)))&&
 s.checks&&typeof s.checks==='object'&&!Array.isArray(s.checks)&&Object.entries(s.checks).every(([d,a])=>date(d)&&Array.isArray(a)&&a.every(name))&&
 Array.isArray(s.sleep)&&s.sleep.every(x=>date(x.date)&&clock(x.bed)&&clock(x.wake)&&x.minutes===(mins(x.wake)-mins(x.bed)+1440)%1440)&&
 Array.isArray(s.sessions)&&s.sessions.every(x=>date(x.date)&&name(x.task)&&count(x.minutes))&&
 (!timer.previousTask||name(timer.previousTask))&&count(timer.duration)&&name(timer.task)&&Number.isInteger(timer.remaining)&&timer.remaining>=0&&timer.remaining<=timer.duration*60&&
 (!timer.previous||count(timer.previous))&&(timer.end===null||Number.isSafeInteger(timer.end));
}
$('import').onclick=()=>$('backup').click();
$('backup').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{
   if(file.size>5000000)throw Error();
   const {format,data}=JSON.parse(await file.text());
   if(format!=='ikiru-2'||!valid(data))throw Error();
   if(!confirm(t('Replace this browser’s data with the backup?')))return;
   const old=state;state=data;
   if(!save()){state=old;$('importError').textContent=t('Changes are temporary. Export your data before leaving.');return}
   location.reload();
 }catch{$('importError').textContent=t('Invalid backup')}
};
function daylight(){
 const h=new Date().getHours();
 document.body.dataset.sky=h<6||h>=20?'night':h>=16?'sunset':h>=10?'day':'dawn';
}
let viewedDate=dateKey();
setInterval(()=>{
 if(viewedDate!==dateKey()){viewedDate=dateKey();render()}
 daylight();
 if(page==='today'&&document.querySelector('.daily')?.dataset.minute!==localClock())render();
 if(page==='planner'){
  const d=day;
  const rows=todayBlocks(d);
  document.querySelectorAll('.task').forEach((el,i)=>{
   const b=rows[i];if(!b)return;
   const on=isCurrent(b,d);el.classList.toggle('current',on);
   el.querySelector('.taskmain small').textContent=t(categories[b.cat][0])+(on?' · '+t('Now'):'');
  });
 }
},15000);

if(!state.firstDay){state.firstDay=[...Object.keys(state.checks),dateKey()].sort()[0];save()}
$('sleepDate').max=dateKey();
const entryLanguage=new URLSearchParams(location.search).get('lang');
if(entryLanguage==='ja'||entryLanguage==='en'){state.lang=entryLanguage;save();history.replaceState(null,'',location.pathname+location.hash)}
daylight();render();
if('serviceWorker' in navigator && location.protocol==='https:'){
  navigator.serviceWorker.getRegistration('./').then(reg=>{
    if(reg?.active?.scriptURL===new URL('./sw.js',location.href).href)return reg.update()
  }).catch(()=>{});
}
if(!document.getElementById('landing')&&['planner','focus','progress','sleep','today'].includes(location.hash.slice(1)))switchPage(location.hash.slice(1));
