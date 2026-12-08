(function(){
const cfg=window.FIREBASE_CONFIG;
if(!cfg||/YOUR_/.test(cfg.apiKey)||!window.firebase)return; // local mode
firebase.initializeApp(cfg);
const auth=firebase.auth(),db=firebase.firestore();
let ref=null,unsub=null,timer=null,last='';
const blank=()=>({mode:null,cur:'₱',lib:{items:[],people:[],loans:[],fine:5},biz:{items:[],tx:[]}});
function loginUI(msg){
 $('#app').innerHTML=`<h1>Welcome to ShelfWise</h1><p class="mut">Your data syncs across every device you sign in on.</p><div class="card" style="max-width:360px;display:grid;gap:8px"><button id="gg">Continue with Google</button><small class="over">${esc(msg||'')}</small></div>`;
 $('#gg').onclick=()=>{
  const provider=new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch(e=>{
   if(e.code==='auth/popup-blocked')return auth.signInWithRedirect(provider);
   loginUI(e.message);
  });
 };
}
function acct(u){
 $('#acct').innerHTML=u?`<small class="mut">☁️ ${esc(u.email||u.displayName||'Signed in')} · synced</small><button class="alt" id="out">Sign out</button>`:'';
 if(u)$('#out').onclick=()=>{if(confirm('Sign out? Data is cleared from this device but stays safe in your account.'))auth.signOut()};
}
function push(){const raw=JSON.stringify(D);last=raw;ref.set({data:raw,updated:firebase.firestore.FieldValue.serverTimestamp()}).catch(e=>alert('Sync failed: '+e.message))}
window.cloudPush=()=>{if(!ref)return;clearTimeout(timer);timer=setTimeout(push,600)};
loginUI();
auth.onAuthStateChanged(u=>{
 if(unsub){unsub();unsub=null}
 ref=null;acct(u);
 if(!u){try{localStorage.removeItem(KEY)}catch{}D=blank();last='';loginUI();return}
 ref=db.collection('users').doc(u.uid);
 unsub=ref.onSnapshot(s=>{
  if(s.metadata.hasPendingWrites)return;
  if(!s.exists){push();shell();return}
  const raw=s.data().data;if(raw===last)return;last=raw;
  try{const d=JSON.parse(raw),b=blank();D={mode:d.mode||null,cur:d.cur||'₱',lib:Object.assign(b.lib,d.lib),biz:Object.assign(b.biz,d.biz)};localStorage.setItem(KEY,JSON.stringify(D))}catch{}
  shell();
 },e=>alert('Sync error: '+e.message));
});
})();
