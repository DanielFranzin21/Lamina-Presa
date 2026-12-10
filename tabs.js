import {X,D,E,$,$$,esc,num,clamp,isOni,humano,save,recalc,say,plain,inp,sel,ta,chk,pips,bar,modal,closeModal,fT,fA,pget,pset} from "./ctx.js";
const A=X.acts,T=X.tabs,R=()=>X.render();
const rx=E.rx;
const curForms=()=>{const S=X.S;if(S.estilo==="custom"&&S.pCustom)return{n:S.pCustom.n,f:S.pCustom.f.map(x=>[x.n||"—",x.e||""]),at:S.pCustom.at||"AGI",custom:1};return D.ST[S.estilo]};
const artesCur=slot=>{const S=X.S,key=slot==="a2"?S.arte2:S.arte;return key==="custom"&&S.aCustom?{n:S.aCustom.n,t:S.aCustom.t.map(x=>[x.n||"—",x.e||""])}:D.ARTES[key]};
const nome=n=>n;
const W=()=>X.S.armas[X.S.armaP];

// ================= COMBATE =================
T.combate=function(){const{S,Dd}=X,k=S.classe,np=Dd.np,cl=D.CLS[k],mo=S.morr;let h="";
 const cbo=X.combate;if(cbo&&cbo.o&&cbo.o.length)h+=`<div class="card"><h2>Ordem de combate <small>rodada ${cbo.rod}</small></h2><div class="row wrap">${cbo.o.map((c,i)=>`<span class="chip ${i===cbo.t?"on":""}">${i===cbo.t?"▶ ":""}${esc(c.n)} · ${c.i}${c.s?" · "+c.s:""}</span>`).join("")}</div></div>`;
 // --- Morrendo
 if(humano(k)&&(mo.on||mo.estab)){const b=E.portaoBonus(S,Dd),dt=E.portaoDT(S,Dd);
  h+=`<div class="card morr"><h2>${mo.estab?"Estabilizado":"Morrendo"} <small>os Três Portões</small></h2>
  <div class="gates">${[0,1,2].map(i=>`<div class="gt${i<mo.portoes?" on":""}"><b>${["I · Marca","II · Cicatriz","III · Morte"][i]}</b></div>`).join("")}</div>
  <p>DT do Teste de Portão: <b>${dt}</b> <span class="note">(20 + NP/2 + 2 por Portão aberto + 1 por rodada além da 1ª · rodada ${mo.rod})</span><br>Bônus de ajuda: <b>+${b.aj}</b>${b.bruto>6?` <span class="note">(teto +6)</span>`:""}${b.pen?` · Marcas: <b>−${b.pen}</b>`:""} · Fortitude <b>${Dd.sk.Fortitude.bonus>=0?"+":""}${Dd.sk.Fortitude.bonus}</b></p>
  <div class="row">${mo.on?`<button class="btn pri" data-act="portao">Teste de Portão (início do turno)</button>`:`<span class="note">Sem testes. Acorda no próximo turno ao receber cura.</span>`}<button class="btn" data-act="mdano" data-a="1">Sofreu dano (+1 Portão)</button><button class="btn" data-act="mdano" data-a="2">Golpe de Misericórdia (+2)</button></div>
  <div class="grid g3" style="margin-top:8px">${chk("morr.segurar","Segurar a porta (+2)")}${chk("morr.chamar","Chamar de volta (+3)")}${chk("morr.ancora","Âncora à vista (+5)")}${chk("morr.soro","Soro de Glicínia (+2)")}${chk("morr.levantado","Levantado por aliado nesta cena")}${chk("morr.despertar","Despertar já usado hoje")}</div>
  <h3>Receber socorro de aliado</h3>
  <div class="grid g4"><label class="f">Ação<select id="so-t"><option value="levantar">Levantar (DT 15, 1×/cena)</option><option value="segurar">Segurar a porta (DT 10)</option></select></label><label class="f">Medicina do aliado<input type="number" id="so-m" placeholder="total do teste"></label><label class="f">Cura rolada<input type="number" id="so-c" placeholder="PV (se levantar)"></label><button class="btn pri" data-act="socorroManual" style="align-self:end">Aplicar</button></div>
  ${X.roster&&Object.keys(X.roster).length>1?`<p class="note">Online: seus aliados enviam o socorro direto da ficha deles.</p>`:""}</div>`}
 // --- turno
 h+=`<div class="card"><h2>Turno <small>rodada ${S.rodada}</small></h2><div class="row"><button class="btn pri" data-act="turno">Início do turno</button><button class="btn" data-act="cena">Nova cena</button><button class="btn" data-act="ini">Rolar Iniciativa${S.ini?` (${S.ini})`:""}</button><button class="btn" data-act="descanso">Descanso longo</button></div>
 <div class="row" style="margin-top:6px">${["padrao","mov","reacao"].map(a=>`<label class="ck"><input type="checkbox" data-p="tg.${a}" ${S.tg[a]?"checked":""}> ${{padrao:"Padrão",mov:"Movimento",reacao:"Reação"}[a]} usada</label>`).join("")}</div></div>`;
 // --- ataques
 h+=`<div class="card"><h2>Ataques</h2><div class="row">${S.armas.map((w,i)=>`<button class="btn" data-act="atkArma" data-a="${i}">${esc(w.n)}</button>`).join("")}${isOni(k)?`<button class="btn" data-act="garras">Garras e presas</button><button class="btn" data-act="atkDem">${esc(S.armaDem.tipo||"Arma Demoníaca")}</button>`:""}<button class="btn" data-act="atkDes">Desarmado</button></div>`;
 if(cl.pf||k==="dev"){const st=curForms();h+=`<h3>Formas · ${esc(st.n)} <small class="note">${S.classe==="dev"?"(Respiração Incompleta, até Intermediária; NP 12: Avançadas)":""}</small></h3>
  <div class="row">${D.VARS.map(v=>`<label class="ck"><input type="checkbox" data-p="vars.${v[0]}" data-rr="1" ${S.vars[v[0]]?"checked":""}> ${v[1]} (+${v[2]} PF)</label>`).join("")}</div>
  <table class="tb"><tr><th>Forma</th><th>PF</th><th>Efeito</th><th></th></tr>${D.FORMAS.map((f,i)=>{const lock=np<f[1]||(k==="dev"&&i>=2&&!(np>=12&&i===2)),c=E.formaCusto(S,Dd,i)+E.varCusto(S);return`<tr class="${lock?"lock":""}"><td><b>${esc(st.f[i][0])}</b><br><small>${f[0]} · ${f[3]}</small></td><td>${c}</td><td>${esc(st.f[i][1])}</td><td><button class="btn sm" data-act="forma" data-a="${i}" ${lock?"disabled":""}>Usar</button></td></tr>`}).join("")}</table>
  <div class="row"><label class="ck"><input type="checkbox" data-p="tg.conc" data-rr="1" ${S.tg.conc?"checked":""}> Concentração Total</label><label class="ck"><input type="checkbox" data-p="tg.marca" data-rr="1" ${S.tg.marca?"checked":""}> Marca do Caçador</label><label class="ck"><input type="checkbox" data-p="tg.sol" data-rr="1" ${S.tg.sol?"checked":""}> Respiração do Sol</label></div>`}
 if(cl.ps){const slots=[["a1","Arte"]];if(k==="oni"&&np>=13)slots.push(["a2","Arte secundária"]);
  for(const[sl,lab]of slots){const ar=artesCur(sl);if(!ar)continue;h+=`<h3>Kekkijutsu · ${esc(ar.n)} <small class="note">DT ${Dd.dtK} · ${lab}</small></h3><div class="row">${D.KVARS.map(v=>`<label class="ck"><input type="checkbox" data-p="kvars.${v[0]}" data-rr="1" ${S.kvars[v[0]]?"checked":""}> ${v[1]} (+${v[2]} PS)</label>`).join("")}</div>
  <table class="tb"><tr><th>Poder</th><th>PS</th><th>Efeito</th><th></th></tr>${D.KEK.map((q,i)=>{const mn=D.kekMinNP(k,i),lock=np<mn||(sl==="a2"&&i>0);return`<tr class="${lock?"lock":""}"><td><b>${esc(ar.t[i][0])}</b><br><small>${q[0]} · NP ${mn}+ · ${q[3]}</small></td><td>${q[2]+D.KVARS.reduce((s,v)=>s+(S.kvars[v[0]]?v[2]:0),0)}</td><td>${esc(ar.t[i][1])}</td><td><button class="btn sm" data-act="arte" data-s="${sl}" data-a="${i}" ${lock?"disabled":""}>Usar</button></td></tr>`}).join("")}</table>`}}
 h+=`</div>`;
 // --- dano e defesa
 h+=`<div class="card"><h2>Dano, defesa e cura</h2><div class="row"><button class="btn warn" data-act="dano">Receber dano</button><button class="btn" data-act="bloqueio">Bloqueio (−${Dd.blq})</button><button class="btn" data-act="cura">Curar PV</button><span class="note">Esquiva: Defesa <b>${Dd.esq}</b> contra um ataque · Defesa <b>${Dd.def}</b></span></div>
 <div class="row" style="margin-top:6px">${chk("tg.defTotal","Defesa Total (+5)")}${chk("tg.firme","Postura Firme (+2)")}${chk("tg.duelo","Duelo (+2)")}${chk("tg.disfarce","Disfarçado")}${isOni(k)?chk("tg.semRegen","Sem regeneração (Nichirin/Sol)"):""}</div></div>`;
 // --- Medicina
 h+=`<div class="card"><h2>Medicina</h2><p class="note">Resultado do teste → dado de cura: ≤5 1d3 · 6–9 1d5 · 10–14 1d7 · 15–19 1d9 · 20–24 1d11 · 25+ 1d14.</p>
 <div class="row"><label class="ck"><input type="checkbox" id="med-kit"> Kit médico (+2)</label><button class="btn pri" data-act="medicina">Primeiros socorros</button></div><div id="med-out" class="eff">${X.ultMed?`Último: ${X.ultMed.tot} → ${esc(X.ultMed.txt)} = <b>${X.ultMed.cura}</b> PV`:""}</div>
 ${X.ultMed&&X.roster?`<div class="row" id="med-send">${Object.entries(X.roster).filter(([id])=>id!==S.id).map(([id,r])=>`<div class="sendbox"><b>${esc(r.n)}</b>${r.mo||r.es?`<button class="btn sm" data-act="enviaSoc" data-id="${id}" data-a="levantar">Levantar</button><button class="btn sm" data-act="enviaSoc" data-id="${id}" data-a="segurar">Segurar a porta</button>`:`<button class="btn sm" data-act="enviaSoc" data-id="${id}" data-a="curar">Curar</button>`}</div>`).join("")}</div>`:""}</div>`;
 // --- condições, SAN e recursos
 h+=`<div class="card"><h2>Condições</h2><div class="row wrap">${D.COND.map(c=>`<label class="ck chip ${S.conds[c[0]]?"on":""}" title="${esc(c[1])}"><input type="checkbox" data-p="conds.${c[0]}" data-rr="1" ${S.conds[c[0]]?"checked":""}> ${c[0]}</label>`).join("")}</div></div>
 <div class="card"><h2>Sanidade ${["","· Abalado","· Perturbado","· COLAPSO"][Dd.san]}</h2><div class="row wrap">${D.SANEV.map((e,i)=>`<button class="btn sm" data-act="sanev" data-a="${i}">${esc(e[0])} (${e[1]})</button>`).join("")}</div></div>`;
 if(isOni(k))h+=`<div class="card"><h2>Fome e Controle</h2><div class="row"><button class="btn pri" data-act="controle">Teste de Controle (DT ${Dd.dtC})</button><button class="btn" data-act="saciar" data-a="animal">Sangue animal</button><button class="btn" data-act="saciar" data-a="racao">Ração (−2)</button><button class="btn warn" data-act="saciar" data-a="banquete">Banquete humano</button><button class="btn warn" data-act="pacto">Pacto de Sangue</button></div></div>`;
 if(k==="dev")h+=`<div class="card"><h2>Carne de oni</h2><div class="row"><button class="btn pri" data-act="comer">Comer carne de oni</button><button class="btn" data-act="regurgitar">Regurgitar (−1 Contaminação, −1d6 PV)</button><button class="btn" data-act="soro">Soro de Glicínia (−2 Contaminação)</button></div></div>`;
 return h};
T.__pedido=c=>{};
T.__cb=()=>R();

// ---- ações de combate
A.portao=()=>{const S=X.S,Dd=recalc(),r=E.testePortao(S,Dd);say(fT({...r,nome:"Teste de Portão"})+(r.despertou?` · <b class="ok">DESPERTAR DE ÚLTIMA HORA</b>: levanta com ${S.cur.pv} PV, Fatigado`:r.abriu?` · <span class="bad">abre ${r.abriu} Portão(ões): ${S.morr.portoes}/3</span>`:" · os Portões resistem")+(r.morreu?` · <b class="bad">O personagem morre.</b> Uma fala ou gesto final.`:""));R()};
A.mdano=el=>{const m=E.abrirPortoes(X.S,+el.dataset.a);say(`Portões: ${X.S.morr.portoes}/3${m?` · <b class="bad">morre</b>`:""}`);R()};
A.socorroManual=()=>{const S=X.S,Dd=recalc(),tipo=$("#so-t").value,tot=num($("#so-m").value),cc=$("#so-c").value;let cura=cc===""?0:num(cc);
 if(tipo==="levantar"&&cc===""&&tot>=15){const r=rx(D.MEDSTEP[D.medStep(tot)]);cura=r.total}
 const r=E.receberSocorro(S,Dd,{tipo,tot,cura});say(`Socorro: ${esc(r.msg)}`);R()};
A.turno=()=>{const S=X.S,Dd=recalc();if(S.morr.on){say("Você está Morrendo: faça o Teste de Portão.");return}const r=E.inicioTurno(S,Dd);say(`<b>Início do turno</b> · reação renovada${r.out.length?" · "+r.out.join(" · "):""}`);R()};
A.cena=()=>{const S=X.S;S.rodada=1;S.morr.levantado=0;S.morr.segurar=0;S.tg.levantaUsado=0;S.tg.padrao=S.tg.mov=S.tg.reacao=0;S.ini=0;say("Nova cena: limites por cena renovados (levantar por aliado, Levanta-te!).");R()};
A.ini=()=>{const S=X.S,Dd=recalc(),t=E.teste(S,Dd,"Iniciativa");S.ini=t.tot;say(fT(t));R()};
A.descanso=()=>{const S=X.S,Dd=recalc();const o=E.descanso(S,Dd);say(`<b>Descanso longo</b>: ${o.join(" · ")}`);R()};
A.cura=()=>{const n=num(prompt("PV curados:","5"));if(!n)return;const S=X.S,Dd=recalc();S.cur.pv=Math.min(Dd.M.pv,num(S.cur.pv)+n);if(S.morr.on&&S.cur.pv>0)E.sairMorrendo(S,{pv:S.cur.pv});say(`Curou ${n} PV.`);R()};
A.bloqueio=()=>{const n=num(prompt("Dano do golpe corpo a corpo:","10"));if(!n)return;const Dd=recalc(),d=Math.max(1,n-Dd.blq);say(`Bloqueio (−${Dd.blq}): ${n} → <b>${d}</b>`);A.dano(null,d)};
function wBonus(w){const S=X.S,Dd=X.Dd,ranged=/arco|kunai|shuriken/i.test(w.n),wi=E.wInfo(S,w);return{ranged,wi,attr:ranged?"AGI":(S.lutaAttr==="AGI"?"AGI":"FOR"),bonus:(ranged?Dd.sk.Pontaria.bonus:Dd.sk.Luta.bonus)+wi.bonus}}
A.atkArma=el=>{const S=X.S,Dd=recalc(),w=S.armas[+el.dataset.a];if(!w)return;const b=wBonus(w);
 const d=Dd.dmgBonus;say(fA(E.ataque(S,Dd,{label:w.n,attr:b.attr,bonus:b.bonus,crit:b.wi.crit,dice:b.wi.dice+d.dice,flat:(b.ranged?0:d.flat)+b.wi.bonus,n:/^2×/.test(w.dano)?2:1})));S.tg.padrao=1;R()};
A.garras=()=>{const S=X.S,Dd=recalc(),k=S.classe,np=Dd.np,dd=k==="pac"?"1d6":np>=11?"1d12":np>=5?"1d10":"1d8",d=Dd.dmgBonus;
 say(fA(E.ataque(S,Dd,{label:`Garras e presas (${dd})`,attr:S.lutaAttr==="AGI"?"AGI":"FOR",bonus:Dd.sk.Luta.bonus,crit:19,dice:dd+d.dice,flat:d.flat})));R()};
A.atkDem=()=>{const S=X.S,Dd=recalc(),dm=S.armaDem;if(!dm.tipo)return say("Escolha uma Arma Demoníaca no Equipamento.");const a=D.ADEM.find(x=>x[0]===dm.tipo),t=num(dm.temp),d=Dd.dmgBonus;
 say(fA(E.ataque(S,Dd,{label:a[0],attr:S.lutaAttr==="AGI"?"AGI":"FOR",bonus:Dd.sk.Luta.bonus+t,crit:/19/.test(a[2])?19:20,dice:String(a[1]).replace(/^2×/,"")+d.dice,flat:d.flat+t,n:/^2×/.test(a[1])?2:1})));R()};
A.atkDes=()=>{const S=X.S,Dd=recalc(),dd=S.origem==="Lutador de Arena"?"1d6":"1d3",d=Dd.dmgBonus;say(fA(E.ataque(S,Dd,{label:"Desarmado",attr:S.lutaAttr==="AGI"?"AGI":"FOR",bonus:Dd.sk.Luta.bonus,crit:20,dice:dd+d.dice,flat:d.flat})));R()};
A.forma=el=>{const S=X.S,Dd=recalc(),i=+el.dataset.a,st=curForms(),np=Dd.np;if(np<D.FORMAS[i][1])return say("Patamar ainda bloqueado neste NP.");
 const cost=E.formaCusto(S,Dd,i)+E.varCusto(S);if(num(S.cur.pf)<cost)return say(`PF insuficiente (${S.cur.pf} de ${cost}). Ataque com a arma comum; ao zerar o PF você fica Fatigado.`);
 S.cur.pf-=cost;const w=W(),wi=E.wInfo(S,w);let dice=D.FORMAS[i][3];if(S.vars.potente)dice+="+2d8";if(S.vars.furiosa)dice+="+1d8";if(S.tg.sol)dice+="+1d8";
 const d=Dd.dmgBonus,flat=d.flat+wi.bonus+(st.dano1?1:0),bonus=Dd.sk.Luta.bonus+wi.bonus+(S.vars.precisa?3:0)-(S.vars.defensiva?2:0);
 const a=E.ataque(S,Dd,{label:`${st.f[i][0]} (${D.FORMAS[i][0]}) · ${cost} PF`,attr:S.lutaAttr==="AGI"?"AGI":"FOR",bonus,crit:wi.crit,dice:dice+d.dice,flat});
 const act=D.VARS.filter(v=>S.vars[v[0]]).map(v=>v[1]);say(fA(a)+`<br><span class="note">${esc(st.f[i][1])}${act.length?" · Variações: "+act.join(", "):""}</span>`);
 S.tg.padrao=1;const nat=Math.min(...a.golpes.map(g=>g.r[0]));
 if(S.classe==="dev"&&a.golpes[0].r.some(x=>x<=2)){const dd=rx("1d6").total;S.cur.pv=Math.max(0,S.cur.pv-dd);S.cont=Math.min(10,num(S.cont)+1);say(`<span class="bad">Instabilidade: ${dd} de dano em você e +1 Contaminação.</span>`)}
 if(S.tg.sol&&i>=3){const dd=rx("1d6").total;S.cur.pv=Math.max(0,S.cur.pv-dd);say(`<span class="bad">Respiração do Sol: −${dd} PV.</span>`)}R()};
A.arte=el=>{const S=X.S,Dd=recalc(),i=+el.dataset.a,np=Dd.np;if(np<D.kekMinNP(S.classe,i))return say("Poder ainda bloqueado neste NP.");
 const cost=D.KEK[i][2]+D.KVARS.reduce((s,v)=>s+(S.kvars[v[0]]?v[2]:0),0);if(num(S.cur.ps)<cost)return say(`PS insuficientes (${S.cur.ps} de ${cost}).`);S.cur.ps-=cost;const ar=artesCur(el.dataset.s);
 if(S.classe==="dev"){const r=E.rnd(6),lim=i>=2?2:1;if(r<=lim){S.cont=Math.min(10,num(S.cont)+1);S.cur.san=Math.max(0,S.cur.san-1);say(`<b>${esc(ar.t[i][0])}</b>: d6 ${r} → <span class="bad">falha</span> (PS gastos, +1 Contaminação, −1 SAN)`);return R()}}
 const dm=rx(D.KEK[i][3]+(S.kvars.potente?"+2d8":"")),P=E.pool(Dd.atr[S.kAtk==="Pontaria"?"AGI":(S.lutaAttr==="AGI"?"AGI":"FOR")]),tot=P.die+Dd.sk[S.kAtk||"Luta"].bonus+num(S.mod);
 say(`<b>${esc(ar.t[i][0])}</b> (${D.KEK[i][0]}, ${cost} PS)<br>alvo único: ataque [${P.r.join(",")}] → <b>${tot}</b> · dano/efeito <b>${dm.total}</b> <span class="note">(${dm.text})</span><br><span class="note">${esc(ar.t[i][1])} · área/condição: DT ${Dd.dtK}</span>`);R()};
A.controle=()=>{const S=X.S,Dd=recalc(),t=E.teste(S,Dd,"Vontade",{attr:"PRE",dt:Dd.dtC});say(fT({...t,nome:"Teste de Controle"}));if(!t.ok){S.fome=Math.min(5,num(S.fome)+1);say(`<span class="bad">O oni age por impulso e a Fome sobe para ${S.fome}.</span>`)}R()};
A.saciar=el=>{const S=X.S,Dd=recalc(),M=Dd.M,t=el.dataset.a;if(t==="animal")S.fome=Math.max(0,num(S.fome)-1);if(t==="racao")S.fome=Math.max(0,num(S.fome)-2);
 if(t==="banquete"){S.fome=0;S.hum=Math.max(0,num(S.hum)-1);S.cur.ps=M.ps;const h=rx((4+Math.floor(Dd.np/5))+"d8").total;S.cur.pv=Math.min(M.pv,S.cur.pv+h);say(`<b>Banquete humano</b>: Fome 0, −1 Humanidade, PS cheios, +${h} PV, +2 de dano pelo dia.${S.classe==="pac"?" Voto de Paz quebrado: −1d6 SAN, +2 Fome.":""}`)}
 else say(`Fome agora em ${S.fome}.`);R()};
A.pacto=()=>{const S=X.S;if(num(S.hum)<=0)return;S.hum=num(S.hum)-1;say("<b>Pacto de Sangue</b>: −1 Humanidade. Ação padrão extra ou um 20 automático (1×/cena).");R()};
A.comer=()=>{const S=X.S,Dd=recalc(),M=Dd.M,pv=rx(Dd.np>=13?"2d8+1d8":"2d8").total,ps=rx("1d4").total,sn=rx("1d4").total;S.cur.pv=Math.min(M.pv,S.cur.pv+pv);S.cur.ps=Math.min(M.ps,S.cur.ps+ps);S.cur.san=Math.max(0,S.cur.san-sn);
 const t=E.teste(S,Dd,"Fortitude",{bonus:E.has(S,"Estômago de Ferro")?5:0,dt:15});S.cont=Math.min(10,num(S.cont)+1);say(`Carne de oni: +${pv} PV, +${ps} PS, −${sn} SAN, +1 Contaminação · ${fT({...t,nome:"Fortitude (enjoo)"})}${t.ok||Dd.np>=13?"":" · Enjoado"}`);if(S.cont>=10)A.transbordo();R()};
A.regurgitar=()=>{const S=X.S;S.cont=Math.max(0,num(S.cont)-1);const d=rx("1d6").total;S.cur.pv=Math.max(0,S.cur.pv-d);say(`Regurgitou: −1 Contaminação, −${d} PV.`);R()};
A.soro=()=>{const S=X.S;S.cont=Math.max(0,num(S.cont)-2);say("Soro de Glicínia: −2 Contaminação.");R()};
A.sanev=el=>{const S=X.S,Dd=recalc(),ev=D.SANEV[+el.dataset.a],r=E.sanLoss(S,Dd,ev[1]);
 say(`<b>${esc(ev[0])}</b>: ${r.ex} → ${r.dm.total} · ${fT({...r.t,nome:"Vontade"})} → <b>−${r.loss} SAN</b>${r.col?` · <b class="bad">COLAPSO</b> (1d6=${r.col}): ${esc(D.COLAPSO[r.col-1])}`:""}`);R()};
A.medicina=()=>{const S=X.S,Dd=recalc(),kit=$("#med-kit")&&$("#med-kit").checked,t=E.teste(S,Dd,"Medicina",{bonus:kit?2:0}),c=E.medCura(S,Dd,t.tot);
 X.ultMed={tot:t.tot,cura:c.total,txt:`${c.expr} (${c.txt})`};say(`${fT(t)} → cura <b>${c.total}</b> PV <span class="note">(${c.expr}: ${c.txt})</span>`);R()};
A.enviaSoc=async el=>{const S=X.S,u=X.ultMed,sy=X.sync;if(!u||!sy)return;const tipo=el.dataset.a,id=el.dataset.id;
 if(tipo==="curar")await sy.sendCmd(id,{t:"socorro",tipo:"cura",cura:u.cura,tot:u.tot,de:S.nome||"Aliado"});else await sy.sendCmd(id,{t:"socorro",tipo,tot:u.tot,cura:u.cura,de:S.nome||"Aliado"});say(`Enviado: ${tipo} (${u.tot}, cura ${u.cura}).`)};

// ================= PERÍCIAS =================
T.pericias=function(){const{S,Dd}=X,cap=E.grauCap(Dd.np),auto=E.autoTrained(S);
 const rows=D.SK.map(([n])=>{const sk=Dd.sk[n],o=S.sk[n]||{},a=auto.has(n);return`<tr class="${sk.trained?"tr":""}"><td><b>${n}</b>${a?' <small title="classe/origem">★</small>':""}</td><td>${sk.att}</td>
 <td><select data-k="g" data-n="${esc(n)}">${D.GRAUS.map((g,i)=>i>cap?"":`<option value="${i}" ${sk.grau===i?"selected":""} ${a&&i<1?"disabled":""}>${g[0]} (+${g[1]})</option>`).join("")}</select></td>
 <td><input type="number" data-k="o" data-n="${esc(n)}" value="${num(o.o)}" style="width:56px"></td><td><b>${sk.bonus>=0?"+":""}${sk.bonus}</b></td><td><button class="btn sm" data-act="rolaSk" data-a="${esc(n)}">Rolar</button></td></tr>`}).join("");
 return`<div class="card"><h2>Perícias <small>grau máx. ${D.GRAUS[cap][0]} neste NP · ★ treino automático</small></h2><ul class="chk">${Dd.checks.filter(c=>/Perícias/.test(c[1])).map(c=>`<li class="${c[0]?"ok":"bad"}">${c[0]?"✓":"✗"} ${esc(c[1])}</li>`).join("")}</ul>
 <table class="tb"><tr><th>Perícia</th><th>Atr.</th><th>Grau</th><th>Outros</th><th>Total</th><th></th></tr>${rows}</table><div class="row"><label class="f" style="max-width:220px">DT do teste<input type="number" id="sk-dt" placeholder="opcional"></label></div></div>`};
T.__chg=t=>{const S=X.S,n=t.dataset.n;S.sk[n]=S.sk[n]||{};S.sk[n][t.dataset.k]=num(t.value);R()};
A.rolaSk=el=>{const S=X.S,Dd=recalc(),dt=$("#sk-dt")&&$("#sk-dt").value!==""?num($("#sk-dt").value):(X.pedido&&X.pedido.sk===el.dataset.a?X.pedido.dt:null);const t=E.teste(S,Dd,el.dataset.a,{dt});say(fT(t));if(X.pedido&&X.pedido.sk===el.dataset.a)X.pedido=null;R()};
