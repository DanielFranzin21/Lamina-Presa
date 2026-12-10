// Sincronização em tempo real. Dois adaptadores com a mesma API:
//  - "fb": Firebase Realtime Database (mesa online, GitHub Pages).
//  - "local": BroadcastChannel + localStorage (testes e mesa no mesmo aparelho/navegador).
// O Firebase só é baixado quando o usuário conecta; offline a ficha não depende dele.
import {FIREBASE_CONFIG} from "../firebase-config.js";
const V="10.12.5",CDN=`https://www.gstatic.com/firebasejs/${V}/`;
export const fbOk=()=>!!(FIREBASE_CONFIG&&FIREBASE_CONFIG.apiKey&&FIREBASE_CONFIG.databaseURL);
export const codigo=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<6;i++)s+=a[Math.floor(Math.random()*a.length)];return s};
const norm=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12);
const jp=s=>{try{return JSON.parse(s)}catch(e){return null}};

// ---------------- Firebase
class FB{
 constructor(){this.k="fb";this.off=[]}
 async init(){
  const[a,d,u]=await Promise.all([import(CDN+"firebase-app.js"),import(CDN+"firebase-database.js"),import(CDN+"firebase-auth.js")]);
  this.A=a;this.Db=d;this.Au=u;this.app=a.getApps().length?a.getApp():a.initializeApp(FIREBASE_CONFIG);
  this.db=d.getDatabase(this.app);this.auth=u.getAuth(this.app);
  await new Promise(r=>{const un=u.onAuthStateChanged(this.auth,()=>{un();r()})});}
 get uid(){return this.auth.currentUser&&this.auth.currentUser.uid}
 get email(){return this.auth.currentUser&&this.auth.currentUser.email}
 async loginMestre(email,senha,criar){const u=this.Au;if(criar)await u.createUserWithEmailAndPassword(this.auth,email,senha);else await u.signInWithEmailAndPassword(this.auth,email,senha);return this.uid}
 async anon(){if(!this.auth.currentUser)await this.Au.signInAnonymously(this.auth);return this.uid}
 r(p){return this.Db.ref(this.db,"camp/"+this.c+(p?"/"+p:""))}
 async criar(code,nome,pass){this.c=norm(code);const {get,set}=this.Db;const g=await get(this.r("gm"));
  if(g.exists()&&g.val()!==this.uid)throw new Error("Este código já pertence a outro Mestre.");
  if(!g.exists()){await set(this.r("gm"),this.uid);await set(this.r("secret"),pass||"-")}else if(pass)await set(this.r("secret"),pass);
  await set(this.r("nome"),nome||"Mesa");this.role="gm";return this.c}
 async entrar(code,pass){this.c=norm(code);const {get,set}=this.Db;const g=await get(this.r("gm")).catch(()=>null);
  if(!g||!g.exists())throw new Error("Mesa não encontrada.");
  try{await set(this.r("mem/"+this.uid),pass||"-")}catch(e){throw new Error("Senha da mesa incorreta.")}
  this.role="player";return this.c}
 sub(p,cb,child){const{onValue,onChildAdded}=this.Db;const q=this.r(p);const un=child?onChildAdded(q,s=>cb(s.key,s.val())):onValue(q,s=>cb(s.val()));this.off.push(un);return un}
 onSum(cb){return this.sub("sum",v=>cb(v||{}))}
 onData(sid,cb){return this.sub("data/"+sid,v=>cb(v&&jp(v.d)))}
 onLog(cb){const{query,limitToLast,onChildAdded}=this.Db;const q=query(this.r("log"),limitToLast(60));const un=onChildAdded(q,s=>cb(s.val()));this.off.push(un);return un}
 onCombat(cb){return this.sub("cb",v=>cb(v))}
 onNome(cb){return this.sub("nome",cb)}
 async putSum(sid,o){await this.Db.update(this.r("sum/"+sid),{...o,o:this.uid,ts:this.Db.serverTimestamp()})}
 async putData(sid,obj){await this.Db.set(this.r("data/"+sid),{o:this.uid,d:JSON.stringify(obj)})}
 async delSheet(sid){for(const p of["sum/"+sid,"data/"+sid])try{await this.Db.remove(this.r(p))}catch(e){}}
 async sendCmd(sid,cmd){await this.Db.push(this.r("cmd/"+sid),{...cmd,from:this.uid,ts:Date.now()})}
 onCmd(sid,cb){const{onChildAdded,remove}=this.Db;const q=this.r("cmd/"+sid);const un=onChildAdded(q,s=>{const v=s.val();remove(s.ref).catch(()=>{});cb(v)});this.off.push(un);return un}
 async pushLog(e){await this.Db.push(this.r("log"),{...e,ts:Date.now()})}
 async setCombat(o){await this.Db.set(this.r("cb"),o)}
 presence(sid){const{onDisconnect,update}=this.Db;const q=this.r("sum/"+sid);try{onDisconnect(q).update({on:false})}catch(e){}}
 close(){this.off.forEach(f=>{try{f()}catch(e){}});this.off=[]}
 async sair(){this.close();try{await this.Au.signOut(this.auth)}catch(e){}}
}

// ---------------- Local (mesmo navegador)
class LOC{
 constructor(){this.k="local";this.off=[];this.id="u"+Math.random().toString(36).slice(2,8)}
 async init(){}
 get uid(){return this.id}get email(){return"local"}
 async loginMestre(){return this.id}async anon(){return this.id}
 key(p){return"lp:"+this.c+":"+p}
 st(p){try{return JSON.parse(localStorage.getItem(this.key(p))||"null")}catch(e){return null}}
 sv(p,v){localStorage.setItem(this.key(p),JSON.stringify(v));this.bc.postMessage({p})}
 open(code){this.c=norm(code);this.bc=new BroadcastChannel("lp-"+this.c);this.ls={};this.bc.onmessage=e=>{const p=e.data.p;(this.ls[p]||[]).forEach(f=>f(this.st(p)))};
  window.addEventListener("storage",e=>{if(e.key&&e.key.startsWith("lp:"+this.c+":")){const p=e.key.slice(("lp:"+this.c+":").length);(this.ls[p]||[]).forEach(f=>f(this.st(p)))}})}
 listen(p,f){(this.ls[p]=this.ls[p]||[]).push(f);const un=()=>{this.ls[p]=this.ls[p].filter(x=>x!==f)};this.off.push(un);setTimeout(()=>f(this.st(p)),0);return un}
 async criar(code,nome,pass){this.open(code);this.sv("meta",{nome:nome||"Mesa local",pass:pass||"-"});this.role="gm";return this.c}
 async entrar(code,pass){this.open(code);const m=this.st("meta");if(!m)throw new Error("Mesa não encontrada neste navegador.");if(m.pass!==(pass||"-"))throw new Error("Senha da mesa incorreta.");this.role="player";return this.c}
 onSum(cb){return this.listen("sum",v=>cb(v||{}))}
 onData(sid,cb){return this.listen("data:"+sid,v=>cb(v))}
 onLog(cb){let n=0;return this.listen("log",l=>{(l||[]).slice(n).forEach(cb);n=(l||[]).length})}
 onCombat(cb){return this.listen("cb",cb)}
 onNome(cb){return this.listen("meta",m=>cb(m&&m.nome))}
 async putSum(sid,o){const s=this.st("sum")||{};s[sid]={...(s[sid]||{}),...o,o:this.id,ts:Date.now()};this.sv("sum",s)}
 async putData(sid,obj){this.sv("data:"+sid,obj)}
 async delSheet(sid){const s=this.st("sum")||{};delete s[sid];this.sv("sum",s)}
 async sendCmd(sid,cmd){const q=this.st("cmd:"+sid)||[];q.push({...cmd,from:this.id,ts:Date.now()});this.sv("cmd:"+sid,q)}
 onCmd(sid,cb){const un=this.listen("cmd:"+sid,q=>{if(q&&q.length){this.sv("cmd:"+sid,[]);q.forEach(cb)}});return un}
 async pushLog(e){const l=this.st("log")||[];l.push({...e,ts:Date.now()});this.sv("log",l.slice(-80))}
 async setCombat(o){this.sv("cb",o)}
 presence(){}
 close(){this.off.forEach(f=>f());this.off=[]}
 async sair(){this.close()}
}
export async function criarSync(kind){const s=kind==="fb"?new FB():new LOC();await s.init();return s}
export {norm};
