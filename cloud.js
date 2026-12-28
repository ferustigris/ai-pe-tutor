import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, linkWithCredential } from 'firebase/auth';
import { getFirestore, collection, doc, getDocsFromServer, getDocFromServer, onSnapshot, writeBatch } from 'firebase/firestore';

const appUI = window.journalApp;
let auth, db, active = null, authGeneration = 0;
let pendingGoogle = null;
const copy = value => structuredClone(value);
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const status = text => appUI.cloudStatus(text, true);
const recordPath = uid => collection(db, 'users', uid, 'records');
const planPath = uid => doc(db, 'users', uid, 'settings', 'plan');

function message(error) {
  const code = error?.code || '';
  if (code.includes('permission-denied')) return 'Нет доступа к Firestore. Проверьте правила.';
  if (code.includes('unauthorized-domain')) return 'Домен не разрешён в настройках Authentication.';
  if (code.includes('popup-closed') || code.includes('cancelled-popup')) return 'Вход отменён.';
  if (code.includes('network') || code.includes('unavailable')) return 'Нет связи с Firebase.';
  return 'Ошибка Firebase' + (code ? ' (' + code + ')' : '') + '.';
}
async function readData(uid) {
  const [recordsSnap, planSnap] = await Promise.all([
    getDocsFromServer(recordPath(uid)), getDocFromServer(planPath(uid))
  ]);
  const records = recordsSnap.docs.map(d => ({...d.data(), id:d.id}));
  const plan = planSnap.exists() ? JSON.parse(planSnap.data().value) : null;
  if (!records.every(appUI.validRecord) || (plan && !appUI.validPlan(plan))) {
    throw new Error('Invalid stored journal');
  }
  return {records, plan};
}
function stop() {
  if (active) {
    active.unsub.forEach(fn => fn());
    active = null;
  }
}
function scheduleRefresh(state) {
  clearTimeout(state.timer);
  state.timer = setTimeout(async () => {
    if (active !== state || state.pending || state.dirty) return;
    const version = state.version;
    try {
      const data = await readData(state.uid);
      if (active !== state || state.pending || state.dirty || state.version !== version) return;
      state.baseline = copy(data);
      appUI.receiveCloud(state.uid, data);
      status('Синхронизировано');
    } catch (error) {
      if (active === state && !state.pending) status(message(error));
    }
  }, 150);
}
async function loadUser(user) {
  const generation = ++authGeneration;
  stop();
  if (!user) {
    appUI.setSession(null, null, 'Демо', true);
    return;
  }
  const transferGuest = !appUI.getSessionUser();
  const userLocal = appUI.getLocalData(user.uid);
  appUI.setSession(null, null, 'Загрузка личного журнала…', true);
  try {
    const data = await readData(user.uid);
    if (generation !== authGeneration || auth.currentUser?.uid !== user.uid) return;
    const guestLocal = transferGuest ? appUI.getLocalData() : null;
    const merged = appUI.mergeLocalData(data, userLocal, guestLocal);
    const workoutSource = transferGuest&&appUI.hasWorkoutChanges(guestLocal) ? guestLocal
      : appUI.hasWorkoutChanges(userLocal) ? userLocal : null;
    const draftSource = transferGuest&&guestLocal?.entryDraft ? guestLocal : userLocal;
    const localState = {workout:workoutSource?.workout,entryDraft:draftSource?.entryDraft||null};
    const state = {
      uid:user.uid, baseline:copy(data), pending:0, dirty:false, version:0,
      queue:Promise.resolve(), unsub:[], timer:null, guestSnapshot:transferGuest?guestLocal:null
    };
    active = state;
    appUI.setSession({uid:user.uid, displayName:user.displayName, email:user.email}, merged,
      'Синхронизировано', true, localState);
    appUI.setCloudBaseline(user.uid, data);
    if (!same(data, merged)) save(merged);
    else if (state.guestSnapshot) {
      appUI.markGuestSynced(state.guestSnapshot);
      state.guestSnapshot = null;
    }
    const changed = snap => {
      if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) scheduleRefresh(state);
    };
    const failed = error => {if (active === state) status(message(error));};
    state.unsub.push(onSnapshot(recordPath(user.uid), {includeMetadataChanges:true}, changed, failed));
    state.unsub.push(onSnapshot(planPath(user.uid), {includeMetadataChanges:true}, changed, failed));
  } catch (error) {
    if (generation === authGeneration) {
      const guestLocal = transferGuest ? appUI.getLocalData() : null;
      const fallback = userLocal
        ? appUI.mergeLocalData(userLocal,guestLocal)
        : guestLocal||{records:[],plan:null};
      const workoutSource = transferGuest&&appUI.hasWorkoutChanges(guestLocal) ? guestLocal
        : appUI.hasWorkoutChanges(userLocal) ? userLocal : null;
      const draftSource = transferGuest&&guestLocal?.entryDraft ? guestLocal : userLocal;
      appUI.setSession({uid:user.uid, displayName:user.displayName, email:user.email},
        fallback, message(error) + ' Повторите синхронизацию.', true,
        {workout:workoutSource?.workout,entryDraft:draftSource?.entryDraft||null});
    }
  }
}
async function writeChanges(state, target) {
  if (active !== state || auth.currentUser?.uid !== state.uid) throw new Error('Session changed');
  const before = new Map(state.baseline.records.map(r => [r.id, r]));
  const after = new Map(target.records.map(r => [r.id, r]));
  const ops = [];
  for (const [id, r] of after) {
    if (!same(before.get(id), r)) ops.push(batch => batch.set(doc(recordPath(state.uid), id), r));
  }
  for (const id of before.keys()) {
    if (!after.has(id)) ops.push(batch => batch.delete(doc(recordPath(state.uid), id)));
  }
  if (!same(state.baseline.plan, target.plan)) {
    ops.push(batch => batch.set(planPath(state.uid), {value:JSON.stringify(target.plan)}));
  }
  for (let i=0; i<ops.length; i+=400) {
    if (active !== state || auth.currentUser?.uid !== state.uid) throw new Error('Session changed');
    const batch = writeBatch(db);
    ops.slice(i, i+400).forEach(op => op(batch));
    await batch.commit();
  }
  state.baseline = copy(target);
  appUI.setCloudBaseline(state.uid, target);
  if(state.guestSnapshot){
    appUI.markGuestSynced(state.guestSnapshot);
    state.guestSnapshot = null;
  }
}
function save(data) {
  const state = active;
  if (!state || auth.currentUser?.uid !== state.uid) return;
  const target = copy(data);
  state.pending++;
  state.version++;
  state.dirty = true;
  status('Синхронизация…');
  state.queue = state.queue.then(async () => {
    try {
      await writeChanges(state, target);
      state.dirty = false;
    } catch (error) {
      state.dirty = true;
      if (active === state) appUI.toast('Не удалось сохранить в Firebase. Повторите синхронизацию.');
    } finally {
      state.pending--;
      if (active === state && !state.pending) {
        status(state.dirty ? 'Ошибка синхронизации' : 'Синхронизировано');
        if (!state.dirty) scheduleRefresh(state);
      }
    }
  });
}
async function login() {
  if (!auth) return;
  if (auth.currentUser) { await loadUser(auth.currentUser); return; }
  appUI.openAuth();
}
async function authenticate(mode,email,password) {
  if (!auth) return {ok:false,message:'Firebase недоступен.'};
  try {
    if (mode === 'reset') {
      await sendPasswordResetEmail(auth,email);
      return {ok:true,message:'Если аккаунт существует, письмо для восстановления отправлено.'};
    }
    if (mode === 'register') await createUserWithEmailAndPassword(auth,email,password);
    else {
      const result=await signInWithEmailAndPassword(auth,email,password);
      if(pendingGoogle && pendingGoogle.email.toLowerCase()===email.trim().toLowerCase()){
        try {await linkWithCredential(result.user,pendingGoogle.credential);}
        catch(error){appUI.toast('Не удалось связать Google с аккаунтом.');}
        pendingGoogle=null;
      }
    }
    return {ok:true,message:''};
  } catch (error) {
    const code=error?.code||'';
    const messages={
      'auth/invalid-credential':'Неверный email или пароль.',
      'auth/wrong-password':'Неверный email или пароль.',
      'auth/user-not-found':'Неверный email или пароль.',
      'auth/email-already-in-use':'Этот email уже используется.',
      'auth/weak-password':'Пароль не соответствует требованиям.',
      'auth/invalid-email':'Проверьте email.',
      'auth/too-many-requests':'Слишком много попыток. Попробуйте позже.'
    };
    return {ok:false,message:messages[code]||message(error)};
  }
}
function googleError(error) {
  if(error?.code==='auth/account-exists-with-different-credential'){
    const credential=GoogleAuthProvider.credentialFromError(error), email=error.customData?.email;
    if(credential&&email)pendingGoogle={credential,email};
    return 'Аккаунт с этим email уже существует. Войдите с паролем, чтобы связать его с Google.';
  }
  if(error?.code==='auth/operation-not-allowed')return 'Вход через Google ещё не включён в Firebase.';
  return message(error);
}
async function signInGoogle(){
  if(!auth)return {ok:false,message:'Firebase недоступен.'};
  const provider=new GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  try {
    await signInWithPopup(auth,provider);
    pendingGoogle=null;
    return {ok:true};
  } catch(error) {
    if(error.code==='auth/popup-blocked'){
      try {await signInWithRedirect(auth,provider);return {ok:true};}
      catch(redirectError){return {ok:false,message:googleError(redirectError)};}
    }
    return {ok:false,message:googleError(error)};
  }
}
async function logout() {
  const state = active;
  if (state) {
    await Promise.race([state.queue, new Promise(resolve => setTimeout(resolve, 8000))]);
    if ((state.pending || state.dirty) && !window.confirm('Есть несохранённые изменения. Выйти и потерять их на этом устройстве?')) return;
  }
  try { await signOut(auth); } catch (error) { appUI.toast(message(error)); }
}
window.journalAuth = {signIn:login, signOut:logout, signInGoogle, authenticate, save,
  retry:()=>auth?.currentUser?loadUser(auth.currentUser):Promise.resolve()};
async function init() {
  let config = null;
  for (const url of ['/firebase-web-config.json','/__/firebase/init.json']) {
    try {
      const response = await fetch(url);
      if (!response.ok || !response.headers.get('content-type')?.includes('json')) continue;
      const candidate = await response.json();
      if (candidate.apiKey && candidate.projectId && candidate.authDomain && candidate.appId) {config = candidate; break;}
    } catch { /* Local demo works without Firebase. */ }
  }
  if (!config) {appUI.cloudStatus('Firebase не настроен', false); return;}
  try {
    const app = initializeApp(config);
    auth = getAuth(app);
    db = getFirestore(app);
    auth.languageCode = 'ru';
    appUI.cloudStatus('Проверка входа…', true);
    onAuthStateChanged(auth, loadUser, error => appUI.cloudStatus(message(error), true));
    getRedirectResult(auth).catch(error=>{
      appUI.openAuth();
      const label=document.querySelector('#auth-error');
      if(label)label.textContent=googleError(error);
    });
  } catch (error) {appUI.cloudStatus(message(error), false);}
}
init();
