const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');

function createApp(saved = null) {
  const elements = new Map();
  const storage = new Map(saved ? [['training-journal-v1', saved]] : []);
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, {innerHTML:'', close(){}, showModal(){}});
      return elements.get(selector);
    },
    addEventListener() {}
  };
  const window = {};
  const context = vm.createContext({document, window, localStorage:{getItem:k=>storage.get(k)||null}, structuredClone, setTimeout, console, crypto:require('node:crypto')});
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
  assert.equal(app.storage.size,0);
});
