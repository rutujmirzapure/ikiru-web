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
