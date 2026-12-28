const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const cloudSource = fs.readFileSync(require('node:path').join(__dirname, '../cloud.js'), 'utf8')
  .replace(/^import .*;\n/gm,'').replace(/\ninit\(\);\s*$/,'\n');

function createApp(saved = null, localSaved = null) {
  const elements = new Map();
  const listeners = new Map();
  const storage = new Map(saved ? [['training-journal-v1', saved]] : []);
  if(localSaved)storage.set('training-journal-local-v1-guest',JSON.stringify(localSaved));
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, {innerHTML:'', close(){}, showModal(){}});
      return elements.get(selector);
    },
    addEventListener(type,handler) {
      if(!listeners.has(type))listeners.set(type,[]);
      listeners.get(type).push(handler);
    }
  };
  const window = {};
  const context = vm.createContext({document, window, localStorage:{
    getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))
  }, structuredClone, setTimeout, console, crypto:require('node:crypto')});
  vm.runInContext(source, context);
  return {run:code=>vm.runInContext(code,context),dispatch:(type,event)=>listeners.get(type)?.forEach(fn=>fn(event)),
    elements,storage,ui:window.journalApp};
}
function createCloud(appUI,remote){
  const writes=[];
  const user={uid:'alice',displayName:'Alice',email:'alice@example.test'};
  const api={
    collection:(_db,...path)=>path.join('/'),
    doc:(ref,...path)=>[...(typeof ref==='string'?[ref]:[]),...path].join('/'),
    getDocsFromServer:async()=>({docs:remote.records.map(record=>({id:record.id,data:()=>record}))}),
    getDocFromServer:async()=>({exists:()=>!!remote.plan,data:()=>({value:JSON.stringify(remote.plan)})}),
    onSnapshot:()=>()=>{},
    writeBatch:()=>({
      set:(ref,value)=>writes.push({type:'set',ref,value}),
      delete:ref=>writes.push({type:'delete',ref}),
      commit:async()=>{}
    })
  };
  const context=vm.createContext({...api,window:{journalApp:appUI,testUser:user},structuredClone,setTimeout,clearTimeout,console});
  vm.runInContext(cloudSource,context);
  return {user,writes,load:()=>vm.runInContext('auth={currentUser:window.testUser};db={};loadUser(window.testUser)',context),waitForWrites:()=>vm.runInContext('active.queue',context)};
}
test('guest starts with fictional demo and never loads private local history', () => {
  const app=createApp('[{"id":"private"}]');
  assert.equal(app.run('records.every(r=>r.source==="demo")'),true);
  assert.match(app.elements.get('#app').innerHTML,/Демо/);
  assert.doesNotMatch(app.elements.get('#app').innerHTML,/private/);
});
test('switching accounts clears previous records and restores demo on logout', () => {
  const app=createApp();
  const personal={id:'private-1',exercise:'bench',day:'monday',weight:30,reps:[8],date:'2025-02-01'};
  app.ui.setSession({uid:'alice'}, {records:[personal],plan:null}, 'Синхронизировано');
  assert.equal(app.ui.getData().records[0].id,'private-1');
  app.ui.setSession({uid:'bob'}, {records:[],plan:null}, 'Синхронизировано');
  assert.equal(app.ui.getData().records.length,0);
  app.ui.receiveCloud('alice',{records:[personal],plan:null});
  assert.equal(app.ui.getData().records.length,0);
  app.ui.setSession(null,null,'Демо',true);
  assert.equal(app.ui.getData().records.every(r=>r.source==='demo'),true);
});
test('all views render and chart metrics are finite', () => {
  const app=createApp();
  for(const page of ['workout','overview','log','plan']) {
    app.run("page='"+page+"'; renderContent()");
    assert.doesNotMatch(app.elements.get('#content').innerHTML,/NaN|Infinity|undefined/);
  }
  for(const metric of ['weight','reps','sets','volume']) {
    app.run("page='overview'; overviewMetric='"+metric+"'; renderContent()");
    assert.doesNotMatch(app.elements.get('#content').innerHTML,/NaN|Infinity/);
  }
});
test('general view shows selectable actual metrics for every exercise in the latest 14 days', () => {
  const app=createApp();
  app.run("today=()=> '2026-12-28'");
  const records=[
    {id:'m-bench',exercise:'bench',day:'monday',weight:30,reps:[8,8,8],date:'2026-12-21',source:'manual'},
    {id:'m-incline',exercise:'incline',day:'monday',weight:20,reps:[8,8,8],date:'2026-12-21',source:'manual'},
    {id:'m-row',exercise:'row',day:'monday',weight:15,reps:[16,16,16],date:'2026-12-21',source:'manual'},
    {id:'f-bench',exercise:'bench',day:'friday',weight:30,reps:[10,10,10],date:'2026-12-25',source:'manual'},
    {id:'f-incline',exercise:'incline',day:'friday',weight:20,reps:[10,10,9],date:'2026-12-25',source:'manual'},
    {id:'f-fly',exercise:'fly',day:'friday',weight:12,reps:[12,12],date:'2026-12-25',source:'manual'},
    {id:'undated',exercise:'curl',day:'monday',weight:5,reps:[10],date:null,source:'history'},
    {id:'old',exercise:'curl',day:'monday',weight:4,reps:[8],date:'2026-12-10',source:'manual'}
  ];
  app.run(`records.splice(0,records.length,...${JSON.stringify(records)});page='overview';renderContent()`);
  const data=JSON.parse(app.run('JSON.stringify(generalChartData())'));
  assert.deepEqual(data.sessions.map(s=>s.date),['2026-12-21','2026-12-25']);
  assert.equal(data.exerciseIds.length,7);
  assert.deepEqual(data.sessions[0].exercises.bench,{actual:24,target:24});
  assert.deepEqual(data.sessions[0].exercises.row,{actual:48,target:30});
  assert.equal(data.sessions[0].exercises.curl,null);
  const html=app.elements.get('#content').innerHTML;
  assert.match(html,/General view/);
  const yTicks=markup=>[...markup.matchAll(/text-anchor="end"[^>]*>([^<]+)<\/text>/g)].map(match=>match[1]);
  assert.deepEqual(yTicks(html),['0','12','24','36','48']);
  assert.match(html,/option value="fortnight" selected>2 недели/);
  assert.match(html,/data-overview-metric/);
  assert.match(html,/option value="reps" selected/);
  assert.match(html,/option value="sets"/);
  assert.match(html,/option value="weight"/);
  assert.match(html,/stroke-width="1\.5"/);
  assert.doesNotMatch(html,/stroke-dasharray="5 5"|факт и план/);
  const highlights=[...html.matchAll(/<circle [^>]+r="9" fill="(#[0-9a-f]+)" fill-opacity="\.26"/g)].map(match=>match[1]);
  assert.deepEqual(highlights.sort(),['#18834a','#c84646']);
  assert.doesNotMatch(html,/План выполнен \/ выше/);
  assert.match(html,/<details class="chart-info"><summary class="ghost">Инфо о графике<\/summary><p class="footnote">/);
  assert.match(html,/21\.12\.2026/);
  assert.match(html,/25\.12\.2026/);
  assert.match(html,/По горизонтали — день недели и полная дата/);
  assert.doesNotMatch(html,/data-overview-mode|data-exercise/);
  const colors=[...html.matchAll(/<path d="[^"]*" fill="none" stroke="(#[0-9a-f]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(colors).size,4);
  for(const name of ['Жим лёжа','Подтягивания','Тяга сидя в блоке','Наклонный жим штанги','Сгибания на бицепс','Разгибания на трицепс','Сведения в тренажёре']) {
    assert.match(html,new RegExp(name));
  }
  app.run("overviewMetric='sets'; page='overview'; renderContent()");
  let selectedMetric=app.elements.get('#content').innerHTML;
  assert.match(selectedMetric,/aria-label="Подходы по упражнениям · 2 недели"/);
  assert.deepEqual(yTicks(selectedMetric),['0','1','2','3','4']);
  assert.deepEqual(JSON.parse(app.run('JSON.stringify(generalChartData().sessions[0].exercises.bench)')),{actual:3,target:3});
  app.run("overviewMetric='weight'; renderContent()");
  selectedMetric=app.elements.get('#content').innerHTML;
  assert.match(selectedMetric,/aria-label="Вес по упражнениям · 2 недели"/);
  assert.deepEqual(JSON.parse(app.run('JSON.stringify(generalChartData().sessions[0].exercises.bench)')),{actual:30,target:20});
  app.run("overviewMetric='volume'; renderContent()");
  assert.deepEqual(JSON.parse(app.run('JSON.stringify(generalChartData().sessions[0].exercises.bench)')),{actual:720,target:480});
  const choose=(attr,value)=>app.dispatch('change',{target:{value,matches:selector=>selector===attr,closest:()=>null}});
  choose('[data-overview-day]','monday');
  const chart=app.elements.get('#chart-body').innerHTML;
  assert.match(chart,/21\.12\.2026/);
  assert.doesNotMatch(chart,/25\.12\.2026|10\.12\.2026/);
  choose('[data-overview-day]','other');
  assert.match(app.elements.get('#chart-body').innerHTML,/Нет записей/);
  app.run("page='log'; renderContent()");
  choose('[data-log-day]','friday');
  choose('[data-filter]','bench');
  const log=app.elements.get('#content').innerHTML;
  assert.match(log,/История результатов.*data-log-day/s);
  assert.deepEqual([...log.matchAll(/data-edit="([^"]+)"/g)].map(match=>match[1]),['f-bench']);
  assert.match(log,/<dt>Вес<\/dt><dd>30 кг<\/dd>/);
  assert.match(log,/<dt>Подходы<\/dt><dd>3<\/dd>/);
  assert.match(log,/<dt>Повторы · всего<\/dt><dd>30<\/dd><small>По подходам: 10 · 10 · 10<\/small>/);
  assert.doesNotMatch(app.elements.get('#app').innerHTML,/data-page="progress"/);
});
test('demo chart shows seven colored actual lines for the latest two weeks', () => {
  const app=createApp();
  const records=JSON.parse(app.run('JSON.stringify(records)'));
  const ids=[...new Set(records.map(record=>record.exercise))];
  assert.equal(ids.length,7);
  for(const id of ids){
    const samples=records.filter(record=>record.exercise===id);
    assert.ok(new Set(samples.map(record=>record.date)).size>1,id+' needs multiple dated samples');
    assert.ok(new Set(samples.map(record=>record.weight)).size>1,id+' needs changing weights');
  }
  app.run("page='overview';renderContent()");
  const html=app.elements.get('#content').innerHTML;
  const lineColors=[...html.matchAll(/<path d="[^"]*" fill="none" stroke="(#[0-9a-f]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(lineColors).size,7);
  assert.match(html,/aria-label="Повторы по упражнениям · 2 недели"/);
  assert.doesNotMatch(html,/stroke-dasharray="5 5"/);
  assert.doesNotMatch(html,/data-exercise/);
});
test('chart period filters by calendar date and includes undated records only in the journal', () => {
  const app=createApp();
  app.run(`today=()=> '2026-12-28'; records=[
    {...initial[0],source:'manual',date:'2026-12-28'},
    {...initial[0],source:'manual',date:'2026-12-15'},
    {...initial[0],source:'manual',date:'2026-12-14'},
    {...initial[0],source:'manual',date:'2026-11-29'},
    {...initial[0],source:'manual',date:'2026-11-28'},
    {...initial[0],source:'history',date:null}
  ]`);
  const dates=()=>Array.from(app.run('generalChartData().sessions'),s=>s.date);
  assert.deepEqual(dates(),['2026-12-15','2026-12-28']);
  app.dispatch('change',{target:{value:'month',matches:s=>s==='[data-overview-period]',closest:()=>null}});
  assert.deepEqual(dates(),['2026-11-29','2026-12-14','2026-12-15','2026-12-28']);
  app.dispatch('change',{target:{value:'all',matches:s=>s==='[data-overview-period]',closest:()=>null}});
  assert.equal(dates().length,5);
});
test('legend and chart toggle the same exercise selection', () => {
  const app=createApp();
  app.run("page='overview'; renderContent()");
  const click=(id,legend)=>app.dispatch('click',{target:{closest:s=>s==='[data-chart-exercise]'
    ?{dataset:{chartExercise:id},closest:k=>k==='.chart-legend-item'&&legend?{}:null}:null}});
  click('bench',true);
  assert.equal(app.run('overviewExercise'),'bench');
  let html=app.elements.get('#chart-body').innerHTML;
  assert.match(html,/class="chart-series muted" data-chart-exercise="pull"/);
  assert.match(html,/class="chart-legend-item " data-chart-exercise="bench" aria-pressed="true"/);
  click('bench',false);
  assert.equal(app.run('overviewExercise'),null);
  assert.doesNotMatch(app.elements.get('#chart-body').innerHTML,/class="chart-series muted"/);
  click('row',false);
  assert.equal(app.run('overviewExercise'),'row');
  click('row',true);
  assert.equal(app.run('overviewExercise'),null);
  let prevented=false;
  app.dispatch('keydown',{key:'Enter',preventDefault(){prevented=true;},
    target:{closest:s=>s==='.chart-series[data-chart-exercise]'?{dataset:{chartExercise:'bench'}}:null}});
  assert.equal(prevented,true);
  assert.equal(app.run('overviewExercise'),'bench');
});
test('journal uses the same workout panel and saves checked activities together', () => {
  const app=createApp();
  app.run("toast=()=>{}; page='log'; renderContent(); openEntry(null,'friday')");
  assert.match(app.elements.get('#content').innerHTML,/Добавить тренировку/);
  const html=app.elements.get('#entry-dialog').innerHTML;
  assert.match(html,/class="workout-panel"/);
  assert.match(html,/data-workout-check=/);
  assert.match(html,/data-inline="0:weight"/);
  assert.match(html,/data-inline="0:reps:0"/);
  assert.match(html,/data-action="save-journal-workout"/);
  assert.equal(app.run('workoutPanel(entryDraft.rows,entryDraft.day,true).includes(workoutRepButtons(entryDraft.rows[0],0))'),true);
  const before=app.ui.getData().records.length;
  app.run("entryDraft.date='2026-12-25'; entryDraft.rows[0].done=true; entryDraft.rows[1].done=true; entryDraft.rows[0].weight=42.5; persistLocal()");
  const snapshot=JSON.parse(app.storage.get('training-journal-local-v1-guest'));
  assert.equal(createApp(null,snapshot).run('entryDraft.rows[0].done'),true);
  app.run('saveJournalWorkout()');
  const added=app.ui.getData().records.slice(before);
  assert.equal(added.length,2);
  assert.equal(added[0].date,'2026-12-25');
  assert.equal(added[0].weight,42.5);
  assert.equal(app.run('entryDraft'),null);
});
test('workout schedule and selection use local weekdays', () => {
  const app=createApp();
  assert.equal(app.run('scheduledDay(new Date(2026, 11, 28))'),'monday');
  assert.equal(app.run('scheduledDay(new Date(2026, 11, 25))'),'friday');
  assert.equal(app.run('scheduledDay(new Date(2026, 11, 27))'),null);
  app.run("resetWorkout(null); page='workout'; renderContent()");
  assert.match(app.elements.get('#content').innerHTML,/Выберите понедельник или пятницу/);
  app.run("chooseWorkout('friday')");
  assert.equal(app.run('workoutDraft.length'),7);
  assert.match(app.elements.get('#content').innerHTML,/Сохранить тренировку/);
});
test('workout saves only checked exercises with edited values once', () => {
  const app=createApp();
  const previousCount=app.ui.getData().records.length;
  app.run("toast=()=>{}; resetWorkout('monday'); const row=workoutDraft[0]; row.done=true; applyWorkoutMetric(row,'weight',22.5); applyWorkoutMetric(row,'sets',2); applyWorkoutMetric(row,'reps',9,0); applyWorkoutMetric(row,'reps',7,1); saveWorkout(); saveWorkout()");
  const data=app.ui.getData();
  assert.equal(data.records.length,previousCount+1);
  assert.equal(data.records.at(-1).weight,22.5);
  assert.deepEqual(Array.from(data.records.at(-1).reps),[9,7]);
  assert.equal(data.records.at(-1).day,'monday');
  assert.equal(app.run('workoutSaved'),true);
});
test('changing a workout metric automatically checks the exercise in both editors', () => {
  const app=createApp();
  app.run("resetWorkout('monday'); openEntry(null,'friday')");
  for(const [field,value,set] of [['weight',22.5,undefined],['sets',4,undefined],['reps',11,0]]){
    for(const journal of [false,true]){
      app.run(`{
        const row=${journal?'entryDraft.rows':'workoutDraft'}[0];
        row.done=false;
        const previous=workoutMetricValue(row,'${field}',${set});
        applyWorkoutMetric(row,'${field}',previous,${set},row.reps,${journal});
      }`);
      assert.equal(app.run((journal?'entryDraft.rows':'workoutDraft')+'[0].done'),false);
      app.run(`{
        const row=${journal?'entryDraft.rows':'workoutDraft'}[0];
        applyWorkoutMetric(row,'${field}',${value},${set},[...row.reps],${journal});
      }`);
      assert.equal(app.run((journal?'entryDraft.rows':'workoutDraft')+'[0].done'),true);
    }
  }
});
test('guest edits and unfinished workout are saved locally and restored', () => {
  const app=createApp();
  app.run('toast=()=>{}; records.push({...initial[0],id:"local-entry",source:"manual"}); resetWorkout("monday")');
  app.run("applyWorkoutMetric(workoutDraft[0],'weight',27.5); applyWorkoutMetric(workoutDraft[0],'reps',6,1); workoutDraft[0].done=true; workoutModified=true; persistLocal()");
  const snapshot=JSON.parse(app.storage.get('training-journal-local-v1-guest'));
  assert.equal(snapshot.records.some(r=>r.id==='local-entry'),true);
  const restored=createApp(null,snapshot);
  assert.equal(restored.ui.getData().records.some(r=>r.id==='local-entry'),true);
  assert.equal(restored.run('workoutDraft[0].weight'),27.5);
  assert.equal(restored.run('workoutDraft[0].done'),true);
  assert.equal(restored.run('workoutDraft[0].reps[1]'),6);
  snapshot.workout.draft[0]={...snapshot.workout.draft[0],sets:2,reps:9};
  assert.deepEqual(Array.from(createApp(null,snapshot).run('workoutDraft[0].reps')),[9,9]);
});
test('resetting a workout requires confirmation and leaves the journal unchanged', () => {
  const app=createApp();
  app.run("records.push({id:'previous',exercise:'bench',day:'friday',weight:25,reps:[9,7],date:'2025-02-07'}); resetWorkout('friday'); applyWorkoutMetric(workoutDraft[0],'reps',5,0); workoutDraft[0].done=true; renderContent()");
  const before=app.run('JSON.stringify(records)');
  const click=action=>app.dispatch('click',{target:{closest:selector=>selector==='button'?{dataset:{action},closest:()=>null}:null}});
  assert.match(app.elements.get('#content').innerHTML,/data-action="reset-workout">Сбросить/);
  click('reset-workout');
  click('cancel-confirm');
  assert.equal(app.run('workoutDraft[0].reps[0]'),5);
  assert.equal(app.run('workoutDraft[0].done'),true);
  click('reset-workout');
  click('confirm');
  assert.equal(app.run('JSON.stringify(records)'),before);
  const restored=createApp(null,JSON.parse(app.storage.get('training-journal-local-v1-guest')));
  assert.equal(restored.run('workoutDay'),'friday');
  assert.equal(restored.run('workoutDraft[0].done'),false);
  assert.deepEqual(Array.from(restored.run('workoutDraft[0].reps')),[9,7]);
});
test('journal workout date and inline edits persist in the local draft', () => {
  const app=createApp();
  app.run("openEntry(null,'monday'); applyWorkoutMetric(entryDraft.rows[0],'weight',32.5,undefined,entryDraft.rows[0].reps,true)");
  app.dispatch('input',{target:{id:'journal-workout-date',value:'2026-12-28',closest:()=>null}});
  const snapshot=JSON.parse(app.storage.get('training-journal-local-v1-guest'));
  assert.equal(snapshot.entryDraft.date,'2026-12-28');
  assert.equal(snapshot.entryDraft.rows[0].weight,32.5);
  const restored=createApp(null,snapshot);
  restored.run('openEntry()');
  assert.match(restored.elements.get('#entry-dialog').innerHTML,/32,5/);
});
test('new workout defaults use the previous completed exercise values', () => {
  const app=createApp();
  app.run("records.push({id:'previous',exercise:'bench',day:'monday',weight:27.5,reps:[8,7],date:'2026-12-21',source:'manual'}); resetWorkout('monday')");
  assert.equal(app.run('workoutDraft[0].weight'),27.5);
  assert.deepEqual(Array.from(app.run('workoutDraft[0].reps')),[8,7]);
});
test('login merge preserves cloud records and overlays local changes only', () => {
  const app=createApp();
  const result=app.ui.mergeLocalData(
    {records:[{id:'cloud-only',weight:10},{id:'same-id',weight:10}],plan:null},
    {records:[{id:'local-only',source:'manual'},{id:'same-id',weight:20,source:'manual'},{id:'demo-only',source:'demo'}],plan:null}
  );
  assert.deepEqual(Array.from(result.records,r=>r.id),['cloud-only','same-id','local-only']);
  assert.equal(result.records.find(r=>r.id==='same-id').weight,20);
});
test('account cache applies local edits and deletions without restoring stale values', () => {
  const app=createApp();
  const stale={id:'shared',exercise:'bench',day:'monday',weight:10,reps:[8],date:'2026-12-21',source:'manual'};
  const removed={id:'removed',exercise:'row',day:'monday',weight:10,reps:[8],date:'2026-12-21',source:'manual'};
  const remoteEdit={...stale,weight:30};
  const result=app.ui.mergeLocalData(
    {records:[remoteEdit,removed],plan:{monday:[],friday:[]}},
    {records:[stale],plan:{monday:[],friday:[]},baseline:{records:[stale,removed],plan:{monday:[],friday:[]}}}
  );
  assert.equal(result.records.some(r=>r.id==='removed'),false);
  assert.equal(result.records.find(r=>r.id==='shared').weight,30);
});
test('sign-in uploads guest edits and restores a newer guest workout draft', async () => {
  const app=createApp();
  const guestRecord={id:'guest-entry',exercise:'bench',day:'monday',weight:32.5,reps:[8,7],date:'2026-12-28',source:'manual'};
  const accountRecord={id:'account-entry',exercise:'row',day:'monday',weight:14,reps:[10],date:'2026-12-21',source:'manual'};
  const remoteRecord={id:'remote-entry',exercise:'pull',day:'monday',weight:0,reps:[5],date:'2026-12-14',source:'manual'};
  app.run(`records.push(${JSON.stringify(guestRecord)});plan.monday[0][1]=32.5;resetWorkout('monday');applyWorkoutMetric(workoutDraft[0],'weight',32.5);workoutDraft[0].done=true;workoutModified=true;persistLocal()`);
  const defaultPlan=JSON.parse(app.run('JSON.stringify(defaultPlan)'));
  app.ui.setSession({uid:'alice'}, {records:[accountRecord],plan:defaultPlan}, 'Синхронизировано');
  app.run("resetWorkout('monday');applyWorkoutMetric(workoutDraft[0],'weight',15)");
  app.ui.setSession(null,null,'Демо',true);
  const cloud=createCloud(app.ui,{records:[remoteRecord],plan:defaultPlan});
  await cloud.load();
  await cloud.waitForWrites();
  const current=app.ui.getData();
  assert.deepEqual(Array.from(current.records,r=>r.id),['remote-entry','account-entry','guest-entry']);
  assert.equal(current.plan.monday[0][1],32.5);
  assert.equal(app.run('workoutDraft[0].weight'),32.5);
  assert.equal(app.run('workoutDraft[0].done'),true);
  assert.equal(cloud.writes.some(w=>w.ref.endsWith('/guest-entry')),true);
  assert.equal(cloud.writes.some(w=>w.ref.endsWith('/settings/plan')),true);
  const guestSnapshot=JSON.parse(app.storage.get('training-journal-local-v1-guest'));
  assert.equal(guestSnapshot.transferBaseline.records.some(r=>r.id==='guest-entry'),true);

  const updatedRemote={...guestRecord,weight:37.5};
  app.ui.setSession(null,null,'Демо',true);
  const secondCloud=createCloud(app.ui,{records:[remoteRecord,accountRecord,updatedRemote],plan:current.plan});
  await secondCloud.load();
  await secondCloud.waitForWrites();
  assert.equal(app.ui.getData().records.find(r=>r.id==='guest-entry').weight,37.5);
});
test('first sign-in builds the default workout from cloud history', async () => {
  const app=createApp();
  const remoteRecord={id:'cloud-latest',exercise:'bench',day:'monday',weight:42.5,reps:[10,8],date:'2026-12-21',source:'manual'};
  const defaultPlan=JSON.parse(app.run('JSON.stringify(defaultPlan)'));
  const cloud=createCloud(app.ui,{records:[remoteRecord],plan:defaultPlan});
  await cloud.load();
  await cloud.waitForWrites();
  assert.equal(app.run('workoutDraft[0].weight'),42.5);
  assert.deepEqual(Array.from(app.run('workoutDraft[0].reps')),[10,8]);
});
test('validation and mixed set volume', () => {
  const app=createApp();
  assert.equal(app.run('validRecord(initial[0])'),true);
  assert.equal(app.run('validRecord({...initial[0],reps:[-1]})'),false);
  assert.equal(app.run('validRecord({...initial[0],exercise:"unknown"})'),false);
  assert.equal(app.run('volume({weight:23,reps:[10,10,10],setWeights:[27,23,23]})'),730);
  assert.equal(app.run('validPlan(defaultPlan)'),true);
  assert.equal(app.run('validPlan({monday:[],friday:[["bad",1,1,1]]})'),false);
  assert.equal(app.run('esc("<script>")'),'&lt;script&gt;');
});
test('saving a signed-in journal uses cloud adapter', () => {
  const app=createApp();
  app.run('window.journalAuth={save:data=>{window.saved=data}}');
  app.ui.setSession({uid:'alice'}, {records:[],plan:null}, 'Синхронизировано');
  app.run('records.push({...initial[0],id:"manual-test"});save()');
  assert.equal(app.run('window.saved.records[0].id'),'manual-test');
  assert.equal(JSON.parse(app.storage.get('training-journal-local-v1-alice')).records[0].id,'manual-test');
});
