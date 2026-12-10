import {X,D,E,$,$$,esc,num,clamp,isOni,humano,save,recalc,say,inp,sel,ta,chk,modal,closeModal,fT,pget,pset} from "./ctx.js";
const A=X.acts,T=X.tabs,R=()=>X.render();

// ================= TÉCNICAS =================
const defP=()=>({n:"Minha Respiração",at:"AGI",f:[0,1,2,3,4,5].map(()=>({n:"",e:""}))});
const defA=()=>({n:"Minha Arte",t:[0,1,2,3,4].map(()=>({n:"",e:""}))});
T.tecnicas=function(){const{S,Dd}=X,k=S.classe,np=Dd.np,cl=D.CLS[k];let h="";
 if(cl.pf||k==="dev"){const cu=S.estilo==="custom"&&S.pCustom,st=cu?{n:S.pCustom.n,k:"自",sk:"",pos:"Defina a Postura (até 2 pontos, §7.6).",fr:"Defina uma Fraqueza clara.",cor:"—",f:S.pCustom.f.map(x=>[x.n||"—",x.e||""])}:D.ST[S.estilo];
  h+=`<div class="card"><h2>Respiração <small>${esc(st.n)} ${st.k}</small></h2><div class="grid g3">
  <label class="f">Estilo<select data-p="estilo" data-rr="1">${Object.entries(D.ST).map(([a,b])=>`<option value="${a}" ${S.estilo===a?"selected":""}>${b.n} ${b.k}</option>`).join("")}<option value="custom" ${cu?"selected":""}>Criar a minha (§7.6)</option></select></label>
  <label class="f">Atributo-chave (DT)<input readonly value="${cu?esc(S.pCustom.at):st.at} · DT ${Dd.dtF}"></label><label class="f">Cor da lâmina<input readonly value="${esc(st.cor||"—")}"></label></div>
  <p><b>Postura:</b> ${esc(st.pos)}<br><b>Fraqueza:</b> ${esc(st.fr)}</p>
  <table class="tb"><tr><th>Patamar</th><th>NP</th><th>PF</th><th>Forma</th></tr>${D.FORMAS.map((f,i)=>`<tr class="${np<f[1]?"lock":""}"><td>${f[0]} · ${f[3]}</td><td>${f[1]}</td><td>${E.formaCusto(S,Dd,i)}</td><td><b>${esc(st.f[i][0])}</b> — ${esc(st.f[i][1])}</td></tr>`).join("")}</table>
  <p class="note">Respiração do Sol é secreta: concedida só pelo Mestre. ${chk("tg.sol","Possuo a Respiração do Sol (−1 PF por Forma, +1d8; −1d6 PV em Suprema+)")}</p>
  ${cu?customP():`<button class="btn" data-act="custP">Criar minha Respiração (guia §7.6)</button>`}</div>`}
 if(cl.ps){const cu=S.arte==="custom"&&S.aCustom;h+=`<div class="card"><h2>Kekkijutsu</h2><div class="grid g3"><label class="f">Arte<select data-p="arte" data-rr="1">${Object.entries(D.ARTES).filter(([a])=>S.classe==="pac"?["apoio","sangue"].includes(a):S.classe==="dev"?a!=="apoio":true).map(([a,b])=>`<option value="${a}" ${S.arte===a?"selected":""}>${b.n}</option>`).join("")}${S.classe!=="pac"?`<option value="custom" ${cu?"selected":""}>Criar a minha (§8.4)</option>`:""}</select></label>
  ${k==="oni"&&np>=13?`<label class="f">Arte secundária (Poder Menor)<select data-p="arte2" data-rr="1">${Object.entries(D.ARTES).map(([a,b])=>`<option value="${a}" ${S.arte2===a?"selected":""}>${b.n}</option>`).join("")}</select></label>`:""}
  ${sel("kAtk","Ataque do Kekkijutsu usa",["Luta","Pontaria"])}</div>${S.arte==="custom"?customA():(()=>{const ar=D.ARTES[S.arte];return ar?`<p class="note">${esc(ar.d)}</p><table class="tb"><tr><th>Poder</th><th>NP</th><th>PS</th><th>Efeito</th></tr>${D.KEK.map((q,i)=>`<tr class="${np<D.kekMinNP(k,i)?"lock":""}"><td><b>${esc(ar.t[i][0])}</b><br><small>${q[0]} · ${q[3]}</small></td><td>${D.kekMinNP(k,i)}</td><td>${q[2]}</td><td>${esc(ar.t[i][1])}</td></tr>`).join("")}</table>`:""})()}
  <p class="note">DT dos efeitos: <b>${Dd.dtK}</b> (10 + PRE + NP/2). ${k==="dev"?"Devorador: role 1d6 a cada uso (1 falha; 1–2 em Supremo+).":""}${k==="pac"?" Pacífico: só Apoio ou Sangue adaptada (queima apenas onis).":""}</p>${S.arte!=="custom"&&k!=="pac"?`<button class="btn" data-act="custA">Criar a minha Arte (guia §8.4)</button>`:""}</div>`}
 return h};
const customP=()=>{const c=X.S.pCustom;return`<h3>Minha Respiração</h3><div class="grid g3">${inp("pCustom.n","Nome")}${sel("pCustom.at","Atributo-chave",["AGI","FOR","VIG","PRE"],1)}</div><p class="note">Valor por Forma: 1, 2, 3, 4, 5, 6. Dano e PF seguem a tabela; gaste o Valor nos efeitos do §7.6. Postura: 2 pontos.</p>${c.f.map((f,i)=>`<div class="grid g2">${inp(`pCustom.f.${i}.n`,`${D.FORMAS[i][0]} (Valor ${i+1}) · nome`)}${inp(`pCustom.f.${i}.e`,"efeitos além do dano")}</div>`).join("")}`};
const customA=()=>{const c=X.S.aCustom;return`<h3>Minha Arte</h3>${inp("aCustom.n","Nome da Arte")}<p class="note">Valores por patamar: Menor 2, Maior 3, Supremo 4, Extremo 5, Absoluto 6 (§8.4).</p>${c.t.map((f,i)=>`<div class="grid g2">${inp(`aCustom.t.${i}.n`,`${D.KEK[i][0]} · nome`)}${inp(`aCustom.t.${i}.e`,"efeitos")}</div>`).join("")}`};
A.custP=()=>{X.S.pCustom=X.S.pCustom||defP();X.S.estilo="custom";R()};
A.custA=()=>{X.S.aCustom=X.S.aCustom||defA();X.S.arte="custom";R()};

// ================= PODERES =================
T.poderes=function(){const{S,Dd}=X,k=S.classe,np=Dd.np,sl=Dd.slots;
 const li=(arr)=>arr.map(p=>{const on=S.poderes.includes(p[0]),lock=p[2]>np;return`<label class="pw ${on?"on":""} ${lock?"lock":""}"><input type="checkbox" data-k="pw" data-n="${esc(p[0])}" ${on?"checked":""} ${lock&&!on?"disabled":""}><span><b>${esc(p[0])}</b>${p[2]>1?` <small>[NP ${p[2]}]</small>`:""}<br>${esc(p[1])}</span></label>`}).join("");
 const classe=D.CLS[k].n,pw=D.PW[k]||[];
 return`<div class="card"><h2>Poderes <small>classe ${sl.classe[0]}/${sl.classe[1]} · gerais ${sl.geral[0]}/${sl.geral[1]}</small></h2><p class="note">Poder de classe nos NPs ${D.PCLASSE(k).join(", ")}; Poder Geral nos NPs ${D.PGERAL.join(", ")}. Bônus numéricos marcados como "aplicado" já entram nos cálculos.</p>
 <div class="row"><button class="btn pri" data-act="forja">Criar poder (Forja de Poderes)</button></div></div>
 ${(S.pwCustom||[]).length?`<div class="card"><h2>Poderes criados</h2>${S.pwCustom.map((c,i)=>`<div class="pw on"><span><b>${esc(c.n)}</b> <small>[${c.tipo==="geral"?"Geral":"Classe"} · NP ${c.np} · ${c.custo} PP]</small><br>${esc(c.d)}</span><button class="btn sm warn" data-act="delPw" data-a="${i}">×</button></div>`).join("")}</div>`:""}
 <div class="card"><h2>Poderes de ${esc(classe)}</h2><div class="pwl">${li(pw)}</div></div><div class="card"><h2>Poderes Gerais</h2><div class="pwl">${li(D.PW.ger)}</div></div>`};
const prevChg=T.__chg;T.__chg=t=>{if(t.dataset.k==="pw"){const S=X.S,n=t.dataset.n,i=S.poderes.indexOf(n);if(t.checked&&i<0)S.poderes.push(n);else if(!t.checked&&i>=0)S.poderes.splice(i,1);R()}else prevChg(t)};
A.delPw=el=>{X.S.pwCustom.splice(+el.dataset.a,1);R()};
// --- Forja de Poderes (cap. 12): calculadora de custo e validação
X.fj=null;
A.forja=()=>{X.fj={n:"",d:"",tipo:"classe",np:Math.max(1,X.Dd.np),efeitos:[],freq:1,acao:0,alc:0,rec:0,defs:[]};forjaModal()};
const F=D.FORJA,ALL=[...F.passivos.map(x=>["Passivo",...x]),...F.ativos.map(x=>["Ativo",...x])];
function forjaModal(){const c=X.fj,r=E.forjaCalc(c);
 modal(`<h3>Forja de Poderes</h3><div class="grid g3"><label class="f">Nome<input id="fj-n" value="${esc(c.n)}"></label><label class="f">Tipo<select id="fj-tipo">${[["classe","Poder de classe/raça"],["geral","Poder Geral"],["origem","Origem"],["arma","Propriedade de arma (por Encaixe)"]].map(o=>`<option value="${o[0]}" ${c.tipo===o[0]?"selected":""}>${o[1]}</option>`).join("")}</select></label><label class="f">NP exigido<input type="number" id="fj-np" min="1" max="20" value="${c.np}"></label></div>
 <label class="f">Texto do poder (gatilho, efeito, frequência, o que acontece se o alvo resistir)<textarea id="fj-d" style="min-height:60px">${esc(c.d)}</textarea></label>
 <div class="fjl"><b>Efeitos</b>${ALL.map((e,i)=>`<label class="ck"><input type="checkbox" class="fj-e" value="${i}" ${c.efeitos.includes(i)?"checked":""}> ${e[0]==="Passivo"?"◇":"◆"} ${esc(e[1])} <small>(${e[2]} PP)</small></label>`).join("")}</div>
 <div class="grid g4"><label class="f">Frequência<select id="fj-freq">${F.freq.map((o,i)=>`<option value="${i}" ${c.freq===i?"selected":""}>${o[0]} (${o[1]>=0?"+":""}${o[1]})</option>`).join("")}</select></label><label class="f">Ação<select id="fj-acao">${F.acao.map((o,i)=>`<option value="${i}" ${c.acao===i?"selected":""}>${o[0]} (${o[1]>=0?"+":""}${o[1]})</option>`).join("")}</select></label><label class="f">Alcance<select id="fj-alc">${F.alc.map((o,i)=>`<option value="${i}" ${c.alc===i?"selected":""}>${o[0]} (+${o[1]})</option>`).join("")}</select></label><label class="f">Recurso<select id="fj-rec">${F.rec.map((o,i)=>`<option value="${i}" ${c.rec===i?"selected":""}>${o[0]} (${o[1]})</option>`).join("")}</select></label></div>
 <div class="fjl"><b>Defeitos (máx. 2, −1 cada)</b>${F.def.map((o,i)=>`<label class="ck"><input type="checkbox" class="fj-d" value="${i}" ${c.defs.includes(i)?"checked":""}> ${o[0]}</label>`).join("")}</div>
 <div class="fjr ${r.ok?"ok":"bad"}" id="fj-r">Efeitos ${r.soma} · ajustes ${r.aj>=0?"+":""}${r.aj} · recursos ${r.rec} · defeitos ${r.def} → custo <b>${r.final} PP</b> (mínimo ${r.min}) de <b>${r.orc} PP</b> de orçamento. ${r.erros.join(" ")||"Pode salvar."}</div>
 <p class="note">Tetos acumulados (ataque, Defesa, dano, RD, perícia) estão no cap. 12, passo 5: confira com o Mestre.</p><div class="row"><button class="btn pri" data-act="forjaOk">Salvar poder</button></div>`)}
function lerForja(){const c=X.fj;c.n=$("#fj-n").value;c.d=$("#fj-d").value;c.tipo=$("#fj-tipo").value;c.np=clamp(num($("#fj-np").value,1),1,20);c.freq=num($("#fj-freq").value);c.acao=num($("#fj-acao").value);c.alc=num($("#fj-alc").value);c.rec=num($("#fj-rec").value);
 c.efeitos=$$(".fj-e").filter(x=>x.checked).map(x=>+x.value);c.defs=$$(".fj-d").filter(x=>x.checked).map(x=>+x.value);return E.forjaCalc(c)}
document.addEventListener("change",e=>{if(e.target.closest("#mbox")&&X.fj&&e.target.id&&/^fj-/.test(e.target.id)||e.target.classList&&(e.target.classList.contains("fj-e")||e.target.classList.contains("fj-d"))){const y=$("#mbox").scrollTop;lerForja();forjaModal();$("#mbox").scrollTop=y}});
A.forjaOk=()=>{const r=lerForja(),c=X.fj;if(!c.n.trim())return say("Dê um nome ao poder.");if(!r.ok)return say(r.erros.join(" "));
 X.S.pwCustom.push({n:c.n,d:c.d||ALL.filter((_,i)=>c.efeitos.includes(i)).map(e=>e[1]).join("; "),tipo:c.tipo==="geral"?"geral":"classe",np:c.np,custo:r.final,forja:c,fx:{},on:1});closeModal();X.fj=null;say(`Poder criado: <b>${esc(c.n)}</b> (${r.final} PP).`);R()};

// ================= EQUIPAMENTO =================
const smith=()=>{const g=X.Dd.sk["Ofício"];return g.grau>0};
T.equip=function(){const{S,Dd}=X,k=S.classe,cl=D.CLS[k];let h=`<div class="card"><h2>Moedas <small>${S.moedas} m</small></h2><div class="row"><button class="btn pri" data-act="soldo">Soldo de missão (+${50*Dd.np} m)</button>${inp("moedas","Total","n","style='width:110px'")}</div></div>`;
 h+=`<div class="card"><h2>Armadura</h2><div class="row">${sel("armadura","Vestimenta",[["","—"],...D.ARMADURAS.map(a=>[a[0],`${a[0]} (RD ${a[1]}${a[2]?`, +${a[2]} Def`:""}${a[3]?`, +${a[3]} Fort`:""}${a[4]?` · ${a[4]} m`:""})`])],1)}</div></div>`;
 if(!isOni(k)||true){h+=`<div class="card"><h2>Armas</h2>${S.armas.map((w,i)=>{const enc=num(w.mel),used=(w.props||[]).reduce((s,p)=>s+(D.PROPS.find(x=>x[0]===p)||[0,1])[1],0),wi=E.wInfo(S,w);
 return`<div class="wp ${i===S.armaP?"on":""}"><div class="row"><b>${esc(w.n)}</b><small>${esc(w.dano)}${w.nich?" · Nichirin":" · comum"} · bônus +${wi.bonus} · crítico ${wi.crit}–20</small><span class="sp"></span><button class="btn sm" data-act="armaP" data-a="${i}">${i===S.armaP?"principal":"usar"}</button><button class="btn sm warn" data-act="delArma" data-a="${i}">×</button></div>
 <div class="row"><label class="ck">Melhoria <b>+${enc}</b></label><button class="btn sm" data-act="melhorar" data-a="${i}" ${enc>=(w.nich?3:2)?"disabled":""}>Melhorar → +${enc+1} (${D.UPG[enc+1]?(smith()?D.UPG[enc+1][0]/2:D.UPG[enc+1][0]):"—"} m)</button><label class="ck"><input type="checkbox" data-k="qual" data-i="${i}" ${w.qual?"checked":""}> Qualidade (+1)</label><label class="ck"><input type="checkbox" data-k="rach" data-i="${i}" ${w.rach?"checked":""}> Rachada</label></div>
 <div class="row wrap"><small>Encaixes ${used}/${enc}:</small>${(w.props||[]).map(p=>`<span class="chip on">${esc(p)} <a data-act="delProp" data-i="${i}" data-a="${esc(p)}">×</a></span>`).join("")}${enc>used?`<select data-k="addProp" data-i="${i}"><option value="">+ Propriedade…</option>${D.PROPS.filter(p=>p[1]<=enc-used&&(w.nich||!p[3])&&!(w.props||[]).includes(p[0])).map(p=>`<option value="${esc(p[0])}">${esc(p[0])} (${p[1]} enc · ${D.PPRECO[p[1]]} m)</option>`).join("")}</select>`:""}</div>
 <small class="note">${esc(w.notas||"")}</small></div>`}).join("")||"<p class='note'>Nenhuma arma.</p>"}
 <div class="row"><select id="newArma">${D.ARMAS.map((a,i)=>`<option value="${i}">${esc(a[0])} · ${a[1]}${a[4]?` · ${a[4]} m`:" · grátis (inicial)"}</option>`).join("")}</select><button class="btn" data-act="addArma">Adicionar (comprar)</button><button class="btn" data-act="addArmaG">Adicionar grátis</button></div></div>`}
 if(isOni(k)){const dm=S.armaDem,nv=num(dm.temp),max=E.has(S,"Tempera Dupla")?4:3,used=(dm.props||[]).reduce((s,p)=>s+(D.DPROPS.find(x=>x[0]===p)||[0,1])[1],0);
  h+=`<div class="card"><h2>Arma Demoníaca</h2><div class="grid g3">${sel("armaDem.tipo","Arma",D.ADEM.filter(a=>k==="pac"||!/Pacífico/.test(a[0])).map(a=>[a[0],`${a[0]} · ${a[1]}`]),1)}<label class="f">Tempera<input readonly value="+${nv}${nv>=max?" (máx.)":""}"></label><div class="row" style="align-self:end"><button class="btn" data-act="tempera" ${nv>=max?"disabled":""}>Temperar → +${nv+1} (${D.TEMP[nv+1]?D.TEMP[nv+1]-D.TEMP[nv]:"—"} m + ração)</button></div></div>
  <div class="row wrap"><small>Encaixes ${used}/${nv+(E.has(S,"Tempera Dupla")?1:0)}:</small>${(S.armaDem.props||[]).map(p=>`<span class="chip on">${esc(p)} <a data-act="delDProp" data-a="${esc(p)}">×</a></span>`).join("")}<select data-k="addDProp"><option value="">+ Propriedade…</option>${D.DPROPS.filter(p=>p[1]<=nv+(E.has(S,"Tempera Dupla")?1:0)-used&&!(dm.props||[]).includes(p[0])).map(p=>`<option value="${esc(p[0])}">${esc(p[0])} (${p[1]} enc)</option>`).join("")}</select></div><p class="note">Manifestar: ação de movimento, 1 PS. Dano comum (não agravado). ${D.ADEM.find(a=>a[0]===dm.tipo)?esc(D.ADEM.find(a=>a[0]===dm.tipo)[2]):""}</p></div>`}
 h+=`<div class="card"><h2>Itens</h2><div class="row"><select id="newItem">${D.ITENS.map((a,i)=>`<option value="${i}">${esc(a[0])} · ${a[1]} m${a[2]?" — "+esc(a[2]):""}</option>`).join("")}</select><button class="btn" data-act="addItem">Comprar</button></div>
 <table class="tb">${S.itens.map((it,i)=>`<tr><td><b>${esc(it.n)}</b><br><small>${esc(it.d||"")}</small></td><td><button class="btn sm" data-act="itemQ" data-a="${i}" data-b="-1">−</button> ${it.q} <button class="btn sm" data-act="itemQ" data-a="${i}" data-b="1">+</button></td><td><button class="btn sm" data-act="usaItem" data-a="${i}">Usar</button></td></tr>`).join("")||"<tr><td class='note'>Sem itens.</td></tr>"}</table></div>`;
 return h};
const prevC2=T.__chg;T.__chg=t=>{const S=X.S,k=t.dataset.k,i=+t.dataset.i;
 if(k==="qual"){S.armas[i].qual=t.checked;R()}else if(k==="rach"){S.armas[i].rach=t.checked;R()}
 else if(k==="addProp"&&t.value){const w=S.armas[i],p=D.PROPS.find(x=>x[0]===t.value),pr=D.PPRECO[p[1]];if(S.moedas<pr)return say(`Moedas insuficientes (${pr} m).`);S.moedas-=pr;(w.props=w.props||[]).push(p[0]);say(`${esc(p[0])} instalada em ${esc(w.n)} (−${pr} m, ${p[1]} dia(s) de trabalho).`);R()}
 else if(k==="addDProp"&&t.value){const p=D.DPROPS.find(x=>x[0]===t.value);S.armaDem.props.push(p[0]);R()}
 else prevC2(t)};
A.armaP=el=>{X.S.armaP=+el.dataset.a;R()};
A.delArma=el=>{X.S.armas.splice(+el.dataset.a,1);X.S.armaP=0;R()};
A.delProp=el=>{const w=X.S.armas[+el.dataset.i];w.props=w.props.filter(p=>p!==el.dataset.a);R()};
A.delDProp=el=>{X.S.armaDem.props=X.S.armaDem.props.filter(p=>p!==el.dataset.a);R()};
const mkArma=(a)=>({n:a[0],dano:a[1],notas:a[2],nich:a[3],mel:0,qual:0,props:[]});
A.addArma=()=>{const S=X.S,a=D.ARMAS[+$("#newArma").value],pr=a[4]||400;if(S.moedas<pr)return say(`Moedas insuficientes (${pr} m).`);S.moedas-=pr;S.armas.push(mkArma(a));R()};
A.addArmaG=()=>{X.S.armas.push(mkArma(D.ARMAS[+$("#newArma").value]));R()};
A.soldo=()=>{const S=X.S;S.moedas=num(S.moedas)+50*X.Dd.np;say(`Soldo de missão: +${50*X.Dd.np} m.`);R()};
A.addItem=()=>{const S=X.S,a=D.ITENS[+$("#newItem").value];if(S.moedas<a[1])return say(`Moedas insuficientes (${a[1]} m).`);S.moedas-=a[1];const e=S.itens.find(x=>x.n===a[0]);if(e)e.q++;else S.itens.push({n:a[0],q:1,d:a[2]});R()};
A.itemQ=el=>{const it=X.S.itens[+el.dataset.a];it.q+=+el.dataset.b;if(it.q<=0)X.S.itens.splice(+el.dataset.a,1);R()};
A.usaItem=el=>{const S=X.S,it=S.itens[+el.dataset.a];say(`Usou <b>${esc(it.n)}</b>: ${esc(it.d||"")}`);if(it.n==="Ração de sangue")S.fome=Math.max(0,num(S.fome)-2);if(it.n==="Soro de Glicínia")S.cont=Math.max(0,num(S.cont)-2);it.q--;if(it.q<=0)S.itens.splice(+el.dataset.a,1);R()};
A.melhorar=el=>{const S=X.S,Dd=recalc(),i=+el.dataset.a,w=S.armas[i],n=num(w.mel)+1,[passo,dt]=D.UPG[n],pr=smith()?passo/2:passo;
 if(n>(w.nich?3:2))return say("Armas comuns vão só até +2.");if(n===2&&Dd.np<4)say("Atenção: +2 é sugerido a partir do NP 4.");if(n===3&&Dd.np<8)say("Atenção: +3 é sugerido a partir do NP 8.");
 if(S.moedas<pr)return say(`Moedas insuficientes (${pr} m).`);S.moedas-=pr;const t=smith()?E.teste(S,Dd,"Ofício",{dt}):(()=>{const d=E.rnd(20);return{nome:"Ferreiro (NPC, +10)",r:[d],tot:d+10,dt,ok:d===20||d+10>=dt}})();
 if(t.ok){w.mel=n;say(`${fT(t)} · <b class="ok">${esc(w.n)} agora é +${n}</b> (${n} Encaixe(s)). Uma semana de trabalho.`)}else if(dt-t.tot>=5){S.moedas+=0;w.rach=1;say(`${fT(t)} · <b class="bad">falha grave: perde todas as moedas e a arma fica Rachada</b> (−1 ataque até conserto, 150 m).`)}else{S.moedas+=Math.floor(pr/2);say(`${fT(t)} · <b class="bad">falhou</b>: perde metade das moedas (${Math.floor(pr/2)} m devolvidas).`)}R()};
A.tempera=()=>{const S=X.S,Dd=recalc(),dm=S.armaDem,n=num(dm.temp)+1,pr=D.TEMP[n]-D.TEMP[n-1],dt=[0,20,25,30][n],ração=S.itens.find(x=>x.n==="Ração de sangue");
 if(S.moedas<pr+(ração?0:25))return say(`Moedas insuficientes (${pr} m + ração de sangue 25 m).`);if(ração){ração.q--;if(ração.q<=0)S.itens.splice(S.itens.indexOf(ração),1)}else S.moedas-=25;S.moedas-=pr;
 const t=E.teste(S,Dd,"Ocultismo",{dt});if(t.ok){dm.temp=n;say(`${fT(t)} · <b class="ok">Tempera +${n}</b>.${Dd.hum<=4?" Predador: a Fome sobe +1 ao manifestar a arma.":""}`)}else{S.moedas+=Math.floor(pr/2);say(`${fT(t)} · <b class="bad">falhou</b>: perde metade das moedas.`)}R()};
