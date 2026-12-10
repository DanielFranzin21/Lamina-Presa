import * as E from "./engine.js";
export {E};export const D=E.D,{num,clamp,isOni,humano}=E;
export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
export const X={DB:{cur:null,chars:{}},S:null,Dd:null,tab:"ficha",sync:null,acts:{},tabs:{},LOG:[],onChange:[]};
const KEY="lamina-presa-v3";
// ---------- armazenamento
export function load(){try{const r=localStorage.getItem(KEY);if(r)X.DB=JSON.parse(r)}catch(e){}
 if(!X.DB.chars||!Object.keys(X.DB.chars).length){try{migrar()}catch(e){}}
 if(!X.DB.chars||!Object.keys(X.DB.chars).length){const c=E.def();X.DB={cur:c.id,chars:{[c.id]:c}}}
 pick(X.DB.cur&&X.DB.chars[X.DB.cur]?X.DB.cur:Object.keys(X.DB.chars)[0])}
export function migrar(){const o=JSON.parse(localStorage.getItem("lamina-presa-v2")||"null");if(!o||!o.chars)return;X.DB={cur:o.cur,chars:{}};
 for(const[id,c]of Object.entries(o.chars)){const n=Object.assign(E.def(c.classe||"hun"),c);n.id=id;n.v=3;
  n.cur={pv:c.pv,pf:c.pf,ps:c.ps,san:c.san};n.X={pv:num(c.pvX),pf:num(c.pfX),ps:num(c.psX),san:num(c.sanX),def:num(c.equipDef),rd:num(c.rdX),sanPen:num(c.sanPen)};
  n.tg={marca:c.marca,conc:c.conc,sol:c.sol,disfarce:c.disfarce,reacao:c.reacao,padrao:c.padrao,mov:c.mov};
  const sk={};for(const[k,v]of Object.entries(c.sk||{}))sk[k]={g:Math.round(num(v.g)/5),o:num(v.o)};n.sk=sk;n.pwCustom=[];n.morr=E.def().morr;
  X.DB.chars[id]=n}}
let svT;export function save(){clearTimeout(svT);svT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(X.DB))}catch(e){}X.S.ts=Date.now();X.onChange.forEach(f=>f())},350)}
export function pick(id){X.DB.cur=id;const S=Object.assign(E.def(),X.DB.chars[id]);for(const k of["cur","X","morr","tg","sk","conds","vars","kvars","armaDem"])S[k]=Object.assign({},E.def()[k],S[k]);S.id=id;X.DB.chars[id]=S;X.S=S;recalc();if(!S._init)initChar();}
// inicializa um personagem novo (ou ao trocar de classe): recursos cheios e equipamento inicial
export function initChar(){const S=X.S,k=S.classe;S.armaDem.props=S.armaDem.props||[];recalc();const M=X.Dd.M;S.cur={pv:M.pv,pf:M.pf,ps:M.ps,san:M.san};
 const o=E.orgObj(S),b=(o&&o[5])||{};S.moedas=100+(b.moedas||0);S.cont=b.cont0||0;S.fome=0;S.hum=10;
 if(humano(k)){if(!S.armas.length)S.armas=[{n:"Katana Nichirin",dano:"1d8",notas:"Crítico 19–20/×2, dano agravado.",nich:1,mel:0,qual:o&&o[0]==="Filho de Ferreiro"?1:0,props:[]}];S.armadura=S.armadura||"Uniforme de caçador";
  if(!S.itens.some(i=>i.n==="Kit médico"))S.itens.push({n:"Kit médico",q:1,d:"+2 em Medicina"});S.armaDem.tipo=""}
 else{S.armas=[];S.armadura="";S.armaDem.tipo=k==="pac"?"Lâmina Gentil (Pacífico)":"Lâmina de Osso"}
 for(const[n,q]of b.itens||[]){const e=S.itens.find(i=>i.n===n);if(e)e.q+=q;else S.itens.push({n,q,d:""})}
 S._init=1;recalc()}
export const recalc=()=>{X.Dd=E.derive(X.S);return X.Dd};
// ---------- log
export const plain=h=>String(h).replace(/<br>/g," | ").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");
export function say(h){X.LOG.unshift(h);if(X.LOG.length>60)X.LOG.pop();const t=$("#toast");if(t){t.innerHTML=h;t.style.display="block";clearTimeout(say.t);say.t=setTimeout(()=>t.style.display="none",9000)}
 const l=$("#logbox");if(l)l.innerHTML=X.LOG.map(x=>`<div class="logl">${x}</div>`).join("");
 if(X.sync&&X.sync.role==="player")X.sync.pushLog({sid:X.S.id,n:X.S.nome||"?",txt:plain(h).slice(0,480)}).catch(()=>{})}
export const fT=t=>`<b>${esc(t.nome||"Teste")}</b>: [${t.r.join(", ")}] → <b>${t.tot}</b>${t.dt!=null?(t.ok?` <span class="ok">sucesso</span>`:` <span class="bad">falha</span>`)+` (DT ${t.dt})`:""}${t.nat20?" · 20 natural":t.desastre?" · falha desastrosa":""}`;
export const fA=a=>`<b>${esc(a.label)}</b><br>`+a.golpes.map(g=>`ataque [${g.r.join(",")}] → <b>${g.tot}</b>${g.crit?" · CRÍTICO":""}${g.nat1?" · 1 natural":""} · dano <b>${g.dano}</b> <span class="note">(${g.txt}${g.crit?" ×2":""})</span>`).join("<br>");
// ---------- helpers de formulário (ligados por caminho "a.b.c")
export const pget=p=>p.split(".").reduce((o,k)=>o==null?o:o[k],X.S);
export function pset(p,v){const a=p.split(".");let o=X.S;for(let i=0;i<a.length-1;i++){if(o[a[i]]==null)o[a[i]]={};o=o[a[i]]}o[a[a.length-1]]=v}
export const inp=(p,l,t,x="")=>`<label class="f">${l}<input ${t==="n"?'type="number"':""} data-p="${p}" ${x} value="${esc(pget(p))}"></label>`;
export const sel=(p,l,o,rr)=>`<label class="f">${l}<select data-p="${p}" ${rr?'data-rr="1"':""}>${o.map(x=>{const v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;return`<option value="${esc(v)}" ${String(pget(p))===String(v)?"selected":""}>${esc(t)}</option>`}).join("")}</select></label>`;
export const ta=(p,l,h=90)=>`<label class="f">${l}<textarea data-p="${p}" style="min-height:${h}px">${esc(pget(p))}</textarea></label>`;
export const chk=(p,l,rr=1)=>`<label class="ck"><input type="checkbox" data-p="${p}" data-rr="${rr}" ${pget(p)?"checked":""}> ${l}</label>`;
export const pips=(n,val,act,warn)=>{let h='<div class="pips">';for(let i=1;i<=n;i++)h+=`<button type="button" class="pip${i<=val?" on":""}${warn?" w":""}" data-act="${act}" data-a="${i}" aria-label="${i} de ${n}"></button>`;return h+"</div>"};
export const bar=(v,m,c)=>`<i class="bar ${c}"><b style="width:${m?clamp(100*v/m,0,100):0}%"></b></i>`;
export const modal=(h)=>{$("#mbox").innerHTML=h+`<div class="mrow"><button class="btn" data-act="close">Fechar</button></div>`;$("#modal").style.display="flex"};
export const closeModal=()=>{$("#modal").style.display="none"};
export const adj=(k,d)=>{const M=X.Dd.M;X.S.cur[k]=clamp(num(X.S.cur[k],M[k])+d,0,M[k])};
