/* Product rules shared by the welcome flow, daily actions and backup recovery. */
globalThis.BetterHusbandExperience=(()=>{
 const groups={message:'words',gift:'details',flower:'details',date:'time',listen:'time',care:'care'};
 const interests=['words','details','time','care'];
 function selectActions({day,origin,offset=0,profile={},history=[],previousIds=[]}){
  const bank=BetterHusbandDaily.actions,base=BetterHusbandDaily.choose(day,origin,offset),start=bank.indexOf(base[0]);
  const chosenInterests=Array.isArray(profile.interests)?profile.interests.filter(i=>interests.includes(i)):[];
  const ordinal=BetterHusbandDaily.dayNumber(day);
  // Index the newest completed task/category once instead of scanning history
  // twice for every action candidate. This turns action selection from O(A × H)
  // into O(A + H), where A is the small action bank and H is user history.
  const latestTaskDay=new Map(),latestTitleDay=new Map(),latestGroupDay=new Map();
  for(const item of history){
   const date=new Date(item.at);
   if(!Number.isFinite(date.getTime()))continue;
   const completedDay=BetterHusbandDaily.dayNumber(date);
   if(completedDay>ordinal)continue;
   if(item.taskId)latestTaskDay.set(item.taskId,Math.max(latestTaskDay.get(item.taskId)??-Infinity,completedDay));
   if(item.title)latestTitleDay.set(item.title,Math.max(latestTitleDay.get(item.title)??-Infinity,completedDay));
   const group=groups[item.kind];
   if(group)latestGroupDay.set(group,Math.max(latestGroupDay.get(group)??-Infinity,completedDay));
  }
  const ranked=bank.map((task,index)=>{
   const lastTaskDay=Math.max(latestTaskDay.get(task.id)??-Infinity,latestTitleDay.get(task.title)??-Infinity);
   const lastGroupDay=latestGroupDay.get(groups[task.kind]);
   const sameTask=lastTaskDay===-Infinity?Infinity:ordinal-lastTaskDay;
   const sameKind=lastGroupDay===undefined?Infinity:ordinal-lastGroupDay;
   let score=40-((index-start+bank.length)%bank.length)*1.5;
   if(chosenInterests.includes(groups[task.kind]))score+=18;
   if(sameTask<4)score-=80;
   if(sameKind<2)score-=20;
   if(previousIds.includes(task.id))score-=60;
   return {task,score,index};
  }).sort((a,b)=>b.score-a.score||a.index-b.index);
  const first=ranked[0].task;
  const second=(ranked.find(item=>item.task.id!==first.id&&groups[item.task.kind]!==groups[first.kind])||ranked[1]).task;
  return [first,second];
 }
 function importantDate(value,now=new Date()){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const [year,month,day]=value.split('-').map(Number),original=new Date(year,month-1,day,12);
  if(original.getFullYear()!==year||original.getMonth()!==month-1||original.getDate()!==day)return null;
  function inYear(y){const lastDay=new Date(y,month,0).getDate();return new Date(y,month-1,Math.min(day,lastDay),12);}
  let target=inYear(now.getFullYear());
  if(BetterHusbandDaily.dayNumber(target)<BetterHusbandDaily.dayNumber(now))target=inYear(now.getFullYear()+1);
  return {at:target,days:BetterHusbandDaily.dayNumber(target)-BetterHusbandDaily.dayNumber(now),leapAdjustment:month===2&&day===29&&target.getDate()===28};
 }
 function validateBackup(data){
  if(!data||typeof data!=='object'||!data.profile||typeof data.profile!=='object'||!Array.isArray(data.history)||!Array.isArray(data.reminders))throw Error('invalid-backup');
  if(data.history.length>10000||data.reminders.length>10000)throw Error('backup-too-large');
  const text=(v,max)=>typeof v==='string'?v.slice(0,max):'';
  const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
  const validDate=value=>typeof value==='string'&&Number.isFinite(new Date(value).getTime());
  const kinds=['flower','gift','date','message','care','listen'],repeats=['none','daily','weekly','fortnightly'];
  const seenHistory=new Set(),seenReminders=new Set();let skipped=0;
  const history=data.history.flatMap(h=>{
   if(!h||h.cycle||!validId(h.id)||seenHistory.has(h.id)||!validDate(h.at)||!kinds.includes(h.kind)||!text(h.title,160).trim()){skipped++;return [];}
   seenHistory.add(h.id);return [{id:h.id,title:text(h.title,160),kind:h.kind,note:text(h.note,800),at:new Date(h.at).toISOString(),...(BetterHusbandDaily.actions.some(t=>t.id===h.taskId)?{taskId:h.taskId}:{})}];
  });
  const reminders=data.reminders.flatMap(r=>{
   if(!r||r.cycle||!validId(r.id)||seenReminders.has(r.id)||!validDate(r.at)||!text(r.title,160).trim()||!repeats.includes(r.repeat)){skipped++;return [];}
   const plan=r.plan&&typeof r.plan==='object'&&['coffee','walk','dinner'].includes(r.plan.style)?{style:r.plan.style,budget:typeof r.plan.budget==='number'&&Number.isFinite(r.plan.budget)&&r.plan.budget>=0&&r.plan.budget<=100000?r.plan.budget:null,notes:text(r.plan.notes,800)}:null;
   seenReminders.add(r.id);return [{id:r.id,title:text(r.title,160),at:new Date(r.at).toISOString(),repeat:r.repeat,done:r.done===true,notifiedAt:validDate(r.notifiedAt)?new Date(r.notifiedAt).toISOString():null,...(kinds.includes(r.kind)?{kind:r.kind}:{}),...(validId(r.sourceId)?{sourceId:r.sourceId}:{}),...(plan?{plan}:{})}];
  });
  const profile={name:text(data.profile.name,60),favorites:text(data.profile.favorites,1500),likes:text(data.profile.likes,1500),anniversary:importantDate(data.profile.anniversary)?data.profile.anniversary:'',favoriteTreat:text(data.profile.favoriteTreat,80),interests:Array.isArray(data.profile.interests)?data.profile.interests.filter(i=>interests.includes(i)):[]};
  const completed={};if(data.completed&&typeof data.completed==='object')for(const [key,id]of Object.entries(data.completed))if(/^\d{4}-\d{2}-\d{2}-[a-z-]+$/.test(key)&&seenHistory.has(id))completed[key]=id;
  return {profile,history,reminders,completed,skipped};
 }
 function mergeBackup(current,incoming){
  const historyIds=new Set(current.history.map(h=>h.id)),reminderIds=new Set(current.reminders.map(r=>r.id));
  const newHistory=incoming.history.filter(h=>!historyIds.has(h.id)),newReminders=incoming.reminders.filter(r=>!reminderIds.has(r.id));
  const profile={...current.profile};for(const [key,value]of Object.entries(incoming.profile))if((!profile[key]||(Array.isArray(profile[key])&&!profile[key].length))&&(typeof value==='string'||Array.isArray(value)))profile[key]=value;
  const completed={...(current.completed||{})};for(const [key,id]of Object.entries(incoming.completed||{}))if(!completed[key]&&!historyIds.has(id))completed[key]=id;
  return {...current,profile,history:[...current.history,...newHistory],reminders:[...current.reminders,...newReminders],completed,addedHistory:newHistory.length,addedReminders:newReminders.length};
 }
 return Object.freeze({selectActions,importantDate,validateBackup,mergeBackup,interests});
})();
