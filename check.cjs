const assert=require('node:assert/strict');
const {applies,collision,revise,pointsFor,launch,persist}=require('./dist/routine.js');
const yesterday='2026-12-27',today='2026-12-28',tomorrow='2026-12-29';
const a={id:'a',repeat:true,start:'08:00',end:'09:00'};
let blocks=revise([a],null,{...a,id:'b',start:'09:00',end:'10:00'},today);
assert.equal(blocks.filter(b=>applies(b,yesterday)).length,1);
assert.equal(blocks.filter(b=>applies(b,today)).length,2);
assert.equal(collision(a,blocks[1]),false);
assert.equal(collision(a,{...a,start:'08:30'}),true);
blocks=revise(blocks,a,null,today);
assert.equal(blocks.filter(b=>applies(b,yesterday)).length,1);
assert.equal(blocks.filter(b=>applies(b,today)).length,1);
assert.equal(pointsFor({blocks,checks:{[tomorrow]:['b'],[yesterday]:['a']},sessions:[]},today),10);
const timer={remaining:500,duration:25,task:'Read'};
assert.equal(launch(timer,'Other',100),false);
assert.equal(launch(timer,'Read',100),true);
assert.equal(timer.end,500100);
assert.equal(persist({}, {setItem(){throw Error('quota')}},'test'),false);
console.log('Calendar, conflicts, XP, resume and storage checks passed.');

{
 const {activityDays}=require('./dist/activity.js');
 const move=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
 for(const today of ['2024-03-01','2026-12-28','2027-01-03']){
   const {days,total,offset}=activityDays(today,move,date=>({n:date===today?6:date===move(today,-1)?1:0}));
   require('node:assert')(days.length===365&&total===7&&days[364].level===4&&days[363].level===1&&days[0].level===0&&offset<7);
   if(today==='2024-03-01')require('node:assert')(days[363].date==='2024-02-29');
 }
 console.log('Activity calendar and completion levels passed.');
}

{
 const {changeMode,focusTotals,finishFocus}=require('./dist/focus.js');
 const check=require('node:assert/strict'), today='2026-12-28';
 const timer={duration:25,remaining:1500,task:'Study',end:null};
 const data={timer,sessions:[{date:today,minutes:20},{date:'2026-12-27',minutes:30}]};
 check.ok(changeMode(timer,'work'));check.equal(timer.duration,50);
 timer.remaining=2470;check.equal(changeMode(timer,'study'),false);
 timer.end=10;finishFocus(data,today);finishFocus(data,today);
 check.deepEqual(focusTotals(data.sessions,today),{study:20,work:50,count:2});
 Object.assign(timer,{break:true,end:100,previous:50,previousTask:'API',task:'5 min break',duration:5});
 finishFocus(data,today);check.equal(timer.task,'API');check.equal(timer.remaining,3000);
 check.equal(data.sessions.length,3);check.ok(changeMode(timer,'study'));check.equal(timer.duration,25);
 console.log('Focus modes, paused sessions, legacy totals and breaks passed.');
}

const night=require('node:vm').runInNewContext(
  require('node:fs').readFileSync(__dirname+'/dist/sleep.js','utf8')+'\n;({nightLength,planBed})',
  {mins:clock=>Number(clock.slice(0,2))*60+Number(clock.slice(3))}
);
assert.equal(night.nightLength('23:30','07:00'),450);
assert.equal(night.nightLength('01:15','08:00'),405);
assert.equal(night.nightLength('00:00','00:00'),0);
assert.equal(night.planBed('07:00',450),'23:30');
assert.equal(night.planBed('12:00',480),'04:00');
console.log('Sleep duration and bedtime checks passed.');

const {selectBlock,weeklySummary}=require('./dist/journey.js');
const routine=[{start:'06:00',end:'07:00'},{start:'09:00',end:'10:00'},{start:'13:00',end:'14:00'}];
assert.equal(selectBlock(routine,'08:00',()=>false),routine[1]);
assert.equal(selectBlock(routine,'09:00',()=>false),routine[1]);
assert.equal(selectBlock(routine,'09:30',b=>b===routine[1]),routine[2]);
assert.equal(selectBlock(routine,'10:00',()=>false),routine[2]);
assert.equal(selectBlock(routine,'14:00',()=>false),null);
assert.equal(selectBlock(routine,'01:00',()=>true),null);
const summary=weeklySummary([yesterday,today],()=>({n:1,total:2,pct:50}),[{date:today},{date:'2024-01-01'}],today);
assert.deepEqual(summary,{average:50,xp:30,runs:1,count:1});
assert.equal(weeklySummary([today],()=>({n:0,total:0,pct:0}),[],today).average,null);
console.log('Daily ordering, session windows and weekly totals passed.');

const {rankAt}=require('./dist/journey.js');
assert.deepEqual(rankAt(0),{index:0,level:1,remaining:50,percent:0});
assert.equal(rankAt(40).remaining,10);
assert.equal(rankAt(50).level,2);
assert.equal(rankAt(100).percent,50);
assert.equal(rankAt(150).level,3);
assert.equal(rankAt(3000).percent,100);
assert.equal(rankAt(5000).remaining,0);
const ledger={blocks:[{id:'x',repeat:true}],checks:{[today]:['x','x']},sessions:[{date:yesterday}]};
assert.equal(pointsFor(ledger,today),30);
ledger.checks[today]=[];
assert.equal(pointsFor(ledger,tomorrow),20);
assert.equal(rankAt(pointsFor(ledger,today)).level,rankAt(pointsFor(ledger,tomorrow)).level);
console.log('XP thresholds, undo, duplicate and rest-day checks passed.');
