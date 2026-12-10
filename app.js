import {initChar,X,D,E,$,$$,esc,num,clamp,isOni,humano,load,save,pick,recalc,say,plain,pget,pset,inp,sel,ta,chk,pips,bar,modal,closeModal,adj,fT} from "./ctx.js";
import "./tabs.js";
import "./tabs2.js";
import {criarSync,fbOk,codigo,norm} from "./sync.js";
const TABS=[["ficha","Ficha"],["combate","Combate"],["pericias","Perícias"],["tecnicas","Técnicas"],["poderes","Poderes"],["equip","Equipamento"],["notas","Notas"]];

// ---------- HUD
function hud(){const{S,Dd}=X,cl=D.CLS[S.classe],res=[["pv","PV","pv"]];if(cl.pf)res.push(["pf","PF","pf"]);if(cl.ps)res.push(["ps","PS","ps"]);res.push(["san","SAN","san"]);
 let h=res.map(([r,l,c])=>`<div class="hres"><div class="hl"><b>${l}</b><button class="btn" data-act="adj" data-a="${r}" data-b="-1" aria-label="${l} −1">−</button><input type="number" data-hud="${r}" aria-label="${l} atual" value="${Dd.cur[r]}"><span>/ ${Dd.M[r]}</span><button class="btn" data-act="adj" data-a="${r}" data-b="1" aria-label="${l} +1">+</button></div>${bar(Dd.cur[r],Dd.M[r],c)}</div>`).join("");
 h+=`<div class="hextra"><span>Def <b>${Dd.def}</b></span><span>Esq <b>${Dd.esq}</b></span><span>Blq <b>${Dd.blq}</b></span><span>RD <b>${Dd.rd}</b></span>${isOni(S.classe)?`<span>Fome <b>${Dd.fome}</b></span><span>Hum <b>${Dd.hum}</b></span>`:""}${S.classe==="dev"?`<span>Cont <b>${num(S.cont)}</b></span>`:""}<span class="rd">Rodada <b>${S.rodada}</b></span></div>`;
 $("#hud").innerHTML=h;
 const mo=S.morr;$("#morr").innerHTML=mo.on||mo.estab?`<div class="mbanner ${mo.estab?"est":""}"><b>${mo.estab?"ESTABILIZADO":"MORRENDO"}</b> · Portões ${[0,1,2].map(i=>`<i class="gate${i<mo.portoes?" on":""}"></i>`).join("")} · DT ${E.portaoDT(S,Dd)} <button class="btn sm" data-tab="combate" data-act="tab" data-a="combate">Abrir painel</button></div>`:"";
 $("#tabs").innerHTML=TABS.map(t=>`<button class="tab" role="tab" data-act="tab" data-a="${t[0]}" aria-selected="${X.tab===t[0]}">${t[1]}</button>`).join("");
 document.body.dataset.cls=S.classe}
function hudLite(){const{Dd}=X;$$("[data-hud]").forEach(i=>{if(document.activeElement!==i)i.value=Dd.cur[i.dataset.hud]});}
export function render(keepFocus){recalc();hud();const p=$("#panel");const fn=X.tabs[X.tab]||X.tabs.ficha;const ae=document.activeElement,pp=ae&&ae.dataset&&ae.dataset.p,st=window.scrollY;
 p.innerHTML=fn();if(pp&&keepFocus){const n=$(`[data-p="${pp}"]`,p);if(n){n.focus();try{n.setSelectionRange(99,99)}catch(e){}}}else window.scrollTo(0,st);
 const sel=$("#charSel");sel.innerHTML=Object.values(X.DB.chars).map(c=>`<option value="${c.id}" ${c.id===X.S.id?"selected":""}>${esc(c.nome||"Sem nome")} · ${esc(D.CLS[c.classe].n)} NP ${c.np}</option>`).join("");
 syncBtn();save()}
X.render=render;

// ---------- aba Ficha
X.tabs.ficha=function(){const{S,Dd}=X,k=S.classe,cl=D.CLS[k],np=Dd.np,org=E.orgObj(S),origs=E.orgsFor(k);
 const checks=Dd.checks.map(c=>`<li class="${c[0]?"ok":"bad"}">${c[0]?"✓":"✗"} ${esc(c[1])}</li>`).join("");
 const prog=D.PROG[k][np-1],next=np<20?D.PROG[k][np]:"";
 let h=`<div class="card"><h2>Identidade</h2><div class="grid g3">${inp("nome","Nome")}${sel("classe","Classe",Object.entries(D.CLS).map(([a,b])=>[a,b.n]),1)}
 <label class="f">Origem<select data-p="origem" data-rr="1"><option value="">—</option>${origs.map(o=>`<option ${S.origem===o[0]?"selected":""} value="${esc(o[0])}">${esc(o[0])}${o[4]&&o[4]!==1?" ★":""}</option>`).join("")}</select></label>
 <label class="f">NP (1 a 20)<span class="row"><button class="btn" data-act="np" data-a="-1">−</button><input type="number" min="1" max="20" data-p="np" data-rr="1" value="${np}" style="width:64px"><button class="btn" data-act="np" data-a="1">+</button></span></label>
 <label class="f">Patente / posto<input readonly value="${esc(Dd.patente)}"></label>${sel("percAttr","Percepção usa",["INT","PRE"],1)}${sel("lutaAttr","Luta usa",["FOR","AGI"],1)}
 ${inp("ancora","Âncora (pessoa que você protege)")}${inp("segredo","Segredo")}</div>
 ${org?`<div class="up"><b>${esc(org[0])}</b> — ${esc(org[2])}<br><span class="note">Gancho: ${esc(org[3])} · Perícias treinadas automaticamente: ${org[1].join(", ")}</span></div>`:""}</div>
 <div class="card"><h2>Atributos <small>${np===1?"criação":"limite "+(np===20?6:5)}</small></h2><div class="attrs">${D.ATTRS.map(a=>`<div class="attr"><b>${a}</b><div class="row"><button class="btn sm" data-act="atr" data-a="${a}" data-b="-1">−</button><input type="number" min="0" max="6" data-p="${a}" data-rr="1" value="${num(S[a])}"><button class="btn sm" data-act="atr" data-a="${a}" data-b="1">+</button></div><small>${{AGI:"Defesa, reflexo",FOR:"dano, carga",INT:"perícias extras",PRE:"SAN e DT de Kekkijutsu",VIG:"PV, PF/PS, Bloqueio, Portões"}[a]}${Dd.atr[a]!==num(S[a])?` · efetivo ${Dd.atr[a]}`:""}</small></div>`).join("")}</div>
 <p class="note">${isOni(k)?"Onis: 5 pontos; FOR ou VIG podem chegar a 4 na criação.":"4 pontos; máximo 3 na criação."} Reduzir um atributo a 0 devolve 1 ponto (rola 2d20, fica o menor).</p></div>
 <div class="card"><h2>Conferência automática</h2><ul class="chk">${checks}</ul></div>
 <div class="card"><h2>Neste NP <small>${np}</small></h2><p>${esc(prog)}</p>${next?`<p class="note"><b>Próximo NP:</b> ${esc(next)}</p>`:""}</div>
 <div class="card"><h2>Números da ficha</h2><div class="grid g4">${[["Defesa",Dd.def],["Esquiva",Dd.esq],["Bloqueio",Dd.blq],["Deslocamento",Dd.desl+" m"],["Carga",Dd.carga+" itens"],["RD",Dd.rd],["DT Kekkijutsu",Dd.dtK],["DT Formas",Dd.dtF],["Regeneração",isOni(k)||k==="dev"?Dd.regen+"/turno":"—"],isOni(k)?["DT Controle",Dd.dtC]:["Iniciativa","+"+Dd.sk.Iniciativa.bonus]].map(([a,b])=>`<div class="stat"><small>${a}</small><b>${b}</b></div>`).join("")}</div>
 <div class="grid g3" style="margin-top:8px">${inp("X.def","Bônus extra de Defesa","n")}${inp("X.rd","RD extra","n")}${inp("X.pv","PV máx. extra","n")}${cl.pf?inp("X.pf","PF máx. extra","n"):""}${cl.ps?inp("X.ps","PS máx. extra","n"):""}${inp("X.san","SAN máx. extra","n")}${inp("mod","Modificador em testes","n")}${inp("bdano","Dano extra","n")}</div></div>`;
 if(isOni(k)){const hm=D.HUMS.find(x=>Dd.hum>=x[0])||D.HUMS[3];h+=`<div class="card"><h2>Humanidade e Fome</h2><div class="grid g2"><div class="dv"><span>Humanidade <small>(nunca se recupera)</small></span>${pips(10,Dd.hum,"hum")}<div class="eff">${hm?`<b>${hm[1]}:</b> ${esc(hm[2])}`:""}</div></div>
 <div class="dv"><span>Fome (0 a 5)</span>${pips(5,Dd.fome,"fome",1)}<div class="eff">${esc(D.FOMES[Dd.fome])}</div></div></div>${chk("ancoraViva","Âncora à vista (−5 de DT no Controle)")}</div>`}
 if(k==="dev"){const c=num(S.cont),ct=D.CONTS.find(x=>c>=x[0]);h+=`<div class="card"><h2>Contaminação</h2>${pips(10,c,"cont",1)}<div class="eff">${ct?esc(ct[1]):"Nenhum efeito visível."}</div><div class="grid g3" style="margin-top:6px">${inp("transb","Transbordos","n")}</div><p class="note">Cicatrizes: ${S.cicatrizes.map(esc).join(" · ")||"nenhuma"}</p></div>`}
 return h};
X.tabs.notas=()=>`<div class="card"><h2>Notas</h2><div class="grid g2">${ta("aparencia","Aparência",100)}${ta("historia","História",100)}${ta("aliados","Aliados e contatos",100)}${ta("missoes","Missões",100)}${ta("corvo","Corvo Kasugai",70)}${ta("diario","Diário",160)}</div></div>`;

// ---------- ações
const A=X.acts;
A.tab=el=>{X.tab=el.dataset.a;render()};
A.close=()=>closeModal();
A.adj=el=>{const k=el.dataset.a,d=+el.dataset.b;if(k==="pv"&&d<0)return A.dano(null,-d);adj(k,d);render()};
A.dano=(el,v)=>{const n=v??num(prompt("Dano recebido (a RD é descontada):","5"));if(!n)return;const r=E.aplicarDano(X.S,X.Dd,n);say(`<b>Dano ${n}</b> → −${r.dano} PV (RD ${X.Dd.rd})${r.morreu?` · <span class="bad">MORTE</span>`:""}${r.caiu?` · <span class="bad">caiu a 0 PV (${r.estado})</span>`:""}${r.grave?" · ferimento grave: Fortitude DT 15 ou Sangrando e Atordoado":""}`);render()};
A.np=el=>{const S=X.S,n=clamp(num(S.np)+ +el.dataset.a,1,20);if(n===S.np)return;const before={...X.Dd.M};S.np=n;recalc();if(+el.dataset.a>0){const M=X.Dd.M;for(const r of["pv","pf","ps","san"])S.cur[r]=Math.min(M[r],num(S.cur[r])+Math.max(0,M[r]-before[r]));say(`<b>NP ${n}</b>: ${esc(D.PROG[S.classe][n-1])}`)}render()};
A.atr=el=>{const a=el.dataset.a,S=X.S;S[a]=clamp(num(S[a])+ +el.dataset.b,0,6);render()};
A.hum=el=>{X.S.hum=+el.dataset.a===num(X.S.hum)?+el.dataset.a-1:+el.dataset.a;render()};
A.fome=el=>{X.S.fome=+el.dataset.a===num(X.S.fome)?+el.dataset.a-1:+el.dataset.a;render()};
A.cont=el=>{X.S.cont=+el.dataset.a===num(X.S.cont)?+el.dataset.a-1:+el.dataset.a;if(X.S.cont>=10)A.transbordo();render()};
A.transbordo=()=>{const S=X.S;S.cont=5;S.transb=num(S.transb)+1;const d=E.rx("2d6").total;S.cur.san=Math.max(0,num(S.cur.san)-d);S.X.sanPen=num(S.X.sanPen)+3;say(`<b class="bad">TRANSBORDO!</b> −${d} SAN, SAN máx. −3, Contaminação volta a 5. Escolha uma Cicatriz Oni.${S.transb>=3?" Terceiro Transbordo: o corpo rejeita o oni.":""}`)};
A.newChar=()=>{const c=E.def();X.DB.chars[c.id]=c;pick(c.id);X.tab="ficha";if(X.sync)bind();render()};
A.dupChar=()=>{const c=JSON.parse(JSON.stringify(X.S));c.id=E.uid();c.nome=(c.nome||"")+" (cópia)";X.DB.chars[c.id]=c;pick(c.id);render()};
A.delChar=el=>{if(el.dataset.armed!=="1"){el.dataset.armed="1";el.textContent="Confirmar?";setTimeout(()=>{el.dataset.armed="";el.textContent="Excluir"},3000);return}
 const id=X.S.id;if(X.sync&&X.sync.role==="player")X.sync.delSheet(id).catch(()=>{});delete X.DB.chars[id];if(!Object.keys(X.DB.chars).length){const c=E.def();X.DB.chars[c.id]=c}pick(Object.keys(X.DB.chars)[0]);render()};
A.theme=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("lp-theme",r.dataset.theme)}catch(e){}};
A.print=()=>window.print();
A.io=()=>{modal(`<h3>Exportar / importar</h3><p class="note">O arquivo contém todos os seus personagens.</p><div class="row"><button class="btn pri" data-act="exp">Baixar JSON</button><label class="btn">Importar JSON<input type="file" accept=".json" id="impf" hidden></label></div>`);$("#impf").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());const ch=j.chars||(j.id?{[j.id]:j}:null);if(!ch)throw 0;Object.assign(X.DB.chars,ch);pick(j.cur&&ch[j.cur]?j.cur:Object.keys(ch)[0]);closeModal();render();say("Importado.")}catch(x){say("Arquivo inválido.")}}};
A.exp=()=>{const b=new Blob([JSON.stringify(X.DB)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="lamina-e-presa-fichas.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
A.log=()=>{modal(`<h3>Histórico de rolagens</h3><div id="logbox" class="logbox">${X.LOG.map(x=>`<div class="logl">${x}</div>`).join("")||"Nada ainda."}</div>${X.sync?`<h3>Mesa</h3><div id="tlog" class="logbox"></div>`:""}`)};

// ---------- eventos
document.addEventListener("click",e=>{const el=e.target.closest("[data-act]");if(!el)return;const f=A[el.dataset.act];if(f){e.preventDefault();f(el)}});
document.addEventListener("change",e=>{const t=e.target;
 if(t.id==="charSel"){const old=X.S.id;pick(t.value);if(X.sync){X.sync.putSum(old,{on:false}).catch(()=>{});bind()}render();return}
 if(t.dataset.hud){X.S.cur[t.dataset.hud]=clamp(num(t.value),0,X.Dd.M[t.dataset.hud]);if(t.dataset.hud==="pv"&&X.S.cur.pv===0&&!X.S.morr.on&&!X.S.conds.Inconsciente)E.cairA0(X.S,X.Dd,m=>m.t&&say(fT(m.t)));render();return}
 if(t.dataset.p){let v=t.type==="checkbox"?t.checked:t.type==="number"?num(t.value):t.value;pset(t.dataset.p,v);
  if(t.dataset.p==="classe"){const S=X.S;if(!E.orgsFor(S.classe).some(o=>o[0]===S.origem))S.origem="";S.armas=[];S.itens=S.itens.filter(i=>i.n!=="Kit médico");S.poderes=[];S.estilo=D.CLS[S.classe].pf?S.estilo:S.estilo;initChar()}
  if(t.dataset.p==="origem"&&X.S.np===1)initChar();
  if(t.dataset.p==="np"){X.S.np=clamp(v,1,20)}
  if(t.dataset.rr){render()}else{recalc();hudLite();save()}}
 else if(t.dataset.k){X.tabs.__chg&&X.tabs.__chg(t)}});
document.addEventListener("input",e=>{const t=e.target;if(t.dataset.p&&t.type!=="checkbox"&&t.tagName!=="SELECT"&&!t.dataset.rr){pset(t.dataset.p,t.type==="number"?num(t.value):t.value);save()}});
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});

// ---------- Mesa (sincronização)
const SUMKEYS=s=>{const D0=X.Dd;return{n:s.nome||"Sem nome",c:s.classe,np:D0.np,pv:D0.cur.pv,pvM:D0.M.pv,pf:D0.cur.pf,pfM:D0.M.pf,ps:D0.cur.ps,psM:D0.M.ps,san:D0.cur.san,sanM:D0.M.san,hum:D0.hum,fome:D0.fome,cont:num(s.cont),def:D0.def,rd:D0.rd,
 cd:Object.keys(s.conds).filter(k=>s.conds[k]),mo:s.morr.on?1:0,es:s.morr.estab?1:0,pt:s.morr.portoes,mk:s.morr.marcas,lv:s.morr.levantado?1:0,ini:s.ini||0,on:true,pa:s.patente||D0.patente,mo2:s.moedas}};
let lastS="",lastD="",pushT;
function pushSync(){const sy=X.sync;if(!sy||sy.role!=="player")return;clearTimeout(pushT);pushT=setTimeout(()=>{const S=X.S,sm=SUMKEYS(S),a=JSON.stringify(sm);if(a!==lastS){lastS=a;sy.putSum(S.id,sm).catch(()=>{})}
 const d=JSON.stringify(S);if(d!==lastD){lastD=d;sy.putData(S.id,S).catch(()=>{})}},700)}
X.onChange.push(pushSync);
function aplicaCmd(c){const S=X.S,Dd=recalc();const H=x=>say(`<span class="gm">Mestre</span> ${x}`);
 switch(c.t){
  case"dano":{const r=E.aplicarDano(S,Dd,num(c.v),{nichirin:!!c.nich,ignoraRD:!!c.irr});H(`causou ${num(c.v)} de dano (${r.dano} após RD).${r.caiu?" Você caiu a 0 PV.":""}`);break}
  case"cura":{S.cur.pv=Math.min(Dd.M.pv,num(S.cur.pv)+num(c.v));if(S.morr.on&&S.cur.pv>0)E.sairMorrendo(S,{pv:S.cur.pv});H(`curou ${num(c.v)} PV.`);break}
  case"set":{if(["pv","pf","ps","san"].includes(c.k))S.cur[c.k]=clamp(num(c.v),0,Dd.M[c.k]);else if(["moedas","hum","fome","cont"].includes(c.k))S[c.k]=num(c.v);H(`ajustou ${c.k} para ${c.v}.`);break}
  case"cond":{if(c.on)S.conds[c.n]=1;else delete S.conds[c.n];if(c.n==="Morrendo"&&c.on)E.cairA0(S,Dd);H(`${c.on?"aplicou":"removeu"} ${c.n}.`);break}
  case"portao":{if(!S.morr.on)E.cairA0(S,Dd);S.morr.portoes=clamp(S.morr.portoes+num(c.n),0,3);H(`${c.n>0?"abriu":"fechou"} Portão(ões): ${S.morr.portoes}/3.`);break}
  case"np":{S.np=clamp(num(c.v),1,20);H(`definiu seu NP em ${S.np}.`);break}
  case"descanso":{H("concedeu um descanso longo: "+E.descanso(S,recalc()).join(" · "));break}
  case"turno":{const r=E.inicioTurno(S,Dd);H(`início de turno: ${r.out.join(" · ")||"—"}`);break}
  case"soldo":{S.moedas=num(S.moedas)+50*Dd.np;H(`pagou o soldo: +${50*Dd.np} m.`);break}
  case"moedas":{S.moedas=num(S.moedas)+num(c.v);H(`${c.v>=0?"deu":"cobrou"} ${Math.abs(num(c.v))} m.`);break}
  case"item":{S.itens.push({n:c.n,q:num(c.q,1),d:c.d||""});H(`entregou ${c.n}.`);break}
  case"msg":H(esc(c.txt||""));break;
  case"teste":{X.pedido=c;H(`pede um teste de <b>${esc(c.sk)}</b>${c.dt?` (DT ${c.dt})`:""}.`);if(X.tabs.__pedido)X.tabs.__pedido(c);break}
  case"socorro":{if(c.tipo==="cura"){const b=num(S.cur.pv);S.cur.pv=Math.min(Dd.M.pv,b+num(c.cura));say(`<b>${esc(c.de||"Aliado")}</b> curou você: +${S.cur.pv-b} PV (primeiros socorros, 1×/cena por paciente).`);break}const r=E.receberSocorro(S,Dd,{tipo:c.tipo,tot:num(c.tot),cura:num(c.cura)});say(`<b>${esc(c.de||"Aliado")}</b> ${c.tipo==="levantar"?"tenta levantar você":"segura a porta"}: ${esc(r.msg)}`);break}
 }
 recalc();render()}
function syncBtn(){const b=$("#syncBtn");if(!b)return;const s=X.sync;b.textContent=s?`● Mesa ${s.c}`:"Mesa";b.classList.toggle("on",!!s)}
A.mesa=async()=>{const s=X.sync;
 if(s){modal(`<h3>Mesa ${esc(s.c)}</h3><p class="note">Conectado (${s.k==="fb"?"online":"modo local"}). Esta ficha envia seu estado em tempo real e recebe comandos do Mestre.</p><div class="row"><button class="btn" data-act="mesaLog">Ver log da mesa</button><button class="btn warn" data-act="mesaSair">Sair da mesa</button></div>`);return}
 const ok=fbOk();modal(`<h3>Entrar na mesa</h3>
 <label class="f">Modo<select id="m-k"><option value="fb" ${ok?"":"disabled"}>Online (Firebase)${ok?"":" — não configurado"}</option><option value="local" ${ok?"":"selected"}>Local (mesmo navegador/aparelho)</option></select></label>
 <div class="grid g2"><label class="f">Código da mesa<input id="m-c" maxlength="12" placeholder="ABC123" style="text-transform:uppercase"></label><label class="f">Senha (opcional)<input id="m-p" type="password"></label></div>
 <p class="note" id="m-e"></p><div class="row"><button class="btn pri" data-act="mesaIr">Entrar</button></div>`)};
A.mesaIr=async()=>{const e=$("#m-e");try{e.textContent="Conectando…";const sy=await criarSync($("#m-k").value);await sy.anon();await sy.entrar($("#m-c").value,$("#m-p").value);ligar(sy);closeModal();say(`Conectado à mesa <b>${esc(sy.c)}</b>.`);try{localStorage.setItem("lp-mesa",JSON.stringify({k:sy.k,c:sy.c,p:$("#m-p")?"":""}))}catch(x){}}catch(x){e.textContent=x.message||String(x);e.className="note bad"}};
async function bind(){const sy=X.sync;if(!sy||sy.role!=="player")return;X.unCmd&&X.unCmd();lastS=lastD="";try{await sy.putSum(X.S.id,SUMKEYS(X.S));await sy.putData(X.S.id,X.S)}catch(e){}sy.presence(X.S.id);X.unCmd=sy.onCmd(X.S.id,aplicaCmd)}
function ligar(sy){X.sync=sy;sy.role="player";
 sy.onLog(l=>{const t=$("#tlog");if(t){t.insertAdjacentHTML("afterbegin",`<div class="logl"><b>${esc(l.n||"Mestre")}</b>: ${esc(l.txt)}</div>`)}});
 sy.onSum(s=>{X.roster=s});sy.onCombat(c=>{X.combate=c;if(X.tab==="combate"&&X.tabs.__cb)X.tabs.__cb()});
 bind().then(render)}
X.bind=bind;
A.mesaSair=async()=>{if(X.sync){try{await X.sync.putSum(X.S.id,{on:false})}catch(e){}await X.sync.sair();X.sync=null}closeModal();render()};
A.mesaLog=()=>{modal(`<h3>Log da mesa</h3><div id="tlog" class="logbox"></div>`)};
window.addEventListener("beforeunload",()=>{if(X.sync&&X.sync.role==="player")X.sync.putSum(X.S.id,{on:false}).catch(()=>{})});

// ---------- inicialização
try{const t=localStorage.getItem("lp-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
load();render();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
export{ligar};
