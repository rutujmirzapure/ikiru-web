'use strict';

// A missed block stays editable without taking priority over the current one.
function selectBlock(rows,clock,checked){
  return rows.find(b=>b.start<=clock&&clock<b.end&&!checked(b))
    || rows.find(b=>b.start>clock&&!checked(b)) || null
}
function weeklySummary(dates,stats,sessions,firstDay){
  const recorded=dates.filter(d=>d>=firstDay&&stats(d).total);
  const count=recorded.reduce((sum,d)=>sum+stats(d).n,0);
  const runs=sessions.filter(s=>dates.includes(s.date)).length;
  return {average:recorded.length?Math.round(recorded.reduce((s,d)=>s+stats(d).pct,0)/recorded.length):null,
    xp:count*10+runs*20,runs,count}
}
if(typeof module!=='undefined')module.exports={selectBlock,weeklySummary};

const words=(en,jp)=>state.lang==='ja'?jp:en;
function localClock(){
  const now=new Date();
  return [now.getHours(),now.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':')
}
function hello(clock){
  const name=String(state.name||'').trim();
  const phrase=clock<'12:00'?words('Good morning','おはようございます'):clock<'18:00'?words('Good afternoon','こんにちは'):words('Good evening','こんばんは');
  return name?words(phrase+', '+name,name+'さん、'+phrase):phrase
}
function cue(action,label,id=''){
  return '<button class="primary cue" data-action="'+action+'" data-id="'+esc(id)+'">'+esc(label)+' <span aria-hidden="true">→</span></button>'
}
function currentMoment(date,rows,clock){
  const block=selectBlock(rows,clock,b=>done(b,date));
  const timer=state.timer;
  if(focusBusy(timer)){
    return [timer.end?t('Running'):t('Paused'),t(timer.task),'<span id="liveClock"></span>',cue('openFocus',words('Return to timer','タイマーに戻る'))]
  }
  if(!rows.length)return [t('Today'),words('An open day','自由な一日'),words('Choose one thing to begin.','最初の予定を決めましょう。'),cue('add',t('Add block'))];
  if(!block){
    const complete=rows.every(b=>done(b,date));
    return [t('Today'),complete?words('Day complete','今日の予定は完了'):words('Time to unwind','ひと休みしましょう'),
      complete?words('Everything on your list is done.','すべての予定を終えました。'):words('No more blocks scheduled today.','今日これからの予定はありません。'),
      cue('openSleep',words('Review sleep plan','睡眠予定を確認'))]
  }
  const now=block.start<=clock,focus=['study','work'].includes(block.cat);
  const cta=focus?cue('study',t(block.cat==='work'?'Start work':'Start study'),block.id)
    :now?cue('check',words('Mark complete','完了する'),block.id):cue('openPlanner',words('Review schedule','予定を確認'));
  return [now?words('Right now','現在'):words('Up next','次の予定'),taskName(block),esc(time(block.start)+' – '+time(block.end)),cta]
}
function dailyView(date){
  const clock=localClock(),rows=todayBlocks(date),ds=dayStats(date);
  const [label,title,detail,button]=currentMoment(date,rows,clock);
  const groups=[rows.filter(b=>!done(b,date)&&b.end>clock),rows.filter(b=>done(b,date)||b.end<=clock)];
  return `<div class="daily" data-minute="${clock}">
    <h1 class="hello">${esc(hello(clock))}</h1>
    <section class="hero moment" aria-label="${esc(label)}">
      <img class="portrait" alt="" src="assets/rutuj.webp">
      <div class="moment-copy"><div class="kicker"><i></i>${esc(label)}</div>
      <h2>${esc(title)}</h2><div class="moment-time">${detail}</div>${button}</div>
    </section>
    <div class="summary">
      <span><b>${ds.n} / ${ds.total}</b> ${words('done','完了')}</span>
      <div class="mini-track"><i style="width:${ds.pct}%"></i></div>
      <span>${ds.pct}%</span><span>${t('Focus today')} <b>${completedMinutes(date)}${words(' min','分')}</b></span>
    </div>
    <div class="section-head"><h2>${words('Today’s routine','今日の予定')}</h2>${addButton()}</div>
    <div class="timeline">${groups[0].map(b=>taskHtml(b,date)).join('')}
      ${groups[1].length?'<h3 class="past">'+words('Past & completed','過去と完了した予定')+'</h3>'+groups[1].map(b=>taskHtml(b,date)).join(''):''}
      ${!rows.length?'<p class="muted">'+t('No blocks for this day.')+'</p>':''}
    </div></div>`
}
function progressView(date){
  const dates=Array.from({length:7},(_,i)=>shift(date,i-6));
  const w=weeklySummary(dates,dayStats,state.sessions,state.firstDay);
  const metric=(label,value)=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>';
  const week=dates.map(d=>d<state.firstDay||!dayStats(d).total?null:dayStats(d).pct);
  return `<h1 class="page-title">${t('Your progress')}</h1>
    ${milestonesView()}
    <div class="section-head"><h2>${t('Last seven days')}</h2></div>
    <div class="metrics">${metric(t('Weekly completion'),w.average===null?'—':w.average+'%')}${metric(t('Momentum points'),w.xp)}${metric(t('Focus sessions'),w.runs)}</div>
    <section class="panel week"><h2>${t('Daily completion')}</h2>
    ${w.count?chart(week,100,'%'):'<p class="muted">'+words('Complete a routine block to see your week here.','予定を完了すると、週間グラフが表示されます。')+'</p>'+cue('openToday',words('See today’s routine','今日の予定へ'))}</section>
    <section class="panel heat" id="activity"></section>`
}

if(typeof document!=='undefined'){
  const toolsPanel=$('toolsPanel');
  function showTools(music){
    toolsPanel.querySelector('.music-panel').hidden=!music;
    toolsPanel.querySelector('.focus-panel').hidden=music;
    toolsPanel.querySelector('.close').ariaLabel=words('Close','閉じる');
    toolsPanel.setAttribute('aria-label',music?t('Music'):t('Focus timer'));
    toolsPanel.showModal()
  }
  $('quickBtn').onclick=()=>showTools(false);
  $('soundBtn').onclick=()=>showTools(true);
  toolsPanel.addEventListener('click',event=>{
    if(event.target===toolsPanel||event.target.closest('#timerToggle,#break,#zen,#custom'))toolsPanel.close()
  });
  $('audio').addEventListener('play',()=>$('soundBtn').classList.add('playing'));
  $('audio').addEventListener('pause',()=>$('soundBtn').classList.remove('playing'));
}

// Levels are a view of the existing ledger. There is no second reward balance.
const milestones=[
  [0,'Wanderer','旅人'],[50,'Student','学徒'],[150,'Apprentice','見習い'],
  [350,'Warrior','武人'],[700,'Samurai','侍'],[1500,'Master','達人'],[3000,'Legend','伝説']
];
function rankAt(xp){
  const index=milestones.filter(([threshold])=>threshold<=xp).length-1;
  const start=milestones[index][0],next=milestones[index+1]?.[0];
  return {index,level:index+1,remaining:next?next-xp:0,percent:next?100*(xp-start)/(next-start):100}
}
if(typeof module!=='undefined')module.exports.rankAt=rankAt;
function rankName(i){return words(milestones[i][1],milestones[i][2])}
function rankLabel(i){return words('Level ','レベル ')+(i+1)}
function updateRank(){
  const badge=$('sidePoints'),xp=points(),r=rankAt(xp);
  badge.hidden=page==='progress';
  badge.textContent='Lv. '+r.level+'  ·  '+xp+' XP';
  badge.setAttribute('aria-label',t('Progress')+' · '+rankLabel(r.index)+' · '+rankName(r.index)+' · '+xp+' XP');
  badge.onclick=()=>switchPage('progress')
}
function showReward(before,focus=false){
  const xp=points(),gain=xp-before;
  if(gain<=0){
    clearTimeout(noticeTimer);$('toast').style.display='none';return
  }
  const r=rankAt(xp),promoted=r.index>rankAt(before).index;
  const message='+'+gain+' XP  ·  '+(promoted?rankLabel(r.index)+' — '+rankName(r.index):
    focus?t('Focus complete!'):words('Block complete','予定を完了'));
  toast(message);
  if($('zenDialog').open)$('zenReward').textContent=message
}
function milestonesView(){
  const xp=points(),r=rankAt(xp);
  const next=r.remaining?words(r.remaining+' XP to '+rankName(r.index+1),rankName(r.index+1)+'まであと '+r.remaining+' XP'):words('All seven levels reached','全7レベルを達成');
  return `<section class="rank-panel" aria-label="${words('Milestones','マイルストーン')}">
    <div class="rank-landscape">
      <div class="rank-copy">
        <div class="kicker">${rankLabel(r.index)} · ${xp} XP</div>
        <h2>${rankName(r.index)}</h2>
        <div class="rank-track" aria-hidden="true"><i style="width:${r.percent}%"></i></div>
        <p>${next}</p>
      </div>
    </div>
    <details>
      <summary>${words('Your path','これまでの歩み')}<span>${r.level} / ${milestones.length}</span></summary>
      <ol>${milestones.map(([threshold],i)=>`<li class="${i<=r.index?'reached':''}" ${i===r.index?'aria-current="step"':''}>
        <span>${i<r.index?'✓':i+1}</span><b>${rankName(i)}</b>
        ${i===r.index?'<small>'+words('Current','現在')+'</small>':''}<span>${threshold} XP</span></li>`).join('')}</ol>
      <p>${words('Each completed block earns 10 XP. A finished Study or Work session earns 20 XP. Breaks earn no XP. Undoing a block reverses its points. Taking a day off costs nothing.','予定の完了で10 XP、勉強・仕事のセッション完了で20 XPを獲得します。休憩は対象外です。完了を取り消すとその分のXPが戻ります。休んだ日の減点はありません。')}</p>
    </details>
  </section>`
}
