import * as E from "./engine.js";
import {criarSync,fbOk,codigo,norm} from "./sync.js";
const D=E.D,num=E.num,clamp=E.clamp;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const M={sy:null,sum:{},sel:null,logs:[],cb:{rod:1,t:0,o:[]},tab:"mesa",data:{}};
const CN={hun:"Caçador",dev:"Devorador",oni:"Oni Controlado",pac:"Oni Pacífico"};
// Bestiário (cap. 11): nome, NP, PV, Def, Atq, Dano, notas
const ADV=[["Bandido",1,15,11,4,"1d6","Humano."],["Cultista",1,20,11,5,"1d6","Humano; veneno de glicínia."],["Aprendiz de Caçador",2,30,13,8,"Forma Básica","Respiração."],["Oni Errante",2,30,12,8,"1d8+3","Regeneração 2."],["Samurai Renegado",3,35,14,9,"1d10+3","Humano."],["Oni Nomeado",4,60,15,12,"2d8+5","Kekkijutsu Maior, Reg. 4."],["Caçador Veterano",6,45,16,12,"Forma Intermediária","Respiração."],["Oni Elite",6,90,17,14,"3d8+6","Kekkijutsu Maior, Reg. 6, RD 2."],["Lua Inferior",8,120,18,16,"4d8+8","Reg. 8, RD 4."],["Hashira (NPC)",10,120,20,18,"Forma Suprema","Respiração."],["Lua Superior",10,220,21,20,"6d8+12","Kekkijutsu Supremo, RD 8."],["Lua Superior Veterana",13,300,23,24,"8d8+14","Reg. 13, RD 9."],["Hashira Veterano",15,200,24,24,"Forma Mestra","Respiração."],["Oni Ancião",15,380,25,27,"10d8+16","Kekkijutsu Extremo, RD 10."],["Oni Primordial",18,520,27,30,"12d8+20","Kekkijutsu Absoluto, RD 12."],["Rei dos Onis",20,700,30,34,"14d8+24","Renasce 2×/dia; RD 15."]];
const bar=(v,m,c)=>`<i class="bar ${c}"><b style="width:${m?clamp(100*v/m,0,100):0}%"></b></i>`;
const toast=h=>{const t=$("#toast");t.innerHTML=h;t.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display="none",5000)};
const modal=h=>{$("#mbox").innerHTML=h+`<div class="mrow"><button class="btn" data-a="close">Fechar</button></div>`;$("#modal").style.display="flex"};
const closeM=()=>{$("#modal").style.display="none"};

// ---------- login / criar mesa
function login(){const ok=fbOk(),ult=(()=>{try{return JSON.parse(localStorage.getItem("lp-gm")||"{}")}catch(e){return{}}})();
 $("#app").innerHTML=`<div class="card" style="max-width:520px;margin:30px auto"><h2>Painel do Mestre</h2>
 <label class="f">Modo<select id="k"><option value="fb" ${ok?"":"disabled"}>Online (Firebase)${ok?"":" — configure firebase-config.js"}</option><option value="local" ${ok?"":"selected"}>Local (mesmo navegador)</option></select></label>
 <div id="fbf" class="grid g2" style="margin-top:6px"><label class="f">E-mail do Mestre<input id="em" type="email" value="${esc(ult.em||"")}"></label><label class="f">Senha da conta<input id="pw" type="password"></label></div>
 <div class="grid g3" style="margin-top:6px"><label class="f">Código da mesa<input id="cd" maxlength="12" value="${esc(ult.cd||codigo())}" style="text-transform:uppercase"></label><label class="f">Nome da mesa<input id="nm" value="${esc(ult.nm||"")}"></label><label class="f">Senha da mesa (opcional)<input id="sp" type="password"></label></div>
 <p class="note" id="err"></p><div class="row"><button class="btn pri" data-a="entrar">Entrar / criar mesa</button><button class="btn" data-a="conta">Criar conta de Mestre</button><a class="btn" href="index.html">Voltar à ficha</a></div>
 <p class="note">O código e a senha da mesa são o que os jogadores digitam em <b>Mesa</b> na ficha. Se a mesa já é sua, o código a reabre.</p></div>`;
 const tog=()=>{$("#fbf").style.display=$("#k").value==="fb"?"grid":"none"};$("#k").onchange=tog;tog()}
async function entrar(criarConta){const err=$("#err");try{err.textContent="Conectando…";const k=$("#k").value,sy=await criarSync(k);
  if(k==="fb"){await sy.loginMestre($("#em").value.trim(),$("#pw").value,criarConta);if(criarConta){err.textContent="Conta criada. Entrando…"}}
  const c=norm($("#cd").value);if(!c)throw new Error("Informe um código de mesa.");await sy.criar(c,$("#nm").value.trim(),$("#sp").value);
  try{localStorage.setItem("lp-gm",JSON.stringify({em:$("#em").value,cd:c,nm:$("#nm").value}))}catch(e){}
  M.sy=sy;sy.role="gm";painel()}catch(e){err.textContent=traduz(e);err.className="note bad"}}
const traduz=e=>{const m=e.code||e.message||String(e);return/invalid-credential|wrong-password|user-not-found|invalid-login/.test(m)?"E-mail ou senha incorretos (ou conta ainda não criada).":/email-already/.test(m)?"Este e-mail já tem conta: use Entrar.":/weak-password/.test(m)?"Senha fraca (mínimo 6 caracteres).":/operation-not-allowed/.test(m)?"Ative E-mail/senha e Anônimo em Authentication (veja o README).":/permission|PERMISSION/.test(m)?"Sem permissão: publique as regras do banco (database.rules.json).":m}

// ---------- painel
function painel(){const sy=M.sy;
 $("#app").innerHTML=`<div class="card"><div class="row"><div><h2 id="mn">Mesa</h2><span class="note">Código para os jogadores: <b class="code" id="cod">${esc(sy.c)}</b> · ${sy.k==="fb"?"online":"modo local"}</span></div><span class="sp"></span>
 <button class="btn" data-a="todos" data-b="descanso">Descanso longo (todos)</button><button class="btn" data-a="todos" data-b="turno">Início de turno (todos)</button><button class="btn" data-a="todos" data-b="soldo">Soldo da missão</button><button class="btn" data-a="pedirTodos">Pedir teste</button><button class="btn" data-a="msgTodos">Mensagem</button><button class="btn warn" data-a="sair">Sair</button></div></div>
 <div class="tabs" id="mt">${[["mesa","Jogadores"],["combate","Combate"],["log","Log"]].map(t=>`<button class="tab" data-a="tab" data-b="${t[0]}">${t[1]}</button>`).join("")}</div><div id="pn"></div>`;
 sy.onNome(n=>{const e=$("#mn");if(e)e.textContent=n||"Mesa"});
 sy.onSum(s=>{M.sum=s||{};if(M.tab==="mesa")rMesa();if(M.sel&&$("#modal").style.display==="flex")rDet()});
 sy.onLog(l=>{M.logs.unshift(l);M.logs=M.logs.slice(0,80);if(M.tab==="log")rLog();if(l.sid)logRoll(l)});
 sy.onCombat(c=>{if(c&&!M.cbLocal){M.cb=c;M.cbLocal=1;if(M.tab==="combate")rCb()}});
 tab("mesa")}
const logRoll=l=>{if(/Teste de Portão|Estabilizado|MORTE|morre/.test(l.txt||""))toast(`<b>${esc(l.n)}</b>: ${esc(l.txt)}`)};
function tab(t){M.tab=t;$$("#mt .tab").forEach(b=>b.setAttribute("aria-selected",b.dataset.b===t));({mesa:rMesa,combate:rCb,log:rLog})[t]()}

function card(id,s){const mo=s.mo||s.es,pv=s.pv<=s.pvM/2;
 return`<div class="pc ${mo?"morr":""} ${s.on===false?"off":""}" data-a="abrir" data-id="${id}"><div class="row"><b>${esc(s.n)}</b><span class="note">${CN[s.c]||s.c} · NP ${s.np}</span><span class="sp"></span><i class="dot ${s.on===false?"":"on"}"></i></div>
 <div class="mini"><span>PV ${s.pv}/${s.pvM}</span>${bar(s.pv,s.pvM,"pv")}</div>${s.pfM?`<div class="mini"><span>PF ${s.pf}/${s.pfM}</span>${bar(s.pf,s.pfM,"pf")}</div>`:""}${s.psM?`<div class="mini"><span>PS ${s.ps}/${s.psM}</span>${bar(s.ps,s.psM,"ps")}</div>`:""}<div class="mini"><span>SAN ${s.san}/${s.sanM}</span>${bar(s.san,s.sanM,"san")}</div>
 <div class="row wrap note" style="gap:8px"><span>Def ${s.def}</span><span>RD ${s.rd}</span>${s.c==="oni"||s.c==="pac"?`<span>Fome ${s.fome}</span><span>Hum ${s.hum}</span>`:""}${s.c==="dev"?`<span>Cont ${s.cont}</span>`:""}<span>${s.mo2??0} m</span></div>
 ${mo?`<div class="mbanner ${s.es?"est":""}">${s.es?"ESTABILIZADO":"MORRENDO"} · Portões ${[0,1,2].map(i=>`<i class="gate${i<s.pt?" on":""}"></i>`).join("")}${s.lv?" · levantado":""}</div>`:""}
 <div class="row wrap">${(s.cd||[]).map(c=>`<span class="chip on">${esc(c)}</span>`).join("")}</div></div>`}
function rMesa(){const ids=Object.keys(M.sum);$("#pn").innerHTML=ids.length?`<div class="pcs">${ids.map(i=>card(i,M.sum[i])).join("")}</div>`:`<div class="card"><p>Nenhuma ficha conectada ainda. Peça aos jogadores para abrirem a ficha, tocarem em <b>Mesa</b> e entrarem com o código <b>${esc(M.sy.c)}</b>.</p></div>`}
function rLog(){$("#pn").innerHTML=`<div class="card"><h2>Rolagens da mesa</h2><div class="logbox">${M.logs.map(l=>`<div class="logl"><b>${esc(l.n||"?")}</b> · ${esc(l.txt)} <small class="note">${new Date(l.ts).toLocaleTimeString()}</small></div>`).join("")||"Nada ainda."}</div></div>`}

// ---------- detalhe e comandos
const send=(id,c)=>M.sy.sendCmd(id,c).then(()=>toast("Enviado ao jogador.")).catch(e=>toast("Falha: "+esc(e.message)));
function abrir(id){M.sel=id;delete M.data[id];modal(`<div id="det"></div>`);rDet();M.unData&&M.unData();M.unData=M.sy.onData(id,d=>{M.data[id]=d;if(M.sel===id)rDet()})}
function rDet(){const id=M.sel,s=M.sum[id];if(!s||!$("#det"))return;const d=M.data[id];
 $("#det").innerHTML=`<h3>${esc(s.n)} <small class="note">${CN[s.c]||""} · NP ${s.np} · ${esc(s.pa||"")}</small></h3>
 <div class="grid g4">${[["pv","PV"],["pf","PF"],["ps","PS"],["san","SAN"]].filter(([k])=>k==="pv"||k==="san"||s[k+"M"]).map(([k,l])=>`<label class="f">${l} (${s[k]}/${s[k+"M"]})<span class="row"><input type="number" id="v-${k}" value="${s[k]}" style="width:70px"><button class="btn sm" data-a="set" data-k="${k}">definir</button></span></label>`).join("")}</div>
 <div class="row" style="margin:8px 0"><input type="number" id="dmg" placeholder="valor" style="width:90px"><button class="btn warn" data-a="dano">Dano</button><label class="ck"><input type="checkbox" id="nich"> Nichirin</label><label class="ck"><input type="checkbox" id="irr"> ignora RD</label><button class="btn" data-a="cura">Curar PV</button></div>
 <div class="row wrap">${["Abalado","Agarrado","Amedrontado","Atordoado","Caído","Cego","Desprevenido","Enjoado","Envenenado","Fatigado","Lento","Paralisado","Queimando","Sangrando","Surdo"].map(c=>`<button class="btn sm ${(s.cd||[]).includes(c)?"on":""}" data-a="cond" data-n="${c}" data-on="${(s.cd||[]).includes(c)?0:1}">${c}</button>`).join("")}</div>
 <div class="row" style="margin:8px 0"><button class="btn" data-a="portao" data-n="1">+1 Portão</button><button class="btn" data-a="portao" data-n="-1">−1 Portão</button><button class="btn" data-a="cmd" data-t="descanso">Descanso</button><button class="btn" data-a="cmd" data-t="turno">Início de turno</button><button class="btn" data-a="cmd" data-t="soldo">Soldo</button><button class="btn" data-a="np" data-n="1">NP +1</button><button class="btn" data-a="np" data-n="-1">NP −1</button></div>
 <div class="grid g3"><label class="f">Moedas<span class="row"><input type="number" id="coin" placeholder="±valor" style="width:90px"><button class="btn sm" data-a="moedas">enviar</button></span></label>
 <label class="f">Pedir teste<span class="row"><select id="sk">${D.SK.map(x=>`<option>${x[0]}</option>`).join("")}</select><input type="number" id="skdt" placeholder="DT" style="width:60px"><button class="btn sm" data-a="pedir">pedir</button></span></label>
 <label class="f">Mensagem<span class="row"><input id="msg"><button class="btn sm" data-a="msg">enviar</button></span></label></div>
 <div class="row" style="margin-top:6px"><button class="btn" data-a="addCb" data-id="${id}">Adicionar ao combate</button><button class="btn warn" data-a="delFicha">Remover ficha da mesa</button></div>
 ${d?ficha(d):`<p class="note">Carregando ficha completa…</p>`}`}
function ficha(S){const Dd=E.derive(Object.assign(E.def(S.classe),S));const sk=Object.entries(Dd.sk).filter(([,v])=>v.trained).map(([n,v])=>`${n} ${v.bonus>=0?"+":""}${v.bonus}`).join(" · ");
 return`<h3>Ficha</h3><div class="grid g2"><div><p class="note">${D.ATTRS.map(a=>`<b>${a}</b> ${Dd.atr[a]}`).join(" · ")}<br>Def ${Dd.def} · Esq ${Dd.esq} · Blq ${Dd.blq} · RD ${Dd.rd} · Desl ${Dd.desl} m · DT Kekkijutsu ${Dd.dtK} · DT Formas ${Dd.dtF}${S.classe==="oni"||S.classe==="pac"?` · DT Controle ${Dd.dtC}`:""}</p><p class="note"><b>Origem:</b> ${esc(S.origem||"—")} · <b>Estilo/Arte:</b> ${esc(S.estilo)} / ${esc(S.arte)}<br><b>Âncora:</b> ${esc(S.ancora||"—")}</p><p class="note"><b>Perícias treinadas:</b> ${esc(sk)}</p></div>
 <div><p class="note"><b>Poderes:</b> ${(S.poderes||[]).map(esc).join(", ")||"—"}${(S.pwCustom||[]).length?`<br><b>Criados:</b> ${S.pwCustom.map(c=>esc(c.n)).join(", ")}`:""}</p><p class="note"><b>Armas:</b> ${(S.armas||[]).map(w=>`${esc(w.n)} +${num(w.mel)}`).join(", ")||"—"}${S.armaDem&&S.armaDem.tipo?` · ${esc(S.armaDem.tipo)} +${num(S.armaDem.temp)}`:""}<br><b>Itens:</b> ${(S.itens||[]).map(i=>esc(i.n)+" ×"+i.q).join(", ")||"—"}<br><b>Segredo:</b> ${esc(S.segredo||"—")}</p></div></div>`}

// ---------- combate
const cbSave=()=>{M.cbLocal=1;M.sy.setCombat(pub()).catch(()=>{})};
const pub=()=>({rod:M.cb.rod,t:M.cb.t,o:(M.cb.o||[]).map(c=>({n:c.n,i:c.i,pc:c.pc?1:0,s:c.pc?"":(c.pv<=0?"caído":c.pv<c.pvM/2?"ferido":"ileso"),c:(c.cd||[]).join(", ")}))});
function rCb(){const cb=M.cb;
 $("#pn").innerHTML=`<div class="card"><div class="row"><h2>Combate <small>rodada ${cb.rod}</small></h2><span class="sp"></span><button class="btn pri" data-a="prox">Próximo turno</button><button class="btn" data-a="ordena">Ordenar</button><button class="btn" data-a="novoCb">Zerar</button><button class="btn" data-a="pcsCb">Importar jogadores</button></div>
 <div class="row" style="margin:8px 0"><select id="adv">${ADV.map((a,i)=>`<option value="${i}">${a[0]} · NP ${a[1]} · PV ${a[2]}</option>`).join("")}</select><input type="number" id="advn" value="1" min="1" max="9" style="width:60px"><button class="btn" data-a="addAdv">Adicionar inimigo</button><input id="cn" placeholder="NPC livre" style="width:130px"><input type="number" id="cpv" placeholder="PV" style="width:70px"><button class="btn" data-a="addNpc">Adicionar</button></div>
 <table class="tb"><tr><th></th><th>Nome</th><th>Ini</th><th>PV</th><th>Def</th><th>Notas</th><th></th></tr>${(cb.o||[]).map((c,i)=>`<tr class="${i===cb.t?"turn":""}"><td>${i===cb.t?"▶":""}</td><td><b>${esc(c.n)}</b>${c.pc?` <small class="note">jogador</small>`:""}</td><td><input type="number" value="${c.i}" data-a="ini" data-i="${i}" style="width:56px"></td>
 <td>${c.pc?`${(M.sum[c.id]||{}).pv??"?"}/${(M.sum[c.id]||{}).pvM??"?"}`:`<button class="btn sm" data-a="hp" data-i="${i}" data-n="-5">−5</button><button class="btn sm" data-a="hp" data-i="${i}" data-n="-1">−1</button> <b>${c.pv}</b>/${c.pvM} <button class="btn sm" data-a="hp" data-i="${i}" data-n="1">+1</button><button class="btn sm" data-a="hp" data-i="${i}" data-n="5">+5</button>`}</td><td>${c.def??""}</td><td class="note">${esc(c.nt||"")}</td><td><button class="btn sm warn" data-a="delCb" data-i="${i}">×</button></td></tr>`).join("")||`<tr><td colspan="7" class="note">Vazio. Importe os jogadores e adicione inimigos.</td></tr>`}</table>
 <p class="note">Os jogadores veem a ordem, o turno e o estado dos inimigos (ileso/ferido/caído), sem números.</p></div>`}
const A={};
A.close=closeM;A.tab=el=>tab(el.dataset.b);A.entrar=()=>entrar(false);A.conta=()=>entrar(true);
A.sair=async()=>{await M.sy.sair();M.sy=null;login()};
A.abrir=el=>abrir(el.dataset.id);
A.set=el=>send(M.sel,{t:"set",k:el.dataset.k,v:num($("#v-"+el.dataset.k).value)});
A.dano=()=>{const v=num($("#dmg").value);if(v)send(M.sel,{t:"dano",v,nich:$("#nich").checked?1:0,irr:$("#irr").checked?1:0})};
A.cura=()=>{const v=num($("#dmg").value);if(v)send(M.sel,{t:"cura",v})};
A.cond=el=>send(M.sel,{t:"cond",n:el.dataset.n,on:+el.dataset.on});
A.portao=el=>send(M.sel,{t:"portao",n:+el.dataset.n});
A.cmd=el=>send(M.sel,{t:el.dataset.t});
A.np=el=>send(M.sel,{t:"np",v:clamp(num((M.sum[M.sel]||{}).np)+ +el.dataset.n,1,20)});
A.moedas=()=>{const v=num($("#coin").value);if(v)send(M.sel,{t:"moedas",v})};
A.pedir=()=>send(M.sel,{t:"teste",sk:$("#sk").value,dt:$("#skdt").value===""?null:num($("#skdt").value)});
A.msg=()=>{const t=$("#msg").value.trim();if(t)send(M.sel,{t:"msg",txt:t})};
A.delFicha=async()=>{if(!confirm("Remover esta ficha da mesa?"))return;await M.sy.delSheet(M.sel);closeM()};
A.todos=el=>{const t=el.dataset.b;Object.keys(M.sum).forEach(id=>send(id,{t}))};
A.pedirTodos=()=>modal(`<h3>Pedir teste a todos</h3><div class="row"><select id="sk">${D.SK.map(x=>`<option>${x[0]}</option>`).join("")}</select><input type="number" id="skdt" placeholder="DT" style="width:70px"><button class="btn pri" data-a="pedirEnv">Pedir</button></div>`);
A.pedirEnv=()=>{const sk=$("#sk").value,dt=$("#skdt").value===""?null:num($("#skdt").value);Object.keys(M.sum).forEach(id=>send(id,{t:"teste",sk,dt}));closeM()};
A.msgTodos=()=>modal(`<h3>Mensagem para todos</h3><div class="row"><input id="msg" style="flex:1"><button class="btn pri" data-a="msgEnv">Enviar</button></div>`);
A.msgEnv=()=>{const t=$("#msg").value.trim();if(t)Object.keys(M.sum).forEach(id=>send(id,{t:"msg",txt:t}));closeM()};
A.addCb=el=>{const s=M.sum[el.dataset.id];if(!s||M.cb.o.some(c=>c.id===el.dataset.id))return;M.cb.o.push({id:el.dataset.id,n:s.n,i:s.ini||0,pc:1,def:s.def});cbSave();toast("Adicionado ao combate.")};
A.pcsCb=()=>{for(const[id,s]of Object.entries(M.sum))if(!M.cb.o.some(c=>c.id===id))M.cb.o.push({id,n:s.n,i:s.ini||0,pc:1,def:s.def});cbSave();rCb()};
A.addAdv=()=>{const a=ADV[+$("#adv").value],n=clamp(num($("#advn").value,1),1,9);for(let i=1;i<=n;i++)M.cb.o.push({id:"n"+Date.now()+i,n:n>1?`${a[0]} ${i}`:a[0],i:0,pc:0,pv:a[2],pvM:a[2],def:a[3],nt:`Atq +${a[4]} · ${a[5]} · ${a[6]}`});cbSave();rCb()};
A.addNpc=()=>{const n=$("#cn").value.trim();if(!n)return;const pv=num($("#cpv").value,10);M.cb.o.push({id:"n"+Date.now(),n,i:0,pc:0,pv,pvM:pv});cbSave();rCb()};
A.ordena=()=>{const cur=M.cb.o[M.cb.t];M.cb.o.sort((a,b)=>b.i-a.i);M.cb.t=Math.max(0,M.cb.o.indexOf(cur));cbSave();rCb()};
A.prox=()=>{const cb=M.cb;if(!cb.o.length)return;cb.t++;if(cb.t>=cb.o.length){cb.t=0;cb.rod++}const c=cb.o[cb.t];if(c.pc)send(c.id,{t:"turno"});cbSave();rCb()};
A.novoCb=()=>{M.cb={rod:1,t:0,o:[]};cbSave();rCb()};
A.delCb=el=>{M.cb.o.splice(+el.dataset.i,1);M.cb.t=Math.min(M.cb.t,Math.max(0,M.cb.o.length-1));cbSave();rCb()};
A.hp=el=>{const c=M.cb.o[+el.dataset.i];c.pv=clamp(c.pv+ +el.dataset.n,0,c.pvM);cbSave();rCb()};
document.addEventListener("click",e=>{const el=e.target.closest("[data-a]");if(!el||el.tagName==="INPUT")return;if(el.classList.contains("pc")&&e.target.closest("button"))return;const f=A[el.dataset.a];if(f)f(el)});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.a==="ini"){M.cb.o[+t.dataset.i].i=num(t.value);cbSave()}});
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal"){closeM();M.sel=null;M.unData&&M.unData()}});
try{const t=localStorage.getItem("lp-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
login();
