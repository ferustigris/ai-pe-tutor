'use strict';

const exercises = [
  {id:'bench', name:'Жим лёжа', es:'Press de banca', group:'Грудь', unit:'кг'},
  {id:'pull', name:'Подтягивания', es:'Dominadas', group:'Спина', unit:'свой вес'},
  {id:'row', name:'Тяга сидя в блоке', es:'Remo sentado en polea', group:'Спина', unit:'кг'},
  {id:'incline', name:'Наклонный жим штанги', es:'Press inclinado con barra · 45°', group:'Грудь', unit:'кг'},
  {id:'curl', name:'Сгибания на бицепс', es:'Curl de bíceps con mancuernas', group:'Бицепс', unit:'кг / рука'},
  {id:'triceps', name:'Разгибания на трицепс', es:'Extensión de tríceps en polea', group:'Трицепс', unit:'кг'},
  {id:'fly', name:'Сведения в тренажёре', es:'Aperturas en máquina', group:'Грудь', unit:'кг'}
];
const exerciseColors={bench:'#4779bd',pull:'#8c62ae',row:'#d17b2f',incline:'#16856d',curl:'#b64b75',triceps:'#8a7b35',fly:'#3991a3'};
// Fictional examples are safe to publish. Personal records are never bundled.
const defaultPlan = {
  monday: [['bench',20,3,8],['pull',0,3,5],['row',15,3,10],['incline',15,3,8],['curl',5,2,10],['triceps',10,2,10]],
  friday: [['bench',15,3,10],['pull',0,3,5],['row',12,3,12],['incline',12,3,10],['fly',10,2,12],['curl',4,2,12],['triceps',8,2,12]]
};
const initial = [
  {id:'demo-1',exercise:'bench',day:'monday',weight:20,reps:[8,8,7],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-2',exercise:'bench',day:'monday',weight:21,reps:[8,8,8],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-3',exercise:'pull',day:'monday',weight:0,reps:[5,4,4],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-4',exercise:'pull',day:'monday',weight:0,reps:[5,5,5],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-5',exercise:'row',day:'friday',weight:12,reps:[12,12,12],date:'2025-01-17',note:'Пример записи.',source:'demo'},
  {id:'demo-6',exercise:'row',day:'monday',weight:15,reps:[10,10,9],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-7',exercise:'row',day:'monday',weight:16,reps:[10,10,10],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-8',exercise:'incline',day:'monday',weight:15,reps:[8,8,7],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-9',exercise:'incline',day:'monday',weight:16,reps:[8,9,8],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-10',exercise:'curl',day:'monday',weight:5,reps:[10,9],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-11',exercise:'curl',day:'monday',weight:5.5,reps:[10,10],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-12',exercise:'triceps',day:'monday',weight:10,reps:[10,10],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-13',exercise:'triceps',day:'monday',weight:11,reps:[11,10],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-14',exercise:'bench',day:'friday',weight:14,reps:[10,9,10],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-15',exercise:'pull',day:'friday',weight:1,reps:[5,5,4],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-16',exercise:'row',day:'friday',weight:11,reps:[12,12,11],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-17',exercise:'incline',day:'friday',weight:11,reps:[10,10,9],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-18',exercise:'fly',day:'friday',weight:9,reps:[12,11],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-19',exercise:'curl',day:'friday',weight:3.5,reps:[12,12],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-20',exercise:'triceps',day:'friday',weight:7,reps:[12,12],date:'2025-01-10',note:'Пример записи.',source:'demo'},
  {id:'demo-21',exercise:'bench',day:'friday',weight:16,reps:[10,10,11],date:'2025-01-17',note:'Пример записи.',source:'demo'},
  {id:'demo-22',exercise:'pull',day:'friday',weight:2,reps:[5,5,5],date:'2025-01-17',note:'Пример записи.',source:'demo'},
  {id:'demo-23',exercise:'incline',day:'friday',weight:12,reps:[10,9,10],date:'2025-01-17',note:'Пример записи.',source:'demo'},
  {id:'demo-24',exercise:'fly',day:'friday',weight:10,reps:[12,12],date:'2025-01-17',note:'Пример записи.',source:'demo'},
  {id:'demo-25',exercise:'curl',day:'friday',weight:5,reps:[12,12],date:'2025-01-17',note:'Пример записи.',source:'demo'},
  {id:'demo-26',exercise:'triceps',day:'friday',weight:9,reps:[12,12],date:'2025-01-17',note:'Пример записи.',source:'demo'}
];
let plan=structuredClone(defaultPlan);
const references = ['План содержит ориентиры. Подбирайте нагрузку по технике и самочувствию.'];
const icons = {
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  log:'<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h8M8 12h8M8 16h5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  bar:'<path d="M2 12h4m12 0h4M6 7h3v10H6zm9 0h3v10h-3zM9 12h6"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
  edit:'<path d="m4 16 12-12 4 4L8 20H4v-4zM13 7l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 10v8m4-8v8"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
function icon(name,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`;}
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ex = id => exercises.find(e=>e.id===id);
const fmt = n => Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
const dayName = d => ({monday:'Понедельник',friday:'Пятница',other:'Другой день'}[d]||'Другой день');
const weightText = (id,w) => id==='pull' ? (w ? 'вес тела + '+fmt(w)+' кг' : 'вес тела') : fmt(w)+' кг';
const total = r => r.reps.reduce((a,b)=>a+b,0);
const validRep = n => Number.isInteger(n)&&n>0&&n<=1000;
let records=structuredClone(initial);
let session={user:null,status:'Демо',configured:false};
function scheduledDay(date=new Date()){return ({1:'monday',5:'friday'})[date.getDay()]||null;}
let workoutDay=scheduledDay(), workoutDraft=[], workoutSaved=false, workoutModified=false, entryDraft=null;
let editVoiceState=null, voiceRecording=null;
const maxVoiceLength=180000;
function validVoiceNote(value){
  return value==null||(typeof value==='string'&&value.length<=maxVoiceLength&&/^data:audio\/[a-zA-Z0-9.+-]+(?:;codecs=[a-zA-Z0-9.,_-]+)?;base64,[A-Za-z0-9+/]+={0,2}$/.test(value));
}
function previousEntry(exercise,day){
  return records.filter(r=>r.exercise===exercise&&r.day===day&&r.source!=='demo')
    .sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.sequence??0)-(b.sequence??0)).at(-1);
}
function makeWorkout(day){
  return day?plan[day].map(([exercise,weight,sets,reps])=>{
    const old=previousEntry(exercise,day);
    return old?{exercise,weight:old.setWeights?.at(-1)??old.weight,reps:[...old.reps],done:false}
      :{exercise,weight,reps:Array(sets).fill(reps),done:false};
  }):[];
}
function resetWorkout(day=scheduledDay()){workoutDay=day;workoutDraft=makeWorkout(day);workoutSaved=false;workoutModified=false;}
resetWorkout();
let page='workout', selected='pull', filter='all', logDay='all', overviewMetric='reps', overviewDay='all', overviewPeriod='fortnight', overviewExercise=null, editing=null, pendingConfirm=null;
const storageKey='training-journal-v1';
const localStorageKey='training-journal-local-v1';
function localKey(uid){return uid?localStorageKey+'-'+uid:localStorageKey+'-guest';}
function localSnapshot(uid=session.user?.uid||null){
  const saved=readSnapshot(uid), baseline=saved?.baseline, transferBaseline=saved?.transferBaseline;
  return {version:1,records:structuredClone(records),plan:structuredClone(plan),
    workout:{day:workoutDay,draft:structuredClone(workoutDraft),saved:workoutSaved,modified:workoutModified,date:today()},
    entryDraft:entryDraft?structuredClone(entryDraft):null,
    ...(baseline?{baseline}: {}),...(transferBaseline?{transferBaseline}: {})};
}
function validWorkoutReps(a){
  return Array.isArray(a.reps)?a.reps.length>0&&a.reps.length<=30&&a.reps.every(validRep)
    :Number.isInteger(a.sets)&&a.sets>0&&a.sets<=30&&validRep(a.reps);
}
function validSnapshot(value){
  return !!value&&value.version===1&&Array.isArray(value.records)&&value.records.every(validRecord)
    &&new Set(value.records.map(r=>r.id)).size===value.records.length&&validPlan(value.plan)
    &&(!value.baseline||Array.isArray(value.baseline.records)&&value.baseline.records.every(validRecord)
      &&(value.baseline.plan===null||validPlan(value.baseline.plan)))
    &&(!value.transferBaseline||Array.isArray(value.transferBaseline.records)
      &&value.transferBaseline.records.every(validRecord)
      &&(value.transferBaseline.plan===null||validPlan(value.transferBaseline.plan)))
    &&value.workout&&(['monday','friday'].includes(value.workout.day)||value.workout.day===null)
    &&Array.isArray(value.workout.draft)&&value.workout.draft.length<=20
    &&value.workout.draft.every(a=>!!ex(a.exercise)&&Number.isFinite(a.weight)&&a.weight>=0&&a.weight<=2000
      &&validWorkoutReps(a)
      &&typeof a.done==='boolean'&&(!('changed'in a)||typeof a.changed==='boolean')
      &&(a.note==null||typeof a.note==='string'&&a.note.length<=4000)&&validVoiceNote(a.voiceNote))
    &&typeof value.workout.saved==='boolean'&&(!('modified'in value.workout)||typeof value.workout.modified==='boolean')
    &&typeof value.workout.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.workout.date)
    &&(!('entryDraft'in value)||value.entryDraft===null||validEntryDraft(value.entryDraft));
}
function validEntryDraft(d){
  if(d?.kind==='workout')return ['monday','friday'].includes(d.day)
    &&typeof d.date==='string'&&d.date.length<=10&&Array.isArray(d.rows)&&d.rows.length>0&&d.rows.length<=20
    &&d.rows.every(r=>!!ex(r.exercise)&&Number.isFinite(r.weight)&&r.weight>=0&&r.weight<=2000
      &&Array.isArray(r.reps)&&r.reps.length>0&&r.reps.length<=30&&r.reps.every(validRep)&&typeof r.done==='boolean'
      &&(r.note==null||typeof r.note==='string'&&r.note.length<=4000)&&validVoiceNote(r.voiceNote)
      &&(r.setWeights==null||Array.isArray(r.setWeights)&&r.setWeights.length===r.reps.length&&r.setWeights.every(w=>Number.isFinite(w)&&w>=0&&w<=2000)));
  if(d?.kind==='training')return ['monday','friday','other'].includes(d.day)
    &&typeof d.date==='string'&&d.date.length<=10&&Array.isArray(d.rows)&&d.rows.length>0&&d.rows.length<=20
    &&d.rows.every(r=>!!ex(r.exercise)&&['weight','setWeights','reps','note'].every(k=>typeof r[k]==='string'&&r[k].length<=4000));
  return !!d&&!!ex(d.exercise)&&['monday','friday','other'].includes(d.day)
    &&['date','weight','setWeights','reps','note'].every(k=>typeof d[k]==='string'&&d[k].length<=4000)
    &&validVoiceNote(d.voiceNote)
    &&(d.editingId===null||typeof d.editingId==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(d.editingId));
}
function readSnapshot(uid){
  try {
    const raw=localStorage.getItem(localKey(uid));
    if(!raw)return null;
    const value=JSON.parse(raw);
    if(validSnapshot(value))return value;
    toast('Локальные данные повреждены и не загружены.');
  } catch {toast('Не удалось прочитать локальные данные.');}
  return null;
}
function persistLocal(uid=session.user?.uid||null){
  try {localStorage.setItem(localKey(uid),JSON.stringify(localSnapshot(uid)));return true;}
  catch {toast('Не удалось сохранить данные на этом устройстве.');return false;}
}
function restoreWorkout(saved){
  if(saved?.date===today()){
    workoutDay=saved.day;workoutDraft=saved.draft.map(({sets,reps,...row})=>({...row,reps:Array.isArray(reps)?[...reps]:Array(sets).fill(reps)}));workoutSaved=saved.saved;
    workoutModified=saved.modified??(saved.saved||saved.day!==scheduledDay()||saved.draft.some(a=>a.done||a.changed));
  }else resetWorkout(scheduledDay());
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function mergeLocalData(remote,...locals){
  const byId=new Map((remote?.records||[]).map(r=>[r.id,r]));
  let nextPlan=remote?.plan||structuredClone(defaultPlan);
  for(const local of locals.filter(Boolean)){
    const current=new Map((local.records||[]).map(r=>[r.id,r]));
    if(local.baseline){
      const baseline=new Map(local.baseline.records.map(r=>[r.id,r]));
      for(const [id,record] of current)if(record.source!=='demo'&&!same(record,baseline.get(id)))byId.set(id,record);
      for(const id of baseline.keys())if(!current.has(id))byId.delete(id);
      if(local.plan&&!same(local.plan,local.baseline.plan||defaultPlan))nextPlan=local.plan;
    }else if(local.transferBaseline){
      const baseline=new Map(local.transferBaseline.records.map(r=>[r.id,r]));
      for(const [id,record] of current)if(record.source!=='demo'&&!same(record,baseline.get(id)))byId.set(id,record);
      for(const id of baseline.keys())if(!current.has(id))byId.delete(id);
      if(local.plan&&!same(local.plan,local.transferBaseline.plan||defaultPlan))nextPlan=local.plan;
    }else{
      for(const record of current.values())if(record.source!=='demo')byId.set(record.id,record);
      if(local.plan&&!same(local.plan,defaultPlan))nextPlan=local.plan;
    }
  }
  return {records:[...byId.values()],plan:structuredClone(nextPlan)};
}
function hasWorkoutChanges(snapshot){
  const workout=snapshot?.workout;
  return !!workout&&(workout.modified??(workout.saved||workout.day!==scheduledDay()||workout.draft.some(a=>a.done||a.changed)));
}
function setCloudBaseline(uid,data){
  const snapshot=localSnapshot(uid);
  snapshot.baseline={records:structuredClone(data.records),plan:data.plan?structuredClone(data.plan):null};
  try {localStorage.setItem(localKey(uid),JSON.stringify(snapshot));}
  catch {toast('Не удалось сохранить состояние синхронизации на этом устройстве.');}
}
function markGuestSynced(snapshot){
  if(!snapshot)return;
  const guest=readSnapshot(null)||localSnapshot(null);
  guest.transferBaseline={
    records:(snapshot.records||[]).filter(r=>r.source!=='demo').map(r=>structuredClone(r)),
    plan:snapshot.plan?structuredClone(snapshot.plan):null
  };
  try {localStorage.setItem(localKey(null),JSON.stringify(guest));}
  catch {toast('Не удалось сохранить отметку о переносе гостевых изменений.');}
}
function legacyRecords(){
  try {const value=JSON.parse(localStorage.getItem(storageKey)||'null');return Array.isArray(value)?value.filter(validRecord):[];} catch{return [];}
}
const navItems=[['workout','Тренировка','bar'],['overview','Обзор','grid'],['log','Журнал','log'],['plan','План','calendar']];
function save(){
  const stored=persistLocal();
  if(!session.user)return stored;
  if(!window.journalAuth){toast('Синхронизация недоступна');return false;}
  window.journalAuth.save({records:structuredClone(records),plan:structuredClone(plan)});
  return stored;
}
function accountHtml(){
  const user=session.user;
  return `<div class="account-info"><b>${user?esc(user.displayName||user.email||'Личный журнал'):'Гостевой режим'}</b>
    <small role="status">${esc(session.status)}</small></div>
    ${user&&session.status.startsWith('Ошибка')?`<button class="ghost" data-action="retry">Повторить</button>`:''}
    ${user?`<button class="ghost" data-action="signout">Выйти</button>`:`<button class="secondary" data-action="signin" ${session.configured?'':'disabled'}>Войти</button>`}`;
}
function refreshAccount(){
  const el=document.querySelector('#account');if(el)el.innerHTML=accountHtml();
  const mobile=document.querySelector('#mobile-account');if(mobile)mobile.innerHTML=accountHtml();
}
function setSession(user,data,status,configured=true,localState=null){
  const local=user?readSnapshot(user.uid):readSnapshot(null);
  session={user,status,configured};
  records=structuredClone(user?(data?.records||[]):initial);
  plan=structuredClone(user?(data?.plan||defaultPlan):defaultPlan);
  page='workout';
  if(user)restoreWorkout(localState?.workout||local?.workout);
  else if(local){records=structuredClone(local.records);plan=structuredClone(local.plan);restoreWorkout(local.workout);}
  else resetWorkout(scheduledDay());
  entryDraft=user?(localState?.entryDraft??local?.entryDraft??null):(local?.entryDraft??null);
  document.querySelector('#entry-dialog')?.close();
  document.querySelector('#confirm-dialog')?.close();
  persistLocal(user?.uid||null);
  shell();
}
function receiveCloud(userId,data){
  if(session.user?.uid!==userId)return;
  const nextPlan=data.plan||defaultPlan;
  const planChanged=JSON.stringify(plan)!==JSON.stringify(nextPlan);
  records=structuredClone(data.records);plan=structuredClone(nextPlan);
  if(planChanged&&!workoutDraft.some(a=>a.done||a.changed))resetWorkout(workoutDay);
  setCloudBaseline(userId,data);
  renderContent();
}
function cloudStatus(status,configured=session.configured){
  session.status=status;session.configured=configured;refreshAccount();
}
let authMode='login';
function openAuth(mode='login'){
  authMode=mode;
  const dlg=document.querySelector('#auth-dialog');
  const title={login:'Вход',register:'Регистрация',reset:'Восстановление пароля'}[mode];
  dlg.innerHTML=`<div class="dialog-head"><h2>${title}</h2><button class="iconbtn" data-action="close-auth" aria-label="Закрыть">${icon('close',18)}</button></div>
    ${mode==='reset'?'':`<button class="google-btn" data-action="google-signin" type="button"><span class="google-mark" aria-hidden="true">G</span> Продолжить с Google</button><div class="auth-divider">или по email</div>`}
    <form id="auth-form"><label class="field">Email<input name="email" type="email" autocomplete="email" required></label>
    ${mode==='reset'?'':`<label class="field">Пароль<input name="password" type="password" autocomplete="${mode==='register'?'new-password':'current-password'}" minlength="6" required></label>`}
    <p id="auth-error" class="hint" role="status"></p><div class="dialog-actions"><button class="secondary" type="submit">${mode==='login'?'Войти':mode==='register'?'Создать аккаунт':'Отправить письмо'}</button></div></form>
    <div class="auth-links">${mode!=='login'?'<button class="linkbtn" data-auth-mode="login">Ко входу</button>':''}
    ${mode!=='register'?'<button class="linkbtn" data-auth-mode="register">Регистрация</button>':''}
    ${mode==='login'?'<button class="linkbtn" data-auth-mode="reset">Забыли пароль?</button>':''}</div>`;
  if(!dlg.open)dlg.showModal();
}
function toast(message){document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),2800);}
function ordered(id){return records.filter(r=>!id||r.exercise===id).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(!a.date&&!b.date?(a.sequence??0)-(b.sequence??0):0));}
function last(id){return ordered(id).at(-1);}
function dateLabel(date){return date ? new Date(date+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}) : 'Из истории · дата неизвестна';}
function recordWeight(r){return r.setWeights ? r.setWeights.map(w=>fmt(w)).join(' / ')+' кг' : weightText(r.exercise,r.weight);}
function volume(r){return r.reps.reduce((sum,n,i)=>sum+n*(r.setWeights?.[i]??r.weight),0);}
function art(){return `<svg class="hero-art" viewBox="0 0 310 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#71815d"/></pattern></defs>
  <rect width="310" height="225" fill="url(#dots)" opacity=".42"/>
  <g transform="translate(165 113) rotate(-23)" fill="none" stroke="#d7f45a">
    <g opacity=".35" stroke-width="1"><ellipse rx="108" ry="99"/><ellipse rx="119" ry="110"/><ellipse rx="132" ry="123"/></g>
    <path d="M-145 -9h290v18h-290z" fill="#344238" stroke-width="2"/>
    <g fill="#28352b" stroke-width="2">
      <rect x="-92" y="-36" width="15" height="72" rx="5"/><rect x="-77" y="-53" width="18" height="106" rx="6"/><rect x="-59" y="-65" width="19" height="130" rx="7"/>
      <rect x="40" y="-65" width="19" height="130" rx="7"/><rect x="59" y="-53" width="18" height="106" rx="6"/><rect x="77" y="-36" width="15" height="72" rx="5"/>
    </g>
    <path d="M-50 -54v108M50 -54v108M-68 -42v84M68 -42v84" stroke-width="1" opacity=".65"/>
  </g></svg>`;}
function shell(){
  const title=navItems.find(n=>n[0]===page)[1];
  const nav=()=>navItems.map(([id,label,ic])=>`<button data-page="${id}" class="${page===id?'active':''}" ${page===id?'aria-current="page"':''}>${icon(ic)}${label}</button>`).join('');
  document.querySelector('#app').innerHTML=`<div class="shell">
    <header class="mobile-header"><div class="brandmark" aria-label="Тренинг">${icon('pulse',24)}</div>
      <details class="mobile-menu"><summary>${icon('menu',20)}<span>Меню</span></summary>
        <div class="mobile-menu-panel"><nav class="nav" aria-label="Разделы">${nav()}</nav>
          <div class="mobile-account account" id="mobile-account">${accountHtml()}</div>
        </div>
      </details>
    </header>
    <aside class="sidebar"><div class="brand"><div class="brandmark">${icon('pulse',26)}</div><div><strong>Тренинг</strong><small>Training journal</small></div></div>
      <div class="nav-label">Рабочее пространство</div>
      <nav class="nav" aria-label="Разделы">${nav()}</nav>
      <div class="sidebar-foot"><b>Локальный журнал</b>${session.user?'Личные данные в Firebase.':'Демонстрационный режим.'}
        <div class="side-actions">${session.user&&legacyRecords().length?'<button data-action="legacy">Импорт из браузера</button>':''}<button data-action="export" title="Экспорт JSON">${icon('download',15)}</button><button data-action="import" title="Импорт JSON">${icon('upload',15)}</button></div>
      </div>
    </aside>
    <main class="main"><header class="topbar"><div class="crumb">Журнал <span> / </span><strong>${title}</strong></div>
      <div class="header-actions"><div id="account" class="account">${accountHtml()}</div>${page==='log'?'':`<button class="primary" data-action="add">${icon('plus',18)} ${entryDraft?'Продолжить запись':'Добавить запись'}</button>`}</div></header>
      <div class="content">${session.user?'':'<div class="demo-banner">Демо · вымышленные данные. Ваши изменения сохраняются на этом устройстве. Войдите, чтобы перенести их в личный журнал.</div>'}<div id="content"></div></div></main></div>
    <input type="file" id="import-file" accept=".json,application/json" hidden>`;
  renderContent();
}
function stat(label,value,note,ic){return `<div class="stat"><div class="stat-label">${icon(ic,16)}${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;}
function exerciseSelect(id,attr='data-exercise'){return `<select class="select" ${attr} aria-label="Упражнение">${exercises.map(e=>`<option value="${e.id}" ${id===e.id?'selected':''}>${e.name}</option>`).join('')}</select>`;}
function dayFilter(attr,selectedDay){
  return `<select class="select" ${attr} aria-label="Фильтр по дню тренировки">${['all','monday','friday','other'].map(day=>`<option value="${day}" ${day===selectedDay?'selected':''}>${day==='all'?'Все дни':dayName(day)}</option>`).join('')}</select>`;
}
const overviewMetrics={reps:['Повторы','повт.'],sets:['Подходы','подх.'],weight:['Вес','кг'],volume:['Объём нагрузки','кг·повт.']};
const overviewPeriods={fortnight:['2 недели',14],month:['Месяц',30],all:['Всё время',null]};
function chartRange(){
  const days=overviewPeriods[overviewPeriod][1];
  if(!days)return {start:null,end:null};
  const demoOnly=records.length>0&&records.every(r=>r.source==='demo');
  const end=demoOnly?(records.map(r=>r.date).filter(Boolean).sort().at(-1)||today()):today();
  const start=new Date(Date.parse(end+'T00:00:00Z')-(days-1)*86400000).toISOString().slice(0,10);
  return {start,end};
}
function generalChartData(){
  const bySession=new Map();
  for(const record of records){
    if(!record.date)continue;
    const key=record.date+'|'+record.day;
    if(!bySession.has(key))bySession.set(key,{date:record.date,day:record.day,records:[]});
    bySession.get(key).records.push(record);
  }
  const exerciseIds=exercises.map(item=>item.id);
  const datedSessions=[...bySession.values()].sort((a,b)=>a.date.localeCompare(b.date));
  const {start,end}=chartRange();
  const sessions=datedSessions.filter(session=>(!start||session.date>=start&&session.date<=end)&&(overviewDay==='all'||session.day===overviewDay)).map(session=>{
    const values={};
    for(const exercise of exerciseIds){
      const entries=session.records.filter(record=>record.exercise===exercise);
      if(!entries.length){values[exercise]=null;continue;}
      const planned=(plan[session.day]||[]).find(([id])=>id===exercise);
      const actual=overviewMetric==='weight'
        ?(entries.at(-1).setWeights?.at(-1)??entries.at(-1).weight)
        :entries.reduce((sum,record)=>sum+(overviewMetric==='sets'?record.reps.length:overviewMetric==='volume'?volume(record):total(record)),0);
      const target=planned?({weight:planned[1],sets:planned[2],reps:planned[2]*planned[3],volume:planned[1]*planned[2]*planned[3]})[overviewMetric]:null;
      values[exercise]={actual,target};
    }
    return {date:session.date,day:session.day,exercises:values};
  });
  return {exerciseIds,sessions};
}
function generalChart(){
  const {exerciseIds,sessions}=generalChartData();
  const undated=records.filter(r=>!r.date).length;
  const dateNote=undated?`<p class="footnote">Без даты: ${undated}. Эти записи доступны в журнале и не отображаются на графике.</p>`:'';
  if(!sessions.length)return '<div class="empty">Нет записей за этот период для выбранного дня.</div>'+dateNote;
  const [metricName,unit]=overviewMetrics[overviewMetric];
  const left=50,rightMargin=50;
  const minWidth=left+Math.max(0,sessions.length-1)*78+rightMargin;
  const width=Math.max(510,minWidth);
  const right=width-rightMargin,base=151,height=126;
  const scaleIds=overviewExercise?[overviewExercise]:exerciseIds;
  const maxValue=Math.max(0,...sessions.flatMap(s=>scaleIds.flatMap(id=>s.exercises[id]?[s.exercises[id].actual]:[])));
  const tickStep=overviewMetric==='reps'||overviewMetric==='sets'
    ?Math.max(1,Math.ceil(maxValue/4))
    :Math.max(1,Math.ceil(maxValue/5))*5/4;
  const ceiling=4*tickStep;
  const x=i=>sessions.length===1?(left+right)/2:left+i*(right-left)/(sessions.length-1);
  const y=value=>base-value/ceiling*height;
  const dateLabels=sessions.map(session=>{
    const date=new Date(session.date+'T12:00:00');
    return {
      weekday:date.toLocaleDateString('ru-RU',{weekday:'short'}),
      date:date.toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'})
    };
  });
  const line=exercise=>{
    let path='',active=false;
    sessions.forEach((session,index)=>{
      const value=session.exercises[exercise]?.actual;
      if(value==null){active=false;return;}
      path+=(active?'L':'M')+x(index)+' '+y(value)+' ';
      active=true;
    });
    return path.trim();
  };
  let grid='';
  for(let i=0;i<=4;i++){
    const value=i*tickStep, yy=y(value);
    grid+=`<line x1="${left}" y1="${yy}" x2="${right}" y2="${yy}" stroke="#e0e5dc" stroke-dasharray="4 4"/><text x="${left-7}" y="${yy+4}" text-anchor="end" fill="#66716c" font-size="10">${fmt(value)}</text>`;
  }
  let series='';
  for(const exercise of exerciseIds){
    const color=exerciseColors[exercise]||'#66716c';
    const actualPath=line(exercise);
    if(!actualPath)continue;
    let highlights='',points='';
    sessions.forEach((session,index)=>{
      const point=session.exercises[exercise];if(!point)return;
      const difference=point.target==null?null:point.actual-point.target;
      const statusText=difference==null?'нет цели в плане':difference<0?'ниже плана':difference>0?'выше плана':'точно по плану';
      const label=`${dateLabels[index].weekday} · ${dateLabels[index].date}`;
      const position=`cx="${x(index)}" cy="${y(point.actual)}"`;
      if(difference){
        highlights+=`<circle ${position} r="9" fill="${difference<0?'#c84646':'#18834a'}" fill-opacity=".26"/>`;
      }
      points+=`<circle ${position} r="3" fill="${color}" stroke="white" stroke-width="1"><title>${ex(exercise).name} · ${label}: ${fmt(point.actual)} ${unit} · ${statusText}</title></circle>`;
    });
    const muted=overviewExercise&&overviewExercise!==exercise;
    series+=`<g class="chart-series ${muted?'muted':''}" data-chart-exercise="${exercise}" tabindex="${muted?'-1':'0'}" role="button" aria-label="Выделить: ${esc(ex(exercise).name)}" aria-pressed="${overviewExercise===exercise}" ${muted?'aria-hidden="true"':''}>
      <g aria-hidden="true" pointer-events="none">${highlights}<path d="${actualPath}" fill="none" stroke="${color}" stroke-width="${overviewExercise===exercise?'3':'1.5'}" stroke-linejoin="round"/>${points}</g>
      <path d="${actualPath}" fill="none" stroke="transparent" stroke-width="16" stroke-linecap="round" pointer-events="stroke"/>
      ${sessions.map((s,i)=>s.exercises[exercise]?`<circle cx="${x(i)}" cy="${y(s.exercises[exercise].actual)}" r="9" fill="transparent"><title>${esc(ex(exercise).name)} · ${dateLabels[i].date}: ${fmt(s.exercises[exercise].actual)} ${unit}</title></circle>`:'').join('')}
    </g>`;
  }
  const labels=sessions.map((session,index)=>{
    const label=dateLabels[index];
    return `<text x="${x(index)}" y="175" text-anchor="middle" fill="#66716c" font-size="9">${label.weekday}</text><text x="${x(index)}" y="193" text-anchor="middle" fill="#66716c" font-size="10" font-weight="600">${label.date}</text>`;
  }).join('');
  const legend=exerciseIds.map(id=>
    `<button class="chart-legend-item ${overviewExercise&&overviewExercise!==id?'muted':''}" data-chart-exercise="${id}" aria-pressed="${overviewExercise===id}"><i class="dot" style="background:${exerciseColors[id]||'#66716c'}"></i>${ex(id).name}</button>`
  ).join('');
  const selectionNote=overviewExercise&&!sessions.some(s=>s.exercises[overviewExercise])?`<p class="footnote">Нет данных для упражнения «${esc(ex(overviewExercise).name)}» за выбранный период.</p>`:'';
  return `<div class="chart chart-scroll"><svg viewBox="0 0 ${width} 210" style="min-width:${minWidth}px" role="group" aria-label="${metricName} по упражнениям · ${overviewPeriods[overviewPeriod][0]}">${grid}${series}${labels}</svg></div><div class="legend chart-legend">${legend}</div>${selectionNote}${dateNote}<details class="chart-info"><summary class="ghost">Инфо о графике</summary><p class="footnote">Нажмите на линию или упражнение в легенде, чтобы выделить его. Повторный клик покажет все линии. Красный круг — ниже плана, зелёный — выше. По горизонтали — день недели и полная дата. Для подтягиваний вес и объём учитывают только дополнительную нагрузку.</p></details>`;
}
function chartPanel(){return `<section class="panel"><div class="panel-head"><div><h2>Общая динамика</h2><p class="sub">General view · фактические результаты всех упражнений</p></div></div><div class="chart-controls"><label>Показатель <select class="select" data-overview-metric aria-label="Показатель графика">${Object.entries(overviewMetrics).map(([value,[label]])=>`<option value="${value}" ${overviewMetric===value?'selected':''}>${label}</option>`).join('')}</select></label>${dayFilter('data-overview-day',overviewDay)}<label>Период <select class="select" data-overview-period aria-label="Период графика">${Object.entries(overviewPeriods).map(([value,[label]])=>`<option value="${value}" ${overviewPeriod===value?'selected':''}>${label}</option>`).join('')}</select></label></div><div id="chart-body">${generalChart()}</div></section>`;}
function refreshGeneralChart(focusSelector=null){
  const body=document.querySelector('#chart-body');if(!body)return;
  const scroll=body.querySelector?.('.chart-scroll')?.scrollLeft||0;
  body.innerHTML=generalChart();
  const chart=body.querySelector?.('.chart-scroll');if(chart)chart.scrollLeft=scroll;
  if(focusSelector)body.querySelector?.(focusSelector)?.focus({preventScroll:true});
}
function toggleChartExercise(id,fromLegend=false){
  if(!ex(id))return;
  overviewExercise=overviewExercise===id?null:id;
  refreshGeneralChart((fromLegend?'.chart-legend-item':'.chart-series')+'[data-chart-exercise="'+id+'"]');
}
function nextPanel(){
  const picks=plan.monday.slice(0,4).map(([id,w,n,r])=>[id,weightText(id,w)+' · цель '+n+'×'+r]);
  return `<section class="panel"><div class="panel-head"><div><h2>Следующие цели</h2><p class="sub">Понедельник · из плана</p></div></div><div class="next-list">${picks.map(([id,n])=>`<div class="next-item"><div><b>${ex(id).name}</b><small>${n}</small></div><span class="pill">План</span></div>`).join('')}</div><button class="linkbtn" data-page="plan">Весь план →</button></section>`;
}
function overview(){
  const count=new Set(records.map(r=>r.exercise)).size;
  return `<section class="hero"><div class="hero-copy"><div class="eyebrow">Силовые тренировки</div><h1>Сила и объём</h1><p>Два тренировочных дня в неделю. Отслеживайте рабочие веса, повторения и восстановление.</p></div>${art()}</section>
    <div class="section-title"><div><h2>Сводка</h2><p class="sub">Ваш текущий журнал</p></div></div>
    <div class="cards">${stat('Дней по плану','2','Пн и Пт','calendar')}${stat('Записей',records.length,'Включая историю','log')}${stat('Упражнений',count,'С записями','layers')}</div>
    <div class="dashboard-grid">${chartPanel()}${nextPanel()}</div>
    <p class="footnote">Цели плана учитываются отдельно от выполненной работы.</p>`;
}
const workoutFields={weight:{label:'Вес, кг',min:0,max:2000,step:0.1},sets:{label:'Подходы',min:1,max:30,step:1},reps:{label:'Повторы',min:1,max:1000,step:1}};
function workoutRepButtons(row,index){
  return row.reps.map((reps,set)=>`<button class="metric-edit" data-inline="${index}:reps:${set}" aria-label="Изменить повторы, подход ${set+1}: ${esc(ex(row.exercise).name)}"><small>Подход ${set+1}</small><b>${fmt(reps)}</b></button>`).join('');
}
function workoutOrder(rows){
  return rows.map((row,index)=>({row,index})).sort((a,b)=>Number(a.row.done)-Number(b.row.done)||a.index-b.index);
}
function voiceControls(value,key){
  return `<div class="voice-controls" data-voice="${key}">
    ${value?`<audio controls preload="none" src="${esc(value)}"></audio>`:''}
    <button type="button" class="ghost" data-voice-action="record">${value?'Записать заново':'Записать голосом'}</button>
    ${value?'<button type="button" class="ghost" data-voice-action="remove">Удалить аудио</button>':''}
    <small>До 15 секунд</small></div>`;
}
function workoutComment(row,index,journal){
  const key=(journal?'journal':'workout')+':'+index;
  return `<details class="workout-comment" ${row.note||row.voiceNote?'open':''}><summary>Комментарий</summary>
    <label class="field">Текст<textarea data-workout-note="${key}" maxlength="4000" rows="2" placeholder="Техника, самочувствие">${esc(row.note||'')}</textarea></label>
    ${voiceControls(row.voiceNote,key)}</details>`;
}
function voiceTarget(key){
  if(key==='edit')return editVoiceState;
  const [kind,index]=key.split(':');
  return (kind==='journal'?entryDraft?.rows:kind==='workout'?workoutDraft:null)?.[Number(index)];
}
function stopVoiceRecording(){
  if(!voiceRecording)return;
  const current=voiceRecording;
  if(current.recorder?.state==='recording')current.recorder.stop();
  else if(!current.recorder){current.cancelled=true;voiceRecording=null;}
}
async function handleVoiceAction(button){
  const controls=button.closest('[data-voice]'), key=controls?.dataset.voice, target=voiceTarget(key||'');
  if(!target)return;
  const action=button.dataset.voiceAction;
  if(action==='stop'){stopVoiceRecording();return;}
  if(voiceRecording){toast('Сначала завершите текущую запись');return;}
  const refresh=()=>{if(controls.isConnected)controls.outerHTML=voiceControls(target.voiceNote,key);};
  const changed=()=>{
    if(key!=='edit')target.changed=true;
    if(key.startsWith('workout:'))workoutModified=true;
    if(key==='edit'){
      const form=document.querySelector('#entry-form');
      if(form)captureEntryDraft(form);
    }else persistLocal();
    refresh();
  };
  if(action==='remove'){delete target.voiceNote;changed();return;}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('Запись голоса недоступна в этом браузере');return;}
  const current={};voiceRecording=current;
  button.disabled=true;
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(current.cancelled||!controls.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
    const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus']
      .find(type=>MediaRecorder.isTypeSupported(type));
    const recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),audioBitsPerSecond:48000});
    current.recorder=recorder;
    const chunks=[];
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recorder.onerror=()=>{toast('Ошибка записи голоса');stopVoiceRecording();};
    recorder.onstop=()=>{
      clearTimeout(current.timer);stream.getTracks().forEach(t=>t.stop());voiceRecording=null;
      const blob=new Blob(chunks,{type:(recorder.mimeType||mime||'audio/mp4').split(';')[0]});
      const reader=new FileReader();
      reader.onload=()=>{
        if(!validVoiceNote(reader.result)||reader.result.length>maxVoiceLength){toast('Запись слишком большая. Запишите короче.');refresh();return;}
        if(voiceTarget(key)!==target)return;
        target.voiceNote=reader.result;changed();
      };
      reader.onerror=()=>{toast('Не удалось сохранить аудио');refresh();};
      reader.readAsDataURL(blob);
    };
    recorder.start();
    controls.innerHTML='<button type="button" class="secondary" data-voice-action="stop">Остановить запись</button><small>Идёт запись</small>';
    current.timer=setTimeout(stopVoiceRecording,15000);
  }catch{
    stream?.getTracks().forEach(t=>t.stop());
    voiceRecording=null;button.disabled=false;toast('Не удалось включить микрофон. Проверьте разрешение в настройках браузера.');
  }
}
function workoutPanel(rows,day,journal=false){
  const completed=rows.filter(a=>a.done).length, prefix=journal?'journal':'workout';
  return `<section class="workout-panel"><div class="workout-progress"><div><h2>План · ${dayName(day)}</h2><p class="sub">Отметьте выполненные упражнения. Нажмите на число, чтобы изменить его.</p></div><strong id="${prefix}-count">${completed} / ${rows.length}</strong></div>
    <div class="progress-track"><div id="${prefix}-bar" style="width:${rows.length?100*completed/rows.length:0}%"></div></div>
    <div class="workout-list">${workoutOrder(rows).map(({row:a,index:i})=>`<article class="workout-row ${a.done?'done':''}"><label class="workout-check"><input type="checkbox" data-workout-check="${i}" ${a.done?'checked':''} aria-label="Выполнено: ${esc(ex(a.exercise).name)}"><span aria-hidden="true">✓</span></label>
      <div class="workout-name"><b>${esc(ex(a.exercise).name)}</b><small>${esc(ex(a.exercise).es)}</small></div>
      <div class="workout-metrics">${['weight','sets'].map(field=>`<button class="metric-edit" data-inline="${i}:${field}" aria-label="Изменить ${workoutFields[field].label}: ${esc(ex(a.exercise).name)}"><small>${field==='weight'&&a.exercise==='pull'?'Доп. вес, кг':workoutFields[field].label}</small><b>${fmt(field==='sets'?a.reps.length:a.weight)}</b></button>`).join('')}
      <div class="workout-reps" role="group" aria-label="Повторы по подходам: ${esc(ex(a.exercise).name)}"><small>Повторы по подходам</small><div class="workout-rep-buttons">${workoutRepButtons(a,i)}</div></div></div>
      ${workoutComment(a,i,journal)}</article>`).join('')}</div>
    <div class="workout-footer"><p class="sub">В журнал попадут только отмеченные упражнения.</p><div class="workout-footer-actions"><button class="ghost" data-action="${journal?'reset-journal-workout':'reset-workout'}">Сбросить</button><button class="save-workout" data-action="${journal?'save-journal-workout':'save-workout'}" ${completed?'':'disabled'}>${icon('bar')} Сохранить тренировку</button></div></div></section>`;
}
function reorderWorkoutRow(index,journal=false){
  const rows=journal?entryDraft?.rows:workoutDraft;
  const root=document.querySelector(journal?'#entry-dialog':'#content');
  const list=root?.querySelector('.workout-list');
  const row=list?.querySelector('[data-workout-check="'+index+'"]')?.closest('.workout-row');
  if(!rows||!row)return;
  const order=workoutOrder(rows).map(item=>item.index);
  const next=order[order.indexOf(index)+1];
  const before=next==null?null:list.querySelector('[data-workout-check="'+next+'"]')?.closest('.workout-row');
  if(row.nextElementSibling!==before)list.insertBefore(row,before);
}
function workoutPage(){
  const date=new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
  const choices=`<div class="workout-choices" aria-label="Выбор тренировки">${['monday','friday'].map(d=>`<button class="day-choice ${workoutDay===d?'chosen':''}" data-workout-day="${d}" aria-pressed="${workoutDay===d}">${dayName(d)}</button>`).join('')}</div>`;
  const head=`<div class="page-head workout-head"><div class="eyebrow">Сегодня · ${esc(date)}</div><h1>Тренировка</h1><p class="sub">${scheduledDay()?'План на сегодня. При необходимости выберите другой тренировочный день.':'Сегодня нет тренировки по расписанию. Выберите тренировочный день.'}</p></div>`;
  if(!workoutDay)return head+choices+`<section class="panel workout-empty"><div class="empty">Выберите понедельник или пятницу, чтобы открыть упражнения.</div></section>`;
  if(workoutSaved)return head+choices+`<section class="panel workout-success"><div class="eyebrow">Готово</div><h2>Тренировка сохранена</h2><p class="sub">В журнал добавлены выполненные упражнения.</p><div class="dialog-actions"><button class="ghost" data-action="new-workout">Начать заново</button><button class="secondary" data-page="log">Открыть журнал</button></div></section>`;
  return head+choices+workoutPanel(workoutDraft,workoutDay);
}
function updateWorkoutProgress(journal=false){
  const rows=journal?entryDraft.rows:workoutDraft, prefix=journal?'journal':'workout';
  const count=rows.filter(a=>a.done).length;
  const root=journal?document.querySelector('#entry-dialog'):document;
  const label=root.querySelector('#'+prefix+'-count'), bar=root.querySelector('#'+prefix+'-bar');
  const button=root.querySelector('[data-action="'+(journal?'save-journal-workout':'save-workout')+'"]');
  if(label)label.textContent=count+' / '+rows.length;
  if(bar)bar.style.width=(rows.length?100*count/rows.length:0)+'%';
  if(button)button.disabled=!count;
}
function workoutMetricValue(a,field,set){
  return field==='sets'?a.reps.length:field==='reps'?a.reps[set]:a.weight;
}
function syncWorkoutCheck(a,journal=false){
  const index=(journal?entryDraft?.rows:workoutDraft)?.indexOf(a);
  if(index==null||index<0)return;
  const root=document.querySelector(journal?'#entry-dialog':'#content');
  const check=root?.querySelector?.('[data-workout-check="'+index+'"]');
  if(!check?.closest)return;
  check.checked=a.done;
  check.closest('.workout-row')?.classList.toggle('done',a.done);
  updateWorkoutProgress(journal);
}
function applyWorkoutMetric(a,field,value,set,originalReps=a?.reps,journal=false){
  const meta=workoutFields[field];
  if(!a||!meta||!Number.isFinite(value)||value<meta.min||value>meta.max||(field!=='weight'&&!Number.isInteger(value)))return false;
  if(field==='reps'&&(!Number.isInteger(set)||set<0||set>=a.reps.length))return false;
  if(workoutMetricValue(a,field,set)!==value){
    if(field==='sets')a.reps=Array.from({length:value},(_,i)=>originalReps[i]??originalReps.at(-1));
    else if(field==='reps')a.reps[set]=value;
    else a.weight=value;
    if(field==='weight'||field==='sets')delete a.setWeights;
    a.changed=true;a.done=true;if(!journal)workoutModified=true;
    syncWorkoutCheck(a,journal);persistLocal();
  }
  return true;
}
function editWorkoutMetric(button){
  const journal=!!button.closest('#entry-dialog');
  const [index,field,setIndex]=button.dataset.inline.split(':'), a=(journal?entryDraft?.rows:workoutDraft)?.[Number(index)], meta=workoutFields[field];
  if(!a||!meta)return;
  const set=Number(setIndex), original=workoutMetricValue(a,field,set), originalReps=[...a.reps];
  const originalChanged=a.changed, originalDone=a.done, originalModified=workoutModified, originalWeights=a.setWeights?[...a.setWeights]:null;
  const repButtons=button.closest('.workout-metrics').querySelector('.workout-rep-buttons');
  const input=document.createElement('input');
  input.type='number';input.min=meta.min;input.max=meta.max;input.step=meta.step;input.value=original;
  input.className='metric-input';input.setAttribute('aria-label',button.getAttribute('aria-label'));
  let cancel=false;
  input.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();cancel=e.key==='Escape';input.blur();}});
  input.addEventListener('input',()=>{
    if(input.checkValidity()&&applyWorkoutMetric(a,field,input.valueAsNumber,set,originalReps,journal)&&field==='sets'){
      repButtons.innerHTML=workoutRepButtons(a,index);
    }
  });
  input.addEventListener('blur',()=>{
    const n=input.valueAsNumber;
    const previousCount=a.reps.length;
    if(cancel){
      if(field==='weight')a.weight=original;
      else a.reps=originalReps;
      if(originalChanged===undefined)delete a.changed;else a.changed=originalChanged;
      a.done=originalDone;syncWorkoutCheck(a,journal);
      if(originalWeights)a.setWeights=originalWeights;
      workoutModified=originalModified;
      persistLocal();
    }else if(!input.checkValidity()||!applyWorkoutMetric(a,field,n,set,originalReps,journal))toast('Проверьте значение');
    if(field==='sets'&&a.reps.length!==previousCount)repButtons.innerHTML=workoutRepButtons(a,index);
    button.querySelector('b').textContent=fmt(workoutMetricValue(a,field,set));
    input.replaceWith(button);
    reorderWorkoutRow(Number(index),journal);
  },{once:true});
  button.replaceWith(input);input.focus();input.select();
}
function chooseWorkout(day){
  if(!['monday','friday'].includes(day)||day===workoutDay&&!workoutSaved)return;
  const apply=()=>{resetWorkout(day);workoutModified=true;persistLocal();renderContent();};
  if(!workoutSaved&&workoutDraft.some(a=>a.done||a.changed))confirmAction('Сменить план и сбросить текущие отметки и изменения?',apply);
  else apply();
}
function confirmWorkoutReset(){
  if(!workoutDay||workoutSaved)return;
  confirmAction('Сбросить отметки и изменения текущей тренировки? Записи в журнале останутся.',()=>{
    resetWorkout(workoutDay);workoutModified=true;persistLocal();renderContent();
  });
}
function saveWorkout(){
  if(voiceRecording){toast('Сначала завершите запись голоса');return;}
  if(workoutSaved||!workoutDay||!workoutDraft.some(a=>a.done))return;
  const entries=workoutDraft.filter(a=>a.done).map(a=>({id:crypto.randomUUID(),exercise:a.exercise,day:workoutDay,date:today(),weight:a.weight,reps:[...a.reps],note:a.note||'',source:'manual',...(a.voiceNote?{voiceNote:a.voiceNote}:{})}));
  if(!entries.every(validRecord)){toast('Проверьте показатели тренировки');return;}
  records.push(...entries);workoutSaved=true;workoutModified=true;save();renderContent();
  toast(session.user?'Тренировка отправлена на синхронизацию':'Тренировка сохранена в демо');
}
function planPage(){
  return `<div class="page-head"><div class="eyebrow">Программа</div><h1>План тренировок</h1><p class="sub">Рабочие ориентиры из последней версии программы.</p></div>
  <div class="days">${['monday','friday'].map(d=>`<section class="day-card"><div class="eyebrow">${d==='monday'?'Сила и прогресс':'Объём и гипертрофия'}</div><h3>${dayName(d)}</h3>
  ${plan[d].map(([id,w,n,r])=>`<div class="plan-row"><div><b>${ex(id).name}</b><small>${ex(id).es}</small></div><div class="plan-numbers">${n}×${r}<small>${weightText(id,w)}</small></div></div>`).join('')}
  <button class="secondary" data-action="add" data-day="${d}" style="margin-top:14px;width:100%">Записать тренировку</button></section>`).join('')}</div>
  <div class="notice">Плановые веса и повторы могут отличаться от факта. При дискомфорте в спине прекратите тягу и разберитесь с причиной. Для прогрессии сначала закрепите повторы с комфортной техникой.</div>
  <p class="footnote">${references.map(esc).join(' ')}</p>`;
}
function logPage(){
  const list=ordered().reverse().filter(r=>(filter==='all'||r.exercise===filter)&&(logDay==='all'||r.day===logDay));
  return `<div class="page-head"><div class="eyebrow">Записи</div><h1>Журнал</h1><p class="sub">История результатов: вес, повторы по подходам и заметки.</p><button class="secondary log-add" data-action="add">${icon('plus',18)} ${entryDraft?'Продолжить тренировку':'Добавить тренировку'}</button></div>
    <div class="filters">${dayFilter('data-log-day',logDay)}<select class="select" data-filter aria-label="Фильтр по упражнению"><option value="all">Все упражнения</option>${exercises.map(e=>`<option value="${e.id}" ${filter===e.id?'selected':''}>${e.name}</option>`).join('')}</select></div>
    <div class="log-list">${list.length?list.map(r=>`<article class="log-row"><div><b>${ex(r.exercise)?.name||''}</b>
    <small>${dateLabel(r.date)} · ${dayName(r.day)} · ${r.source==='history'?'История':'Запись'}</small>
    <dl class="log-metrics">
      <div><dt>Вес</dt><dd>${recordWeight(r)}</dd></div>
      <div><dt>Подходы</dt><dd>${r.reps.length}</dd></div>
      <div><dt>Повторы · всего</dt><dd>${total(r)}</dd>${r.reps.length>1?`<small>По подходам: ${r.reps.join(' · ')}</small>`:''}</div>
    </dl>${r.note?`<small>${esc(r.note)}</small>`:''}${r.voiceNote?`<audio controls preload="none" src="${esc(r.voiceNote)}"></audio>`:''}</div>
    <div class="actions"><button class="iconbtn" data-edit="${esc(r.id)}" aria-label="Редактировать">${icon('edit',17)}</button><button class="iconbtn" data-delete="${esc(r.id)}" aria-label="Удалить">${icon('trash',17)}</button></div></article>`).join(''):`<div class="empty">${filter==='all'&&logDay==='all'?'Записей пока нет.':'Нет записей по выбранным фильтрам.'}</div>`}</div>
    <div class="side-actions">${session.user&&legacyRecords().length?'<button class="ghost" data-action="legacy">Импорт из браузера</button>':''}<button class="ghost" data-action="export">Экспорт JSON</button><button class="ghost" data-action="import">Импорт JSON</button></div>`;
}
function renderContent(){document.querySelector('#content').innerHTML=({workout:workoutPage,overview,log:logPage,plan:planPage}[page])();}
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function makeJournalWorkout(day,date=today()){
  return {kind:'workout',day,date,rows:makeWorkout(day)};
}
function migrateJournalDraft(old,day){
  if(old?.kind==='workout')return old;
  const d=['monday','friday'].includes(old?.day)?old.day:day;
  const draft=makeJournalWorkout(d,old?.date||today());
  if(old?.exercise&&!old.editingId){
    const reps=String(old.reps||'').split(/[,;–\-\s]+/).filter(Boolean).map(Number);
    const weights=old.setWeights?.trim()?old.setWeights.split(';').map(w=>Number(w.trim().replace(',','.'))):null;
    const row={exercise:old.exercise,weight:Number(old.weight),reps,done:true,note:old.note||'',...(weights?{setWeights:weights}:{})};
    if(validRecord({id:'draft',day:d,date:null,source:'manual',...row}))draft.rows=[row];
  }
  if(old?.kind==='training'&&Array.isArray(old.rows)){
    const rows=old.rows.map(r=>{
      const reps=r.reps.split(/[,;–\-\s]+/).filter(Boolean).map(Number);
      const weights=r.setWeights.trim()?r.setWeights.split(';').map(w=>Number(w.trim().replace(',','.'))):null;
      return {exercise:r.exercise,weight:Number(r.weight),reps,done:true,...(weights?{setWeights:weights}:{}),...(r.note?{note:r.note}:{})};
    });
    if(rows.length&&rows.every(r=>validRecord({id:'draft',day:d,date:null,source:'manual',...r})))draft.rows=rows;
  }
  return draft;
}
function renderJournalWorkout(){
  const dlg=document.querySelector('#entry-dialog'), draft=entryDraft;
  dlg.innerHTML=`<div class="dialog-head"><h2>Добавить тренировку</h2><button class="iconbtn" data-action="close-entry" aria-label="Закрыть">${icon('close',18)}</button></div>
    <div class="journal-workout-meta"><div class="field">День тренировки<div class="workout-choices">${['monday','friday'].map(d=>`<button class="day-choice ${draft.day===d?'chosen':''}" data-journal-day="${d}" aria-pressed="${draft.day===d}">${dayName(d)}</button>`).join('')}</div></div>
    <label class="field">Дата<input type="date" id="journal-workout-date" value="${esc(draft.date)}" required></label></div>
    ${workoutPanel(draft.rows,draft.day,true)}
    <div class="dialog-actions"><button class="ghost" data-action="close-entry">Закрыть</button></div>`;
}
function openTraining(day='monday'){
  editing=null;
  entryDraft=migrateJournalDraft(entryDraft,['monday','friday'].includes(day)?day:'monday');
  renderJournalWorkout();
  document.querySelector('#entry-dialog').showModal();
}
function chooseJournalWorkout(day){
  if(!['monday','friday'].includes(day)||entryDraft?.kind!=='workout'||entryDraft.day===day)return;
  const change=()=>{entryDraft=makeJournalWorkout(day,entryDraft.date);persistLocal();renderJournalWorkout();};
  if(entryDraft.rows.some(r=>r.done||r.changed))confirmAction('Сменить план и сбросить изменения в форме?',change);
  else change();
}
function resetJournalWorkout(){
  if(entryDraft?.kind!=='workout')return;
  confirmAction('Сбросить отметки и изменения в форме?',()=>{
    entryDraft=makeJournalWorkout(entryDraft.day,entryDraft.date);persistLocal();renderJournalWorkout();
  });
}
function saveJournalWorkout(){
  if(voiceRecording){toast('Сначала завершите запись голоса');return;}
  if(entryDraft?.kind!=='workout')return;
  const date=document.querySelector('#journal-workout-date')?.value||entryDraft.date;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){toast('Укажите дату тренировки');return;}
  const entries=entryDraft.rows.filter(r=>r.done).map(r=>({id:crypto.randomUUID(),exercise:r.exercise,
    day:entryDraft.day,date,weight:r.weight,reps:[...r.reps],note:r.note||'',source:'manual',
    ...(r.voiceNote?{voiceNote:r.voiceNote}:{}),
    ...(r.setWeights?{setWeights:[...r.setWeights]}:{})}));
  if(!entries.length||!entries.every(validRecord)){toast('Проверьте показатели тренировки');return;}
  records.push(...entries);entryDraft=null;
  const ok=save();document.querySelector('#entry-dialog').close();renderContent();
  if(ok)toast(session.user?'Тренировка отправлена на синхронизацию':'Тренировка сохранена в демо');
}
function openEntry(id=null,day='monday'){
  if(!id){openTraining(day);return;}
  const draft=entryDraft?.editingId===id?entryDraft:null;
  const draftId=draft?.editingId&&records.some(r=>r.id===draft.editingId)?draft.editingId:null;
  editing=id||draftId;
  const old=records.find(r=>r.id===editing);
  const exercise=draft?.exercise||old?.exercise||(page==='overview'?selected:'bench');
  const d=draft?.day||old?.day||day, p=plan[d]?.find(a=>a[0]===exercise);
  const date=draft?.date??(old?old.date||'':today());
  const weight=draft?.weight??old?.weight??p?.[1]??0;
  const setWeights=draft?.setWeights??old?.setWeights?.join('; ')??'';
  const reps=draft?.reps??old?.reps.join(', ')??(p?Array(p[2]).fill(p[3]).join(', '):'');
  const note=draft?.note??old?.note??'';
  editVoiceState={voiceNote:draft?draft.voiceNote:old?.voiceNote};
  const dlg=document.querySelector('#entry-dialog');
  dlg.innerHTML=`<div class="dialog-head"><h2>${old?'Редактировать запись':'Новая запись'}</h2><button class="iconbtn" data-action="close-entry" aria-label="Закрыть">${icon('close',18)}</button></div>
  <form id="entry-form">
    <label class="field">Упражнение${exerciseSelect(exercise,'name="exercise"')}</label>
    <div class="form-grid"><label class="field">День<select name="day" class="select">${['monday','friday','other'].map(v=>`<option value="${v}" ${v===d?'selected':''}>${dayName(v)}</option>`).join('')}</select></label>
    <label class="field">Дата<input type="date" name="date" value="${esc(date)}" ${old?.source==='history'?'':'required'}></label></div>
    <label class="field">Вес, кг<input name="weight" type="number" min="0" max="2000" step="0.1" required value="${esc(weight)}"><span class="hint">Для подтягиваний укажите дополнительный вес, 0 — свой вес.</span></label>
    <label class="field">Вес по подходам (необязательно)<input name="setWeights" value="${esc(setWeights)}" placeholder="27; 23; 23"><span class="hint">Если вес менялся, перечислите его через точку с запятой.</span></label>
    <label class="field">Повторы по подходам<input name="reps" required value="${esc(reps)}" placeholder="8, 8, 7"><span class="hint">Введите фактические повторы через запятую.</span></label>
    <label class="field">Заметка<textarea name="note" rows="2" maxlength="4000" placeholder="Техника, самочувствие, запас повторов">${esc(note)}</textarea></label>
    ${voiceControls(editVoiceState.voiceNote,'edit')}
    <div class="dialog-actions"><button type="button" class="ghost" data-action="close-entry">Отмена</button><button class="secondary" type="submit">Сохранить</button></div>
  </form>`;
  dlg.showModal();
}
function captureEntryDraft(form){
  if(editing&&entryDraft?.kind==='training')return;
  entryDraft={
    editingId:editing||null,
    exercise:String(form.elements.exercise.value),
    day:String(form.elements.day.value),
    date:String(form.elements.date.value),
    weight:String(form.elements.weight.value),
    setWeights:String(form.elements.setWeights.value),
    reps:String(form.elements.reps.value),
    note:String(form.elements.note.value),
    ...(editVoiceState?.voiceNote?{voiceNote:editVoiceState.voiceNote}:{})
  };
  persistLocal();
  const button=document.querySelector('.header-actions [data-action="add"]');
  if(button?.lastChild)button.lastChild.textContent=entryDraft?' Продолжить запись':' Добавить запись';
}
function confirmAction(message,fn){
  pendingConfirm=fn;const dlg=document.querySelector('#confirm-dialog');
  dlg.innerHTML=`<h2>Подтверждение</h2><p class="sub" style="margin:12px 0">${esc(message)}</p><div class="dialog-actions"><button class="ghost" data-action="cancel-confirm">Отмена</button><button class="secondary" data-action="confirm">Подтвердить</button></div>`;dlg.showModal();
}
function exportData(){
  const blob=new Blob([JSON.stringify({version:1,records,plan},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download='training-journal-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validRecord(r){
  return !!r&&typeof r.id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(r.id)&&!!ex(r.exercise)
    &&['monday','friday','other'].includes(r.day)&&Number.isFinite(r.weight)&&r.weight>=0&&r.weight<=2000
    &&Array.isArray(r.reps)&&r.reps.length>0&&r.reps.length<=30&&r.reps.every(validRep)
    &&(r.setWeights==null||Array.isArray(r.setWeights)&&r.setWeights.length===r.reps.length&&r.setWeights.every(w=>Number.isFinite(w)&&w>=0&&w<=2000))
    &&(r.note==null||typeof r.note==='string'&&r.note.length<=4000)
    &&validVoiceNote(r.voiceNote)
    &&(r.date===null||typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date));
}
document.addEventListener('click',e=>{
  const menu=document.querySelector('.mobile-menu');
  if(menu?.open&&!e.target.closest('.mobile-menu'))menu.open=false;
  const chartItem=e.target.closest('[data-chart-exercise]');
  if(chartItem){toggleChartExercise(chartItem.dataset.chartExercise,!!chartItem.closest('.chart-legend-item'));return;}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.voiceAction){handleVoiceAction(b);return;}
  if(b.closest('.mobile-menu')&&b.dataset.action)menu.open=false;
  if(b.dataset.journalDay){chooseJournalWorkout(b.dataset.journalDay);return;}
  if(b.dataset.workoutDay){chooseWorkout(b.dataset.workoutDay);return;}
  if(b.dataset.inline){editWorkoutMetric(b);return;}
  if(b.dataset.authMode){openAuth(b.dataset.authMode);return;}
  if(b.dataset.page){stopVoiceRecording();page=b.dataset.page;shell();window.scrollTo(0,0);return;}
  if(b.dataset.edit){openEntry(b.dataset.edit);return;}
  if(b.dataset.delete){const id=b.dataset.delete;confirmAction('Удалить эту запись из журнала?',()=>{records=records.filter(r=>r.id!==id);save();renderContent();toast('Запись удалена');});return;}
  switch(b.dataset.action){
    case 'google-signin':{
      b.disabled=true;
      window.journalAuth?.signInGoogle().then(result=>{
        if(result.ok)document.querySelector('#auth-dialog').close();
        else document.querySelector('#auth-error').textContent=result.message;
      }).finally(()=>{b.disabled=false;});break;
    }
    case 'save-workout':saveWorkout();break;
    case 'save-journal-workout':saveJournalWorkout();break;
    case 'reset-journal-workout':resetJournalWorkout();break;
    case 'reset-workout':confirmWorkoutReset();break;
    case 'new-workout':resetWorkout(workoutDay);persistLocal();renderContent();break;
    case 'signin':window.journalAuth?.signIn();break;
    case 'close-auth':document.querySelector('#auth-dialog').close();break;
    case 'signout':window.journalAuth?.signOut();break;
    case 'retry':window.journalAuth?.retry();break;
    case 'legacy':{
      const incoming=legacyRecords();
      confirmAction('Добавить записи из этого браузера в ваш личный журнал? Совпадающие ID будут пропущены.',()=>{
        records.push(...incoming.filter(r=>!records.some(existing=>existing.id===r.id)));save();renderContent();toast('Записи добавлены в очередь синхронизации');
      });break;
    }
    case 'add':openEntry(null,b.dataset.day||scheduledDay()||'monday');break;
    case 'close-entry':document.querySelector('#entry-dialog').close();break;
    case 'cancel-confirm':document.querySelector('#confirm-dialog').close();pendingConfirm=null;break;
    case 'confirm':document.querySelector('#confirm-dialog').close();if(pendingConfirm){const f=pendingConfirm;pendingConfirm=null;f();}break;
    case 'export':exportData();break;
    case 'import':document.querySelector('#import-file').click();break;
  }
});
document.querySelector('#entry-dialog').addEventListener('close',stopVoiceRecording);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoiceRecording();});
document.addEventListener('keydown',e=>{
  const series=e.target.closest('.chart-series[data-chart-exercise]');
  if(series&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault();toggleChartExercise(series.dataset.chartExercise);return;
  }
  if(e.key==='Escape'){
    const menu=document.querySelector('.mobile-menu');
    if(menu?.open){menu.open=false;menu.querySelector('summary')?.focus();}
  }
});
document.addEventListener('input',e=>{
  if(e.target.matches('[data-workout-note]')){
    const key=e.target.dataset.workoutNote, row=voiceTarget(key);
    if(row){row.note=e.target.value;row.changed=true;if(key.startsWith('workout:'))workoutModified=true;persistLocal();}
  }
  const form=e.target.closest('#entry-form');
  if(form)captureEntryDraft(form);
  if(e.target.id==='journal-workout-date'&&entryDraft?.kind==='workout'){
    entryDraft.date=e.target.value;persistLocal();
  }
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.matches('[data-workout-check]')){
    const journal=!!t.closest('#entry-dialog');
    const a=(journal?entryDraft?.rows:workoutDraft)?.[Number(t.dataset.workoutCheck)];
    if(a){a.done=t.checked;if(!journal)workoutModified=true;persistLocal();t.closest('.workout-row').classList.toggle('done',a.done);updateWorkoutProgress(journal);reorderWorkoutRow(Number(t.dataset.workoutCheck),journal);}
  }
  if(t.matches('[data-overview-metric]')){overviewMetric=t.value;refreshGeneralChart();}
  if(t.matches('[data-overview-day]')){overviewDay=t.value;refreshGeneralChart();}
  if(t.matches('[data-overview-period]')){overviewPeriod=t.value;refreshGeneralChart();}
  if(t.matches('[data-filter]')){filter=t.value;renderContent();}
  if(t.matches('[data-log-day]')){logDay=t.value;renderContent();}
  if(t.id==='journal-workout-date'&&entryDraft?.kind==='workout'){entryDraft.date=t.value;persistLocal();}
  if(t.closest('#entry-form')&&(t.name==='exercise'||t.name==='day')){
    const f=t.form,d=f.elements.day.value,id=f.elements.exercise.value,p=plan[d]?.find(a=>a[0]===id);
    if(p){f.elements.weight.value=p[1];f.elements.reps.value=Array(p[2]).fill(p[3]).join(', ');}
    captureEntryDraft(f);
  }
  if(t.id==='import-file'&&t.files[0]){
    try{const data=JSON.parse(await t.files[0].text());const rows=data.records;
      if(data.version!==1||!Array.isArray(rows)||!rows.every(validRecord)||new Set(rows.map(r=>r.id)).size!==rows.length||(data.plan&&!validPlan(data.plan)))throw Error();
      confirmAction('Заменить текущий журнал импортированными записями ('+rows.length+')?',()=>{records=rows;if(data.plan){plan=data.plan;resetWorkout(workoutDay);}save();shell();toast('Журнал импортирован');});
    }catch{toast('Файл не соответствует формату журнала');}t.value='';
  }
});
document.addEventListener('submit',e=>{
  if(e.target.id==='auth-form'){
    e.preventDefault();
    const form=e.target, f=new FormData(form), button=form.querySelector('button[type="submit"]'), mode=authMode;
    button.disabled=true;
    window.journalAuth.authenticate(mode,String(f.get('email')),String(f.get('password')||'')).then(result=>{
      if(result.ok && mode!=='reset')document.querySelector('#auth-dialog').close();
      else document.querySelector('#auth-error').textContent=result.message;
    }).finally(()=>{button.disabled=false;});
    return;
  }
  if(e.target.id!=='entry-form')return;e.preventDefault();
  if(voiceRecording){toast('Сначала завершите запись голоса');return;}
  const f=new FormData(e.target), reps=String(f.get('reps')).split(/[,;–\-\s]+/).filter(Boolean).map(Number);
  const old=records.find(r=>r.id===editing);
  const rawWeights=String(f.get('setWeights')||'').trim();
  const setWeights=rawWeights?rawWeights.split(';').map(s=>s.trim()===''?NaN:Number(s.trim().replace(',','.'))):null;
  const r={id:old?.id||crypto.randomUUID(),exercise:f.get('exercise'),day:f.get('day'),date:f.get('date')||null,weight:Number(f.get('weight')),reps,note:String(f.get('note')),source:old?.source==='demo'?'manual':old?.source||'manual',...(old?.sequence!=null?{sequence:old.sequence}:{}),...(setWeights?{setWeights}:{}),...(editVoiceState?.voiceNote?{voiceNote:editVoiceState.voiceNote}:{})};
  if(!validRecord(r)){toast('Проверьте вес и число повторений');return;}
  if(old)records[records.indexOf(old)]=r;else records.push(r);
  if(entryDraft?.kind!=='training')entryDraft=null;
  const ok=save();document.querySelector('#entry-dialog').close();selected=r.exercise;renderContent();
  const add=document.querySelector('.header-actions [data-action="add"]');if(add?.lastChild)add.lastChild.textContent=' Добавить запись';
  if(ok)toast(session.user?'Запись отправлена на синхронизацию':'Изменено в демо');
});
function validPlan(p){
  return p && ['monday','friday'].every(d=>Array.isArray(p[d])&&p[d].length<=20&&p[d].every(a=>Array.isArray(a)&&a.length===4&&!!ex(a[0])&&Number.isFinite(a[1])&&a[1]>=0&&a[1]<=2000&&Number.isInteger(a[2])&&a[2]>0&&a[2]<=30&&Number.isInteger(a[3])&&a[3]>0&&a[3]<=1000));
}
function getLocalData(uid){
  if(uid)return readSnapshot(uid);
  return localSnapshot(null);
}
window.journalApp={setSession,receiveCloud,cloudStatus,openAuth,validRecord,validPlan,mergeLocalData,
  getLocalData,getSessionUser:()=>session.user?.uid||null,hasWorkoutChanges,setCloudBaseline,markGuestSynced,toast,
  getData:()=>({records:structuredClone(records),plan:structuredClone(plan)})};
const savedGuest=readSnapshot(null);
if(savedGuest){records=structuredClone(savedGuest.records);plan=structuredClone(savedGuest.plan);restoreWorkout(savedGuest.workout);entryDraft=savedGuest.entryDraft||null;}
shell();
