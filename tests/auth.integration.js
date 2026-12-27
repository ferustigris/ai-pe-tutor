const test = require('node:test');
const assert = require('node:assert/strict');
const {initializeApp, deleteApp} = require('firebase/app');
const {getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithCredential} = require('firebase/auth');
const {getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, terminate} = require('firebase/firestore');

test('email registration, sign-in and private journal access', async () => {
  const config={apiKey:'demo-key',projectId:'demo-training-journal',authDomain:'demo-training-journal.firebaseapp.com',appId:'demo-app'};
  const a=initializeApp(config,'alice'), b=initializeApp(config,'bob');
  const authA=getAuth(a), authB=getAuth(b);
  connectAuthEmulator(authA,'http://127.0.0.1:18745',{disableWarnings:true});
  connectAuthEmulator(authB,'http://127.0.0.1:18745',{disableWarnings:true});
  const dbA=getFirestore(a), dbB=getFirestore(b);
  connectFirestoreEmulator(dbA,'127.0.0.1',18744);
  connectFirestoreEmulator(dbB,'127.0.0.1',18744);
  try {
    const suffix=Date.now();
    const email='alice'+suffix+'@example.test', password='test-password-123';
    const alice=await createUserWithEmailAndPassword(authA,email,password);
    await createUserWithEmailAndPassword(authB,'bob'+suffix+'@example.test',password);
    const ref=db=>doc(db,'users',alice.user.uid,'records','sample');
    await setDoc(ref(dbA),{id:'sample',exercise:'bench',day:'monday',weight:20,reps:[8],date:'2025-01-06',source:'manual'});
    assert.equal((await getDoc(ref(dbA))).exists(),true);
    await assert.rejects(getDoc(ref(dbB)),e=>e.code==='permission-denied');
    await signOut(authA);
    const restored=await signInWithEmailAndPassword(authA,email,password);
    assert.equal(restored.user.uid,alice.user.uid);
    await signOut(authB);
    const google=await signInWithCredential(authB,GoogleAuthProvider.credential(JSON.stringify({
      sub:'google-'+suffix,email:'google'+suffix+'@example.test',email_verified:true
    })));
    assert.notEqual(google.user.uid,alice.user.uid);
    await assert.rejects(getDoc(ref(dbB)),e=>e.code==='permission-denied');
  } finally {
    await Promise.all([terminate(dbA),terminate(dbB)]);
    await Promise.all([deleteApp(a),deleteApp(b)]);
  }
});
