const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');

function createApp(saved = null, localSaved = null) {
  const elements = new Map();
  const storage = new Map(saved ? [['training-journal-v1', saved]] : []);
  if(localSaved)storage.set('training-journal-local-v1-guest',JSON.stringify(localSaved));
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, {innerHTML:'', close(){}, showModal(){}});
      return elements.get(selector);
    },
    addEventListener() {}
  };
  const window = {};
  const context = vm.createContext({document, window, localStorage:{
    getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))
  }, structuredClone, setTimeout, console, crypto:require('node:crypto')});
  vm.runInContext(source, context);
  return {run:code=>vm.runInContext(code,context), elements, storage, ui:window.journalApp};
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
  for(const page of ['workout','overview','log','plan','progress']) {
    app.run("page='"+page+"'; renderContent()");
    assert.doesNotMatch(app.elements.get('#content').innerHTML,/NaN|Infinity|undefined/);
  }
  for(const metric of ['weight','reps','volume']) {
    app.run("metric='"+metric+"'; renderContent()");
    assert.doesNotMatch(app.elements.get('#content').innerHTML,/NaN|Infinity/);
  }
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
  app.run("toast=()=>{}; resetWorkout('monday'); workoutDraft[0].done=true; workoutDraft[0].weight=22.5; workoutDraft[0].sets=2; workoutDraft[0].reps=9; saveWorkout(); saveWorkout()");
  const data=app.ui.getData();
  assert.equal(data.records.length,6);
  assert.equal(data.records.at(-1).weight,22.5);
  assert.deepEqual(Array.from(data.records.at(-1).reps),[9,9]);
  assert.equal(data.records.at(-1).day,'monday');
  assert.equal(app.run('workoutSaved'),true);
});
test('guest edits and unfinished workout are saved locally and restored', () => {
  const app=createApp();
  app.run('toast=()=>{}; records.push({...initial[0],id:"local-entry",source:"manual"}); resetWorkout("monday"); workoutDraft[0].weight=27.5; workoutDraft[0].done=true; persistLocal()');
  const snapshot=JSON.parse(app.storage.get('training-journal-local-v1-guest'));
  assert.equal(snapshot.records.some(r=>r.id==='local-entry'),true);
  const restored=createApp(null,snapshot);
  assert.equal(restored.ui.getData().records.some(r=>r.id==='local-entry'),true);
  assert.equal(restored.run('workoutDraft[0].weight'),27.5);
  assert.equal(restored.run('workoutDraft[0].done'),true);
});
test('new workout defaults use the previous completed exercise values', () => {
  const app=createApp();
  app.run("records.push({id:'previous',exercise:'bench',day:'monday',weight:27.5,reps:[8,7],date:'2026-12-21',source:'manual'}); resetWorkout('monday')");
  assert.equal(app.run('workoutDraft[0].weight'),27.5);
  assert.equal(app.run('workoutDraft[0].sets'),2);
  assert.equal(app.run('workoutDraft[0].reps'),7);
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
