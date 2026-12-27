const {test, before, after} = require('node:test');
const fs = require('node:fs');
const {initializeTestEnvironment, assertFails, assertSucceeds} = require('@firebase/rules-unit-testing');
const {doc, collection, getDoc, getDocs, setDoc, deleteDoc} = require('firebase/firestore');
let env;
const record = {id:'sample-1',exercise:'bench',day:'monday',weight:20,reps:[8,8,8],date:'2025-01-06',note:'Example',source:'manual'};
before(async () => {
  env = await initializeTestEnvironment({
    projectId:'demo-training-journal',
    firestore:{host:'127.0.0.1',port:18744,rules:fs.readFileSync('firestore.rules','utf8')}
  });
});
after(async () => {if(env) await env.cleanup();});
test('only the owner can read and write their records', async () => {
  const alice=env.authenticatedContext('alice').firestore();
  const bob=env.authenticatedContext('bob').firestore();
  const guest=env.unauthenticatedContext().firestore();
  const ref=db=>doc(db,'users','alice','records','sample-1');
  await assertSucceeds(setDoc(ref(alice),record));
  await assertSucceeds(getDoc(ref(alice)));
  await assertFails(getDoc(ref(bob)));
  await assertFails(getDoc(ref(guest)));
  await assertFails(getDocs(collection(bob,'users','alice','records')));
  await assertFails(setDoc(ref(bob),record));
  await assertFails(deleteDoc(ref(bob)));
  await assertSucceeds(deleteDoc(ref(alice)));
});
test('record validation and private plan', async () => {
  const alice=env.authenticatedContext('alice').firestore();
  const bob=env.authenticatedContext('bob').firestore();
  await assertFails(setDoc(doc(alice,'users','alice','records','sample-1'),{...record,weight:-1}));
  await assertFails(setDoc(doc(alice,'users','alice','records','sample-1'),{...record,id:'other'}));
  const plan=db=>doc(db,'users','alice','settings','plan');
  await assertSucceeds(setDoc(plan(alice),{value:'{"monday":[],"friday":[]}'}));
  await assertFails(getDoc(plan(bob)));
  await assertFails(setDoc(plan(bob),{value:'{}'}));
});
