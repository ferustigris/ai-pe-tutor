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
// Fictional examples are safe to publish. Personal records are never bundled.
const defaultPlan = {
  monday: [['bench',20,3,8],['pull',0,3,5],['row',15,3,10],['incline',15,3,8],['curl',5,2,10],['triceps',10,2,10]],
  friday: [['bench',15,3,10],['pull',0,3,5],['row',12,3,12],['incline',12,3,10],['fly',10,2,12],['curl',4,2,12],['triceps',8,2,12]]
};
const initial = [
  {id:'demo-1',exercise:'bench',day:'monday',weight:20,reps:[8,8,7],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-2',exercise:'bench',day:'monday',weight:20,reps:[8,8,8],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-3',exercise:'pull',day:'monday',weight:0,reps:[5,4,4],date:'2025-01-06',note:'Пример записи.',source:'demo'},
  {id:'demo-4',exercise:'pull',day:'monday',weight:0,reps:[5,5,5],date:'2025-01-13',note:'Пример записи.',source:'demo'},
  {id:'demo-5',exercise:'row',day:'friday',weight:12,reps:[12,12,12],date:'2025-01-17',note:'Пример записи.',source:'demo'}
];
let plan=structuredClone(defaultPlan);
const references = ['План содержит ориентиры. Подбирайте нагрузку по технике и самочувствию.'];
const icons = {
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  log:'<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h8M8 12h8M8 16h5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  trend:'<path d="m3 17 6-6 4 4 8-10m-6 0h6v6"/>',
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
let records=structuredClone(initial);
let session={user:null,status:'Демо',configured:false};
function scheduledDay(date=new Date()){return ({1:'monday',5:'friday'})[date.getDay()]||null;}
let workoutDay=scheduledDay(), workoutDraft=[], workoutSaved=false, workoutModified=false, entryDraft=null;
function previousEntry(exercise,day){
  return records.filter(r=>r.exercise===exercise&&r.day===day&&r.source!=='demo')
    .sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.sequence??0)-(b.sequence??0)).at(-1);
}
function makeWorkout(day){
  return day?plan[day].map(([exercise,weight,sets,reps])=>{
    const old=previousEntry(exercise,day);
    return old?{exercise,weight:old.setWeights?.at(-1)??old.weight,sets:old.reps.length,reps:old.reps.at(-1),done:false}
      :{exercise,weight,sets,reps,done:false};
  }):[];
}
function resetWorkout(day=scheduledDay()){workoutDay=day;workoutDraft=makeWorkout(day);workoutSaved=false;workoutModified=false;}
resetWorkout();
let page='workout', selected='pull', filter='all', metric='weight', progressDay='all', overviewMode='general', editing=null, pendingConfirm=null;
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
      &&Number.isInteger(a.sets)&&a.sets>0&&a.sets<=30&&Number.isInteger(a.reps)&&a.reps>0&&a.reps<=1000
      &&typeof a.done==='boolean'&&(!('changed'in a)||typeof a.changed==='boolean'))
    &&typeof value.workout.saved==='boolean'&&(!('modified'in value.workout)||typeof value.workout.modified==='boolean')
    &&typeof value.workout.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.workout.date)
    &&(!('entryDraft'in value)||value.entryDraft===null||validEntryDraft(value.entryDraft));
}
function validEntryDraft(d){
  return !!d&&!!ex(d.exercise)&&['monday','friday','other'].includes(d.day)
    &&['date','weight','setWeights','reps','note'].every(k=>typeof d[k]==='string'&&d[k].length<=4000)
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
    workoutDay=saved.day;workoutDraft=structuredClone(saved.draft);workoutSaved=saved.saved;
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
const navItems=[['workout','Тренировка','bar'],['overview','Обзор','grid'],['log','Журнал','log'],['plan','План','calendar'],['progress','Прогресс','trend']];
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
      <div class="header-actions"><div id="account" class="account">${accountHtml()}</div><button class="primary" data-action="add">${icon('plus',18)} ${entryDraft?'Продолжить запись':'Добавить запись'}</button></div></header>
      <div class="content">${session.user?'':'<div class="demo-banner">Демо · вымышленные данные. Ваши изменения сохраняются на этом устройстве. Войдите, чтобы перенести их в личный журнал.</div>'}<div id="content"></div></div></main></div>
    <input type="file" id="import-file" accept=".json,application/json" hidden>`;
  renderContent();
}
function stat(label,value,note,ic){return `<div class="stat"><div class="stat-label">${icon(ic,16)}${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;}
function exerciseSelect(id,attr='data-exercise'){return `<select class="select" ${attr} aria-label="Упражнение">${exercises.map(e=>`<option value="${e.id}" ${id===e.id?'selected':''}>${e.name}</option>`).join('')}</select>`;}
function exerciseChart(){
  const all=ordered(selected), items=all.slice(-2);
  if(!items.length)return '<div class="empty">Добавьте первую запись для этого упражнения.</div>';
  const maxSets=Math.max(...items.map(r=>r.reps.length));
  const max=Math.max(5,Math.ceil(Math.max(...items.flatMap(r=>r.reps))/5)*5);
  const x0=35, width=455, base=170, height=135, slot=width/maxSets;
  const colors=['#aebdac','#638044'];
  let s='';
  for(let i=0;i<=4;i++){const y=base-height*i/4;s+=`<line x1="${x0}" y1="${y}" x2="490" y2="${y}" stroke="#e0e5dc" stroke-dasharray="${i?'4 4':'0'}"/><text x="26" y="${y+4}" text-anchor="end" fill="#66716c" font-size="11">${fmt(max*i/4)}</text>`;}
  for(let j=0;j<maxSets;j++){
    const bw=Math.max(2,Math.min(34,(slot*.75-4*(items.length-1))/items.length)), group=bw*items.length+4*(items.length-1), cx=x0+slot*(j+.5);
    items.forEach((r,k)=>{if(r.reps[j]==null)return;const h=r.reps[j]/max*height;const x=cx-group/2+k*(bw+4);s+=`<rect x="${x}" y="${base-h}" width="${bw}" height="${h}" rx="4" fill="${colors[2-items.length+k]}"/><text x="${x+bw/2}" y="${base-h-5}" text-anchor="middle" fill="#334135" font-size="11" font-weight="600">${r.reps[j]}</text>`;});
    s+=`<text x="${cx}" y="191" text-anchor="middle" fill="#66716c" font-size="11">№ ${j+1}</text>`;
  }
  const legend=items.map((r,k)=>`<span><i class="dot" style="background:${colors[2-items.length+k]}"></i>${k===items.length-1?'Последняя':'Предыдущая'} · ${recordWeight(r)}</span>`).join('');
  return `<div class="chart"><svg viewBox="0 0 500 202" role="img" aria-label="Повторения по подходам в двух последних записях">${s}</svg></div><div class="legend">${legend}</div>`;
}
function generalChartData(){
  const bySession=new Map();
  for(const record of records){
    if(!record.date||!plan[record.day])continue;
    const key=record.date+'|'+record.day;
    if(!bySession.has(key))bySession.set(key,{date:record.date,day:record.day,records:[]});
    bySession.get(key).records.push(record);
  }
  const groups=[...new Set(exercises.map(item=>item.group))];
  const sessions=[...bySession.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(-8).map(session=>{
    const values={};
    for(const group of groups){
      const actual=session.records.filter(record=>ex(record.exercise).group===group).reduce((sum,record)=>sum+total(record),0);
      const target=plan[session.day].reduce((sum,[id,,sets,reps])=>sum+(ex(id).group===group?sets*reps:0),0);
      values[group]=target||actual?{actual,target}:null;
    }
    return {date:session.date,day:session.day,groups:values};
  });
  return {groups,sessions};
}
function generalChart(){
  const {groups,sessions}=generalChartData();
  if(!sessions.length)return '<div class="empty">Добавьте датированную запись на тренировочный день, чтобы увидеть общую динамику.</div>';
  const colors={'Грудь':'#4779bd','Спина':'#8c62ae','Бицепс':'#d17b2f','Трицепс':'#16856d'};
  const left=44,right=494,top=19,base=167,height=137;
  const maxValue=Math.max(5,...sessions.flatMap(s=>groups.flatMap(g=>s.groups[g]?[s.groups[g].actual,s.groups[g].target]:[])));
  const ceiling=Math.ceil(maxValue/5)*5;
  const x=i=>sessions.length===1?(left+right)/2:left+i*(right-left)/(sessions.length-1);
  const y=value=>base-value/ceiling*height;
  const line=(group,key)=>{
    let path='',active=false;
    sessions.forEach((session,index)=>{
      const point=session.groups[group], value=point?.[key];
      if(value==null){active=false;return;}
      path+=(active?'L':'M')+x(index)+' '+y(value)+' ';
      active=true;
    });
    return path.trim();
  };
  let grid='';
  for(let i=0;i<=4;i++){
    const value=ceiling*i/4, yy=y(value);
    grid+=`<line x1="${left}" y1="${yy}" x2="${right}" y2="${yy}" stroke="#e0e5dc" stroke-dasharray="4 4"/><text x="${left-7}" y="${yy+4}" text-anchor="end" fill="#66716c" font-size="10">${fmt(value)}</text>`;
  }
  let series='';
  for(const group of groups){
    const color=colors[group]||'#66716c';
    const planPath=line(group,'target'), actualPath=line(group,'actual');
    if(!actualPath)continue;
    series+=`<path d="${planPath}" fill="none" stroke="${color}" stroke-width="1.7" stroke-dasharray="5 5" opacity=".65"/>`;
    series+=`<path d="${actualPath}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`;
    sessions.forEach((session,index)=>{
      const point=session.groups[group];if(!point)return;
      const statusColor=point.actual<point.target?'#c84646':point.actual>point.target?'#18834a':'#58a55c';
      const label=new Date(session.date+'T12:00:00').toLocaleDateString('ru-RU',{weekday:'short',day:'2-digit',month:'2-digit'});
      series+=`<circle cx="${x(index)}" cy="${y(point.actual)}" r="4.5" fill="${statusColor}" stroke="white" stroke-width="1.5"><title>${group} · ${label}: факт ${point.actual}, план ${point.target} повторений</title></circle>`;
    });
  }
  const labels=sessions.map((session,index)=>{
    const label=new Date(session.date+'T12:00:00').toLocaleDateString('ru-RU',{weekday:'short',day:'2-digit',month:'2-digit'});
    return `<text x="${x(index)}" y="190" text-anchor="middle" fill="#66716c" font-size="9">${label}</text>`;
  }).join('');
  const legend=groups.filter(group=>sessions.some(s=>s.groups[group])).map(group=>
    `<span><i class="dot" style="background:${colors[group]||'#66716c'}"></i>${group} · факт <i aria-hidden="true" style="width:18px;border-top:2px solid ${colors[group]||'#66716c'}"></i> план <i aria-hidden="true" style="width:18px;border-top:2px dashed ${colors[group]||'#66716c'}"></i></span>`
  ).join('');
  return `<div class="chart"><svg viewBox="0 0 510 202" role="img" aria-label="Повторения по группам мышц: факт и план за последние ${sessions.length} тренировок">${grid}${series}${labels}</svg></div><div class="legend">${legend}</div><p class="footnote">Красный маркер — ниже плана; зелёный — план выполнен, тёмно-зелёный — выше плана. Пунктиром показан план.</p>`;
}
function overviewChart(){return overviewMode==='general'?generalChart():exerciseChart();}
function chartPanel(){return `<section class="panel"><div class="panel-head"><div><h2>Общая динамика</h2><p class="sub">${overviewMode==='general'?'Повторения по дням недели и группам мышц · последние тренировки':'Повторения в двух последних записях'}</p></div><div class="filters"><select class="select" data-overview-mode aria-label="Вид графика"><option value="general" ${overviewMode==='general'?'selected':''}>General view</option><option value="exercise" ${overviewMode==='exercise'?'selected':''}>По упражнению</option></select>${overviewMode==='exercise'?exerciseSelect(selected):''}</div></div><div id="chart-body">${overviewChart()}</div></section>`;}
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
function workoutPage(){
  const date=new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
  const choices=`<div class="workout-choices" aria-label="Выбор тренировки">${['monday','friday'].map(d=>`<button class="day-choice ${workoutDay===d?'chosen':''}" data-workout-day="${d}" aria-pressed="${workoutDay===d}">${dayName(d)}</button>`).join('')}</div>`;
  const head=`<div class="page-head workout-head"><div class="eyebrow">Сегодня · ${esc(date)}</div><h1>Тренировка</h1><p class="sub">${scheduledDay()?'План на сегодня. При необходимости выберите другой тренировочный день.':'Сегодня нет тренировки по расписанию. Выберите план для занятия.'}</p></div>`;
  if(!workoutDay)return head+choices+`<section class="panel workout-empty"><div class="empty">Выберите понедельник или пятницу, чтобы открыть упражнения.</div></section>`;
  if(workoutSaved)return head+choices+`<section class="panel workout-success"><div class="eyebrow">Готово</div><h2>Тренировка сохранена</h2><p class="sub">В журнал добавлены выполненные упражнения.</p><div class="dialog-actions"><button class="ghost" data-action="new-workout">Начать заново</button><button class="secondary" data-page="log">Открыть журнал</button></div></section>`;
  const completed=workoutDraft.filter(a=>a.done).length;
  return head+choices+`<section class="workout-panel"><div class="workout-progress"><div><h2>План · ${dayName(workoutDay)}</h2><p class="sub">Отметьте выполненные упражнения. Нажмите на число, чтобы изменить его.</p></div><strong id="workout-count">${completed} / ${workoutDraft.length}</strong></div>
    <div class="progress-track"><div id="workout-bar" style="width:${workoutDraft.length?100*completed/workoutDraft.length:0}%"></div></div>
    <div class="workout-list">${workoutDraft.map((a,i)=>`<article class="workout-row ${a.done?'done':''}"><label class="workout-check"><input type="checkbox" data-workout-check="${i}" ${a.done?'checked':''} aria-label="Выполнено: ${esc(ex(a.exercise).name)}"><span aria-hidden="true">✓</span></label>
      <div class="workout-name"><b>${esc(ex(a.exercise).name)}</b><small>${esc(ex(a.exercise).es)}</small></div>
      <div class="workout-metrics">${Object.entries(workoutFields).map(([field,meta])=>`<button class="metric-edit" data-inline="${i}:${field}" aria-label="Изменить ${meta.label}: ${esc(ex(a.exercise).name)}"><small>${field==='weight'&&a.exercise==='pull'?'Доп. вес, кг':meta.label}</small><b>${fmt(a[field])}</b></button>`).join('')}</div></article>`).join('')}</div>
    <div class="workout-footer"><p class="sub">В журнал попадут только отмеченные упражнения.</p><button class="save-workout" data-action="save-workout" ${completed?'':'disabled'}>${icon('bar')} Сохранить тренировку</button></div></section>`;
}
function updateWorkoutProgress(){
  const count=workoutDraft.filter(a=>a.done).length;
  const label=document.querySelector('#workout-count'), bar=document.querySelector('#workout-bar'), button=document.querySelector('[data-action="save-workout"]');
  if(label)label.textContent=count+' / '+workoutDraft.length;
  if(bar)bar.style.width=(workoutDraft.length?100*count/workoutDraft.length:0)+'%';
  if(button)button.disabled=!count;
}
function applyWorkoutMetric(a,field,value){
  const meta=workoutFields[field];
  if(!a||!meta||!Number.isFinite(value)||value<meta.min||value>meta.max||(field!=='weight'&&!Number.isInteger(value)))return false;
  if(a[field]!==value){a[field]=value;a.changed=true;workoutModified=true;persistLocal();}
  return true;
}
function editWorkoutMetric(button){
  const [index,field]=button.dataset.inline.split(':'), a=workoutDraft[Number(index)], meta=workoutFields[field];
  if(!a||!meta)return;
  const original=a[field], originalChanged=a.changed, originalModified=workoutModified;
  const input=document.createElement('input');
  input.type='number';input.min=meta.min;input.max=meta.max;input.step=meta.step;input.value=a[field];
  input.className='metric-input';input.setAttribute('aria-label',meta.label);
  let cancel=false;
  input.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();cancel=e.key==='Escape';input.blur();}});
  input.addEventListener('input',()=>{
    if(input.checkValidity())applyWorkoutMetric(a,field,input.valueAsNumber);
  });
  input.addEventListener('blur',()=>{
    const n=input.valueAsNumber;
    if(cancel){
      a[field]=original;
      if(originalChanged===undefined)delete a.changed;else a.changed=originalChanged;
      workoutModified=originalModified;
      persistLocal();
    }else if(!input.checkValidity()||!applyWorkoutMetric(a,field,n))toast('Проверьте значение');
    button.querySelector('b').textContent=fmt(a[field]);
    input.replaceWith(button);
  },{once:true});
  button.replaceWith(input);input.focus();input.select();
}
function chooseWorkout(day){
  if(!['monday','friday'].includes(day)||day===workoutDay&&!workoutSaved)return;
  const apply=()=>{resetWorkout(day);workoutModified=true;persistLocal();renderContent();};
  if(!workoutSaved&&workoutDraft.some(a=>a.done||a.changed))confirmAction('Сменить план и сбросить текущие отметки и изменения?',apply);
  else apply();
}
function saveWorkout(){
  if(workoutSaved||!workoutDay||!workoutDraft.some(a=>a.done))return;
  const entries=workoutDraft.filter(a=>a.done).map(a=>({id:crypto.randomUUID(),exercise:a.exercise,day:workoutDay,date:today(),weight:a.weight,reps:Array(a.sets).fill(a.reps),note:'',source:'manual'}));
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
  const list=ordered().reverse().filter(r=>filter==='all'||r.exercise===filter);
  return `<div class="page-head"><div class="eyebrow">Записи</div><h1>Журнал</h1><p class="sub">Фактические подходы и заметки.</p></div>
    <div class="filters"><select class="select" data-filter aria-label="Фильтр по упражнению"><option value="all">Все упражнения</option>${exercises.map(e=>`<option value="${e.id}" ${filter===e.id?'selected':''}>${e.name}</option>`).join('')}</select></div>
    <div class="log-list">${list.length?list.map(r=>`<article class="log-row"><div><b>${ex(r.exercise)?.name||''} · ${recordWeight(r)}</b>
    <small>${dateLabel(r.date)} · ${dayName(r.day)} · ${r.source==='history'?'История':'Запись'}</small>
    <small>Подходы: ${r.reps.join(' – ')} · всего ${total(r)} повт.</small>${r.note?`<small>${esc(r.note)}</small>`:''}</div>
    <div class="actions"><button class="iconbtn" data-edit="${esc(r.id)}" aria-label="Редактировать">${icon('edit',17)}</button><button class="iconbtn" data-delete="${esc(r.id)}" aria-label="Удалить">${icon('trash',17)}</button></div></article>`).join(''):'<div class="empty">Записей пока нет.</div>'}</div>
    <div class="side-actions">${session.user&&legacyRecords().length?'<button class="ghost" data-action="legacy">Импорт из браузера</button>':''}<button class="ghost" data-action="export">Экспорт JSON</button><button class="ghost" data-action="import">Импорт JSON</button></div>`;
}
function trendChart(all){
  if(!all.length)return '<div class="empty">Добавьте запись для построения графика.</div>';
  const value=r=>metric==='weight'?(r.setWeights?.at(-1)??r.weight):metric==='volume'?volume(r):total(r);
  const vals=all.map(value), hi=Math.max(1,...vals), lo=Math.min(...vals);
  const span=Math.max(hi-lo,hi*.15,1), floor=Math.max(0,lo-span*.2), ceiling=hi+span*.2;
  const x=i=>all.length===1?260:46+i*440/(all.length-1);
  const y=v=>164-(v-floor)/(ceiling-floor)*132;
  let grid='';
  for(let i=0;i<=4;i++){const v=floor+(ceiling-floor)*i/4, yy=y(v);
    grid+=`<line x1="46" y1="${yy}" x2="486" y2="${yy}" stroke="#e0e5dc" stroke-dasharray="4 4"/><text x="38" y="${yy+4}" text-anchor="end" fill="#66716c" font-size="10">${fmt(v)}</text>`;}
  const points=vals.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
  const dots=vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="#638044" stroke="white" stroke-width="1.5"/>${all.length<=12?`<text x="${x(i)}" y="${y(v)-9}" text-anchor="middle" fill="#334135" font-size="11">${fmt(v)}</text>`:''}`).join('');
  const unit=metric==='weight'?'кг':metric==='volume'?'кг·повт.':'повт.';
  const delta=vals.length>1?vals.at(-1)-vals.at(-2):null;
  return `<div class="chart"><svg viewBox="0 0 510 196" role="img" aria-label="Динамика показателя по записям">${grid}
    ${all.length>1?`<polyline points="${points}" fill="none" stroke="#638044" stroke-width="2.5" stroke-linejoin="round"/>`:''}${dots}
    <text x="46" y="188" fill="#66716c" font-size="11">Первая запись</text><text x="486" y="188" text-anchor="end" fill="#66716c" font-size="11">Последняя</text></svg></div>
    <div class="legend"><span>Последнее значение · ${fmt(vals.at(-1))} ${unit}</span><span>${delta===null?'Нужна ещё одна запись для сравнения':'Изменение к прошлой записи · '+(delta>0?'+':'')+fmt(delta)+' '+unit}</span></div>`;
}
function progressPage(){
  const all=ordered(selected).filter(r=>progressDay==='all'||r.day===progressDay);
  return `<div class="page-head"><div class="eyebrow">Аналитика</div><h1>Прогресс</h1><p class="sub">Сравнение фактических результатов по упражнению.</p></div>
    <section class="panel"><div class="panel-head"><div><h2>Динамика результатов</h2><p class="sub">По порядку записей</p></div>${exerciseSelect(selected)}</div>
    <div class="filters" style="margin:15px 0 0"><select class="select" data-progress-day aria-label="День тренировок">
    ${[['all','Все дни'],['monday','Понедельник'],['friday','Пятница'],['other','Другой день']].map(([v,n])=>`<option value="${v}" ${progressDay===v?'selected':''}>${n}</option>`).join('')}</select>
    <select class="select" data-metric aria-label="Показатель">
    ${[['reps','Повторения'],['weight','Вес'],['volume','Объём нагрузки']].map(([v,n])=>`<option value="${v}" ${metric===v?'selected':''}>${n}</option>`).join('')}</select></div>
    ${trendChart(all)}${metric==='volume'&&selected==='pull'?'<p class="footnote">Для подтягиваний объём учитывает только дополнительный вес.</p>':''}</section>
    <section class="panel" style="margin-top:16px"><h2>История результатов</h2>
    ${all.length?all.map(r=>`<div class="plan-row"><div><b>${dateLabel(r.date)}</b><small>${dayName(r.day)} · ${recordWeight(r)}</small></div><div class="plan-numbers">${r.reps.join(' – ')}<small>${total(r)} повторений</small></div></div>`).join(''):'<div class="empty">Нет записей.</div>'}
    </section><p class="footnote">Сравнивайте одинаковые упражнения, веса и число подходов. Большее число повторений само по себе не означает рост силы.</p>`;
}
function renderContent(){document.querySelector('#content').innerHTML=({workout:workoutPage,overview,log:logPage,plan:planPage,progress:progressPage}[page])();}
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function openEntry(id=null,day='monday'){
  const draft=id?null:entryDraft;
  const draftId=draft?.editingId&&records.some(r=>r.id===draft.editingId)?draft.editingId:null;
  editing=id||draftId;
  const old=records.find(r=>r.id===editing);
  const exercise=draft?.exercise||old?.exercise||((page==='overview'||page==='progress')?selected:'bench');
  const d=draft?.day||old?.day||day, p=plan[d]?.find(a=>a[0]===exercise);
  const date=draft?.date??(old?old.date||'':today());
  const weight=draft?.weight??old?.weight??p?.[1]??0;
  const setWeights=draft?.setWeights??old?.setWeights?.join('; ')??'';
  const reps=draft?.reps??old?.reps.join(', ')??(p?Array(p[2]).fill(p[3]).join(', '):'');
  const note=draft?.note??old?.note??'';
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
    <div class="dialog-actions"><button type="button" class="ghost" data-action="close-entry">Отмена</button><button class="secondary" type="submit">Сохранить</button></div>
  </form>`;
  dlg.showModal();
}
function captureEntryDraft(form){
  entryDraft={
    editingId:editing||null,
    exercise:String(form.elements.exercise.value),
    day:String(form.elements.day.value),
    date:String(form.elements.date.value),
    weight:String(form.elements.weight.value),
    setWeights:String(form.elements.setWeights.value),
    reps:String(form.elements.reps.value),
    note:String(form.elements.note.value)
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
    &&Array.isArray(r.reps)&&r.reps.length>0&&r.reps.length<=30&&r.reps.every(n=>Number.isInteger(n)&&n>0&&n<=1000)
    &&(r.setWeights==null||Array.isArray(r.setWeights)&&r.setWeights.length===r.reps.length&&r.setWeights.every(w=>Number.isFinite(w)&&w>=0&&w<=2000))
    &&(r.note==null||typeof r.note==='string'&&r.note.length<=4000)
    &&(r.date===null||typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date));
}
document.addEventListener('click',e=>{
  const menu=document.querySelector('.mobile-menu');
  if(menu?.open&&!e.target.closest('.mobile-menu'))menu.open=false;
  const b=e.target.closest('button');if(!b)return;
  if(b.closest('.mobile-menu')&&b.dataset.action)menu.open=false;
  if(b.dataset.workoutDay){chooseWorkout(b.dataset.workoutDay);return;}
  if(b.dataset.inline){editWorkoutMetric(b);return;}
  if(b.dataset.authMode){openAuth(b.dataset.authMode);return;}
  if(b.dataset.page){page=b.dataset.page;shell();window.scrollTo(0,0);return;}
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
    case 'add':openEntry(null,b.dataset.day||'monday');break;
    case 'close-entry':document.querySelector('#entry-dialog').close();break;
    case 'cancel-confirm':document.querySelector('#confirm-dialog').close();pendingConfirm=null;break;
    case 'confirm':document.querySelector('#confirm-dialog').close();if(pendingConfirm){const f=pendingConfirm;pendingConfirm=null;f();}break;
    case 'export':exportData();break;
    case 'import':document.querySelector('#import-file').click();break;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const menu=document.querySelector('.mobile-menu');
    if(menu?.open){menu.open=false;menu.querySelector('summary')?.focus();}
  }
});
document.addEventListener('input',e=>{
  const form=e.target.closest('#entry-form');
  if(form)captureEntryDraft(form);
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.matches('[data-workout-check]')){
    const a=workoutDraft[Number(t.dataset.workoutCheck)];
    if(a){a.done=t.checked;workoutModified=true;persistLocal();t.closest('.workout-row').classList.toggle('done',a.done);updateWorkoutProgress();}
  }
  if(t.matches('[data-overview-mode]')){overviewMode=t.value;renderContent();}
  if(t.matches('[data-exercise]')){selected=t.value;if(page==='progress')renderContent();else document.querySelector('#chart-body').innerHTML=overviewChart();}
  if(t.matches('[data-metric]')){metric=t.value;renderContent();}
  if(t.matches('[data-progress-day]')){progressDay=t.value;renderContent();}
  if(t.matches('[data-filter]')){filter=t.value;renderContent();}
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
  const f=new FormData(e.target), reps=String(f.get('reps')).split(/[,;–\-\s]+/).filter(Boolean).map(Number);
  const old=records.find(r=>r.id===editing);
  const rawWeights=String(f.get('setWeights')||'').trim();
  const setWeights=rawWeights?rawWeights.split(';').map(s=>s.trim()===''?NaN:Number(s.trim().replace(',','.'))):null;
  const r={id:old?.id||crypto.randomUUID(),exercise:f.get('exercise'),day:f.get('day'),date:f.get('date')||null,weight:Number(f.get('weight')),reps,note:String(f.get('note')),source:old?.source==='demo'?'manual':old?.source||'manual',...(old?.sequence!=null?{sequence:old.sequence}:{}),...(setWeights?{setWeights}:{})};
  if(!validRecord(r)){toast('Проверьте вес и число повторений');return;}
  if(old)records[records.indexOf(old)]=r;else records.push(r);
  entryDraft=null;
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
