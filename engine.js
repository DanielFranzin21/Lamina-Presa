// Motor de regras de Lâmina & Presa (Edição 4). Sem DOM: roda no navegador e no Node (testes).
import * as D from './data.js';
export {D};
const {SK,CLS,ATTRS,FX,GRAUS,FORMAS,KEK,ORG,PW,COND}=D;
let R=Math.random;export const setRng=f=>{R=f};
export const rnd=n=>1+Math.floor(R()*n);
export const num=(v,d=0)=>{const n=parseInt(v,10);return isNaN(n)?d:n};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const isOni=k=>k==="oni"||k==="pac";
export const humano=k=>k==="hun"||k==="dev";
export const uid=()=>"c"+Date.now().toString(36)+rnd(9999).toString(36);

export function def(k="hun"){return{v:3,id:uid(),nome:"",classe:k,np:1,origem:"",estilo:"agua",arte:"sangue",arte2:"gelo",
 AGI:1,FOR:1,INT:1,PRE:1,VIG:1,percAttr:"INT",lutaAttr:"FOR",cur:{},sk:{},conds:{},poderes:[],pwCustom:[],
 pCustom:null,aCustom:null,armas:[],armaP:0,armadura:"",armaDem:{tipo:"",temp:0,props:[]},itens:[],moedas:100,
 hum:10,fome:0,cont:0,transb:0,cicatrizes:[],ancora:"",ancoraViva:false,segredo:"",
 // Morrendo
 morr:{on:0,estab:0,portoes:0,rod:1,marcas:0,despertar:0,levantado:0,segurar:0,chamar:0,soro:0,ancora:0},
 rodada:1,tg:{},mod:0,bdano:0,vars:{},kvars:{},kAtk:"Luta",
 X:{pv:0,pf:0,ps:0,san:0,def:0,rd:0,sanPen:0},
 aparencia:"",historia:"",diario:"",aliados:"",missoes:"",corvo:"",_init:0,ts:0}}

// ---------- efeitos agregados (poderes, origem, custom)
export function fxAll(S){const A={pvNP:0,pfNP:0,psNP:0,sanNP:0,rd:0,def:0,desl:0,esq:0,blq:0,portao:0,sk:{},atr:{},dtK:0,ctrl:0,cond:[]};
 const mix=(f)=>{if(!f)return;for(const k of["pvNP","pfNP","psNP","sanNP","rd","def","desl","esq","blq","portao","dtK","ctrl"])A[k]+=f[k]||0;
  for(const[n,v]of Object.entries(f.sk||{}))A.sk[n]=(A.sk[n]||0)+v;for(const[n,v]of Object.entries(f.atr||{}))A.atr[n]=(A.atr[n]||0)+v;if(f.if)A.cond.push(f)};
 for(const p of S.poderes)mix(FX[p]);
 const o=orgObj(S);if(o&&o[5]){const b=o[5];mix({sk:b.sk,desl:b.desl,dtK:b.dtK,ctrl:b.ctrl})}
 for(const c of S.pwCustom||[])if(c.on!==0)mix(c.fx);
 return A}
export const orgObj=S=>ORG.find(o=>o[0]===S.origem);
export const has=(S,n)=>S.poderes.includes(n);
export const orgsFor=k=>ORG.filter(o=>!o[4]||o[4]===k||(o[4]===1&&isOni(k)));

// ---------- perícias
export const grauCap=np=>np>=14?4:np>=8?3:np>=4?2:1;
export function autoTrained(S){const s=new Set(),cl=CLS[S.classe];
 for(const n of cl.ini){if(n==="Luta"&&S.classe==="hun"&&S.lutaAttr==="AGI"&&0)continue;s.add(n)}
 const o=orgObj(S);if(o)o[1].forEach(n=>s.add(n));return s}
export function grauIdx(S,n){const m=Math.max(num((S.sk[n]||{}).g),autoTrained(S).has(n)?1:0);return Math.min(m,grauCap(S.np))}
export const skAttr=(S,n)=>{const a=SK.find(x=>x[0]===n)[1];return a==="P"||n==="Percepção"?(S.percAttr==="PRE"?"PRE":"INT"):n==="Luta"?(S.lutaAttr==="AGI"?"AGI":"FOR"):a};

// ---------- estado derivado (tudo que a ficha mostra e usa)
export function derive(S){const np=clamp(num(S.np,1),1,20),k=S.classe,cl=CLS[k],fx=fxAll(S),o=orgObj(S)||[],ob=o[5]||{};
 const atr={};for(const a of ATTRS)atr[a]=clamp(num(S[a]),0,6)+(S.tg.marca&&["AGI","FOR","VIG"].includes(a)?(np>=13?3:2):0)+(fx.atr[a]||0);
 const v=atr.VIG,p=atr.PRE;
 const M={pv:cl.pv[0]+v+(np-1)*(cl.pv[1]+v)+(cl.corpo?np:0)+(ob.pv||0)+fx.pvNP*np+num(S.X.pv),
  pf:cl.pf?cl.pf[0]+v+(np-1)*(cl.pf[1]+v)+(ob.pf||0)+(k==="hun"&&np>=11?10:0)+fx.pfNP*np+num(S.X.pf):0,
  ps:0,san:cl.san[0]+p+(np-1)*(cl.san[1]+p)+(ob.san||0)+fx.sanNP*np-num(S.X.sanPen)+num(S.X.san)};
 if(cl.ps)M.ps=(cl.ps[2]?cl.ps[0]+(np-1)*cl.ps[1]:cl.ps[0]+v+(np-1)*(cl.ps[1]+v))+(ob.ps||0)+(isOni(k)?fx.psNP*np:0)+(k==="oni"&&np>=17?10:0)+num(S.X.ps);
 M.pv=Math.max(1,M.pv);M.san=Math.max(0,M.san);
 const cur={pv:num(S.cur.pv,M.pv),pf:num(S.cur.pf,M.pf),ps:num(S.cur.ps,M.ps),san:num(S.cur.san,M.san)};
 // condicionais
 for(const f of fx.cond){if(f.if==="pfHalf"&&M.pf&&cur.pf>=M.pf/2){fx.def+=f.def||0;fx.rd+=f.rd||0}
  if(f.if==="cont5"&&num(S.cont)>=5)for(const[n,b]of Object.entries(f.sk||{}))fx.sk[n]=(fx.sk[n]||0)+b}
 const arm=D.ARMADURAS.find(a=>a[0]===S.armadura),h=num(S.hum,10);
 let rd=num(S.X.rd)+fx.rd+(arm?arm[1]:0);
 if(k==="oni")rd+=np>=19?8:np>=9?5:np>=2?2:0;
 if(k==="pac")rd+=np>=9?3:np>=6?2:1;
 if(k==="dev")rd+=1+(np>=17?2:0);
 if(S.estilo==="pedra"&&humano(k))rd+=np>=10?2:1;
 if(isOni(k)&&h<=2)rd+=2;
 const san=sanEstado(cur.san,M.san);
 const D0={np,k,fx,M,cur,atr,rd,san,hum:h,fome:num(S.fome),arm,
  def:10+atr.AGI+(arm?arm[2]:0)+num(S.X.def)+fx.def+(S.estilo==="agua"&&humano(k)&&!S.conds.Agarrado?1:0)+(S.tg.duelo?2:0)+(S.tg.firme?2:0)-(S.conds.Agarrado?2:0)-(S.conds.Caído?2:0)-(S.conds.Cego?5:0)+(S.tg.defTotal?5:0),
  desl:(isOni(k)?12:9)+fx.desl+(S.estilo==="trovao"&&humano(k)?3:0),carga:5+2*atr.FOR,
  dtK:10+num(S.PRE)+Math.floor(np/2)+fx.dtK,patente:patente(k,np)};
 const sk={};for(const[n]of SK)sk[n]=skCalc(S,D0,n);D0.sk=sk;
 D0.esq=D0.def+sk.Reflexos.bonus+fx.esq;D0.blq=sk.Fortitude.bonus+atr.VIG+fx.blq;
 const atrKey=S.chave||(D.ST[S.estilo]||{at:"AGI"}).at;D0.dtF=10+num(S[atrKey==="PRE"?"PRE":atrKey])+Math.floor(np/2);
 // Controle de oni
 let dt=10+3*D0.fome+(10-h);if(h<=7&&h>=5)dt+=2;if(h<=4&&h>=3)dt+=5;if(k==="pac")dt-=5;if(S.ancoraViva)dt-=5;D0.dtC=dt-fx.ctrl;
 D0.regen=k==="pac"?Math.max(1,Math.floor(np/2)):k==="oni"?(np>=15?3*np:np>=6?2*np:np):Math.max(1,Math.floor(np/2));
 D0.conc=!!(S.tg.conc&&k==="hun"&&np>=16);
 D0.dmgBonus=dmgBonus(S,D0);
 D0.slots=slots(S,D0);D0.checks=checks(S,D0);
 return D0}
export const patente=(k,np)=>isOni(k)?D.posto(np):(k==="dev"?"Devorador · ":"")+D.PAT_HUN[np-1];
export function sanEstado(c,m){return c<=0?3:c<=m/4?2:c<=m/2?1:0}
function skCalc(S,Dd,n){const gi=grauIdx(S,n),att=skAttr(S,n),k=S.classe,np=Dd.np;let b=GRAUS[gi][1]+num((S.sk[n]||{}).o)+(Dd.fx.sk[n]||0);
 if(isOni(k)){if(n==="Luta"||n==="Atletismo")b+=k==="pac"?1:(np>=11?3:2);if(n==="Intimidação"&&k==="oni")b+=5;
  if(["Diplomacia","Enganação","Intuição"].includes(n)){let q=k==="pac"?2:5;if(S.tg.disfarce)q=Math.max(0,q-2);b-=q}}
 if(k==="dev"&&np>=7&&["Luta","Fortitude","Tática"].includes(n))b+=1;
 if(n==="Fortitude"&&Dd.arm)b+=Dd.arm[3];
 if(n==="Reflexos"&&S.estilo==="flor"&&humano(k))b+=2;
 if(n==="Acrobacia"&&S.estilo==="flor"&&humano(k))b+=2;
 if(n==="Iniciativa"&&S.estilo==="trovao"&&humano(k))b+=2;
 if(S.conds.Fatigado&&n==="Atletismo")b-=2;
 const sn=Dd.san;if(sn===1&&(att==="PRE"||n==="Vontade"))b-=2;if(sn>=2)b-=2;
 if(Dd.fome>=3&&(n==="Diplomacia"||n==="Vontade"))b-=5;
 if(S.conds.Abalado&&(att==="PRE"||n==="Vontade"))b-=2;
 return{bonus:b,grau:gi,att,trained:gi>0}}
function dmgBonus(S,Dd){let f=Dd.atr[S.lutaAttr==="AGI"?"AGI":"FOR"];if(S.lutaAttr==="AGI")f=Math.ceil(Dd.atr.AGI/2);
 f+=num(S.bdano);let dice="";const k=S.classe,h=Dd.hum,fo=Dd.fome;
 if(isOni(k)){if(h<=7&&h>=5)f+=1;if(h<=4&&h>=3)f+=2;if(h<=2)dice+="+1d6";if(fo===2)f+=2;if(fo===3)dice+="+1d6";if(fo===4)dice+="+2d6"}
 if(k==="dev"){const c=num(S.cont);if(c>=3)f+=1}
 if(has(S,"Vítima de Oni")||S.origem==="Vítima de Oni")f+=0;
 return{flat:f,dice}}

// ---------- slots de escolha por NP e verificação de criação
export const slots=(S,Dd)=>{const np=Dd.np,pc=D.PCLASSE(S.classe).filter(n=>n<=np).length,pg=D.PGERAL.filter(n=>n<=np).length;
 const mine=new Set(PW[S.classe].map(x=>x[0])),ger=new Set(PW.ger.map(x=>x[0]));
 let uc=0,ug=0;for(const p of S.poderes){if(mine.has(p))uc++;else if(ger.has(p))ug++}
 for(const c of S.pwCustom||[]){if(c.tipo==="geral")ug++;else uc++}
 // "Treinamento Extra" e "Perito" dão perícias/bônus; Estilo Secundário não conta como slot
 return{classe:[uc,pc],geral:[ug,pg]}};
export function checks(S,Dd){const out=[],k=S.classe,cl=CLS[k],np=Dd.np;
 const spent=ATTRS.reduce((s,a)=>s+num(S[a])-1,0);
 const apr=D.APRIM.filter(n=>n<=np).length,zeros=ATTRS.filter(a=>num(S[a])===0).length;
 const allow=cl.pts+apr+zeros;
 out.push([spent<=allow,`Atributos: ${spent} de ${allow} pontos (${cl.pts} iniciais${apr?` + ${apr} aprimoramento(s)`:""}${zeros?` + ${zeros} por reduzir a 0`:""}).`]);
 const cap=np===20?6:5;for(const a of ATTRS){const c=np===1?((isOni(k)&&(a==="FOR"||a==="VIG"))?4:3):cap;if(num(S[a])>c)out.push([false,`${a} acima do limite (${c}).`])}
 const tr=Object.keys(S.sk).filter(n=>num(S.sk[n].g)>0||autoTrained(S).has(n)).length;
 const auto=autoTrained(S);const bonusSk=2+num(S.INT);
 const exp=auto.size+bonusSk+D.PERNEW.filter(n=>n<=np).length+(has(S,"Treinamento Extra")?2:0);
 out.push([tr<=exp,`Perícias treinadas: ${tr} de ${exp} (classe e origem automáticas + 2 + INT + uma nova a cada 3 NP).`]);
 const s=Dd.slots;out.push([s.classe[0]<=s.classe[1],`Poderes de classe: ${s.classe[0]} de ${s.classe[1]}.`]);out.push([s.geral[0]<=s.geral[1],`Poderes Gerais: ${s.geral[0]} de ${s.geral[1]}.`]);
 const ps=D.PW[k].filter(p=>S.poderes.includes(p[0])&&p[2]>np);if(ps.length)out.push([false,`Pré-requisito de NP não atingido: ${ps.map(p=>p[0]).join(", ")}.`]);
 return out}

// ---------- rolagens (retornam dados puros)
export function pool(n){const k=n<=0?2:n,r=[];for(let i=0;i<k;i++)r.push(rnd(20));return{r,die:n<=0?Math.min(...r):Math.max(...r)}}
export function rx(expr){let tot=0;const parts=[];for(let t of String(expr).match(/[+-]?\s*\d+(?:d\d+)?/g)||[]){t=t.replace(/\s/g,"");const sg=t[0]==="-"?-1:1;t=t.replace(/^[+-]/,"");const m=t.match(/^(\d+)d(\d+)$/);
  if(m){const a=[];for(let i=0;i<+m[1];i++)a.push(rnd(+m[2]));const s=a.reduce((x,y)=>x+y,0);tot+=sg*s;parts.push((sg<0?"−":"")+m[1]+"d"+m[2]+"["+a.join(",")+"]")}else{tot+=sg*+t;parts.push((sg<0?"−":"+")+t)}}
 return{total:tot,text:parts.join(" ").replace(/^\+/,"")}}
export function teste(S,Dd,nome,{attr,bonus=0,dt=null}={}){const sk=nome&&Dd.sk[nome];const a=attr||(sk?sk.att:"AGI");
 const P=pool(Dd.atr[a]),tot=P.die+(bonus||0)+(sk?sk.bonus:0)+num(S.mod);
 return{nome,attr:a,r:P.r,die:P.die,tot,dt,ok:dt==null?null:(P.die===20||tot>=dt),nat20:P.die===20,desastre:P.r.every(x=>x===1)}}
export function ataque(S,Dd,{label,attr,bonus,crit=20,dice,flat=0,n=1}){const out=[];
 for(let i=0;i<n;i++){const P=pool(Dd.atr[attr]),pen=(S.conds.Fatigado?-2:0)-i*2,tot=P.die+bonus+num(S.mod)+pen;
  const c=P.die>=crit,dm=rx(dice+(flat?(flat>=0?"+":"")+flat:"")),dano=Math.max(1,c?dm.total*2:dm.total);
  out.push({r:P.r,tot,crit:c,nat1:P.die===1,dano,txt:dm.text})}
 return{label,golpes:out}}
export const wInfo=(S,w)=>{if(!w)return{bonus:0,crit:20,dice:"1d4"};const q=w.qual?1:0,bonus=Math.min(4,num(w.mel)+q);
 let crit=w.nich?19:20;if(w.props&&w.props.includes("Afiada"))crit--;if(has(S,"Mestre de Armas")&&S.armas.indexOf(w)===S.armaP){crit--}crit=Math.max(17,crit);
 return{bonus,crit,dice:String(w.dano).replace(/^2×/,"")}};
export const formaCusto=(S,Dd,i)=>{let c=FORMAS[i][2];const k=S.classe,np=Dd.np;if(k==="hun"&&np>=5)c-=1;if(k==="dev"){c+=1;if(np>=9)c-=1}if(Dd.conc)c-=2;if(S.tg.sol)c-=1;return Math.max(1,c)};
export const varCusto=S=>D.VARS.reduce((s,v)=>s+(S.vars[v[0]]?v[2]:0),0);

// ---------- Morrendo / Portões da Morte (cap. 9, §9.12)
export const ficaMorrendo=(S)=>humano(S.classe);
export const portaoDT=(S,Dd)=>20+Math.floor(Dd.np/2)+2*S.morr.portoes+Math.max(0,S.morr.rod-1);
export function portaoBonus(S,Dd){const m=S.morr,aj=(m.segurar?2:0)+(m.chamar?3:0)+(m.ancora?5:0)+(m.soro?2:0)+(has(S,"Vontade de Viver")?3:0);
 const pen=m.marcas>=2?2:m.marcas===1?1:0;return{aj:Math.min(6,aj),bruto:aj,pen}}
export function cairA0(S,Dd,L){ // L: função de log
 const k=S.classe;S.cur.pv=0;
 if(!humano(k)){L&&L(Dd.k==="oni"||Dd.k==="pac"?"Oni a 0 PV: Inconsciente; volta com 1 PV se não for decapitado.":"");S.conds.Inconsciente=1;return"oni"}
 if(has(S,"Levanta-te!")&&!S.tg.levantaUsado){const t=teste(S,Dd,"Fortitude",{dt:20});if(t.ok){S.tg.levantaUsado=1;S.cur.pv=1;L&&L({t});return"levanta"}}
 if(has(S,"Duro de Matar")&&!S.tg.duroUsado){const t=teste(S,Dd,"Fortitude",{dt:20});if(t.ok){S.tg.duroUsado=1;S.cur.pv=Math.max(1,Dd.np);L&&L({t});return"duro"}}
 if(S.classe==="dev"&&Dd.np>=8&&!S.tg.equilUsado){S.tg.equilUsado=1;S.cur.pv=Dd.np*2;S.cont=Math.min(10,num(S.cont)+2);L&&L("Equilíbrio Precário: volta com NP×2 PV e +2 Contaminação.");return"equil"}
 Object.assign(S.morr,{on:1,estab:0,portoes:0,rod:1,segurar:0,chamar:0,soro:0,ancora:0});S.conds.Morrendo=1;S.conds.Inconsciente=1;delete S.conds.Estabilizado;return"morrendo"}
export function sairMorrendo(S,{pv=0,marcar=true}={}){const m=S.morr;if(marcar)m.marcas=Math.min(2,num(m.marcas)+m.portoes);
 Object.assign(m,{on:0,estab:0,portoes:0,rod:1,segurar:0,chamar:0,soro:0,ancora:0});delete S.conds.Morrendo;delete S.conds.Estabilizado;delete S.conds.Inconsciente;if(pv>0)S.cur.pv=pv}
export function abrirPortoes(S,n){const m=S.morr;m.portoes=Math.min(3,m.portoes+n);return m.portoes>=3}
export function testePortao(S,Dd){ // turno do Morrendo: retorna resultado e aplica
 const m=S.morr,dt=portaoDT(S,Dd),b=portaoBonus(S,Dd),t=teste(S,Dd,"Fortitude",{bonus:b.aj-b.pen,dt});
 const res={...t,dt,aj:b.aj,pen:b.pen,abriu:0,morreu:false,despertou:false};
 if(t.nat20&&!m.despertar){m.despertar=1;if(m.portoes>0)m.portoes--;res.despertou=true;
  sairMorrendo(S,{pv:Math.max(1,Dd.np)});S.conds.Fatigado=1;m.marcas=Math.min(2,num(m.marcas)+m.portoes);return res}
 if(!t.ok){res.abriu=(dt-t.tot>=5||t.desastre)?2:1;res.morreu=abrirPortoes(S,res.abriu)}
 m.segurar=0;m.chamar=0;m.soro=0;m.rod++;return res}
export function golpeMisericordia(S,n=2){return abrirPortoes(S,n)}
// socorro de aliado: tipo "levantar"|"segurar"; tot = resultado do teste de Medicina do aliado; cura = PV já rolados
export function receberSocorro(S,Dd,{tipo,tot,cura=0,semTeste=false}){const m=S.morr;
 if(!m.on&&!m.estab)return{ok:false,msg:"O personagem não está Morrendo."};
 if(tipo==="levantar"){
  if(m.levantado)return{ok:false,msg:"Já foi levantado por um aliado nesta cena (limite 1×/cena). Use Segurar a porta."};
  if(semTeste||tot>=15){sairMorrendo(S);S.morr.estab=1;S.conds.Estabilizado=1;S.conds.Inconsciente=1;S.cur.pv=Math.max(0,cura);m.levantado=1;S.conds.Fatigado=1;S.conds.Abalado=1;m.acorda=1;return{ok:true,msg:`Estabilizado e curado em ${cura} PV. Acorda no próximo turno, Fatigado e Abalado até o fim da cena. Levantar da cena gasto.`}}
  if(tot>=10){m.segurar=1;return{ok:true,msg:"Falhou o levantar (a cena não gastou), mas valeu como Segurar a porta: +2 no Teste de Portão."}}
  return{ok:false,msg:"Falhou. O levantar da cena não foi gasto."}}
 if(tipo==="segurar"){if(tot>=10){m.segurar=1;return{ok:true,msg:"Segurar a porta: +2 no próximo Teste de Portão (até o fim do próximo turno)."}}return{ok:false,msg:"Falhou o Segurar a porta (DT 10)."}}
 return{ok:false,msg:"Tipo desconhecido."}}
export function acordar(S){const m=S.morr;if(m.acorda&&m.estab){m.acorda=0;m.estab=0;delete S.conds.Estabilizado;delete S.conds.Inconsciente;S.cur.pv=Math.max(1,num(S.cur.pv));return true}return false}

// ---------- Medicina
export function medCura(S,Dd,tot,{kit=false}={}){let st=D.medStep(tot);const cs=S.poderes.includes("Cirurgia de Campo");let dice=D.MEDSTEP[st],extra=[];
 if(cs){if(st<5)dice=D.MEDSTEP[st+1];else extra.push("1d4")}
 const o=orgObj(S);if(o&&o[5]&&o[5].cura)extra.push(o[5].cura);if(S.poderes.includes("Mãos de Cura"))extra.push("1d6");
 const expr=[dice,...extra].join("+");const r=rx(expr);return{dado:dice,expr,total:r.total,txt:r.text}}

// ---------- ações de recurso
export function descanso(S,Dd){const M=Dd.M,k=S.classe,out=[];S.cur.pf=M.pf;
 if(isOni(k)){S.cur.pv=M.pv;S.cur.ps=k==="pac"?M.ps:Math.min(M.ps,num(S.cur.ps,0)+Math.floor(M.ps/2))}else S.cur.pv=Math.min(M.pv,num(S.cur.pv)+Math.floor(M.pv/2));
 if(k==="dev")S.cur.ps=Math.min(M.ps,num(S.cur.ps));
 const g=Dd.np+num(S.PRE);S.cur.san=Math.min(M.san,num(S.cur.san)+g);out.push(`+${g} SAN`);
 if(k==="pac"){S.fome=Math.max(0,num(S.fome)-2);const d=rnd(6);S.cur.san=Math.min(M.san,S.cur.san+d);out.push(`Descanso Restaurador: Fome −2, +${d} SAN`)}
 S.tg.marca=0;S.tg.conc=0;S.morr.marcas=0;S.morr.despertar=0;S.tg.levantaUsado=0;S.tg.duroUsado=0;S.tg.equilUsado=0;S.morr.levantado=0;
 delete S.conds.Fatigado;delete S.conds.Abalado;return out}
export function inicioTurno(S,Dd){const M=Dd.M,k=S.classe,out=[];S.tg.reacao=0;S.tg.padrao=0;S.tg.mov=0;S.rodada++;
 if(S.morr.on){return{morrendo:true,out}}
 if(acordar(S))out.push("Acorda: PV "+S.cur.pv);
 if(isOni(k)&&!S.tg.semRegen){const r=Dd.regen+(Dd.hum>=3&&Dd.hum<=4?2:0),b=num(S.cur.pv);S.cur.pv=Math.min(M.pv,b+r);out.push(`Regeneração +${S.cur.pv-b} PV`)}
 if(k==="dev"&&num(S.cur.ps)>=1){const r=Math.max(1,Math.floor(Dd.np/2)),b=num(S.cur.pv);S.cur.pv=Math.min(M.pv,b+r);out.push(`Regeneração +${S.cur.pv-b} PV`)}
 if(Dd.conc){S.cur.pf=Math.min(M.pf,num(S.cur.pf)+1);out.push("Concentração Total +1 PF")}
 if(k==="oni"&&Dd.np>=17){S.cur.ps=Math.min(M.ps,num(S.cur.ps)+1);out.push("Sangue Ancestral +1 PS")}
 if(S.conds.Queimando)out.push("Queimando: 1d6");if(S.conds.Sangrando)out.push("Sangrando: 1d4");
 return{morrendo:false,out}}
export function aplicarDano(S,Dd,v,{nichirin=false,ignoraRD=false}={}){const rd=ignoraRD||(!humano(S.classe)&&nichirin)?0:Dd.rd;let d=Math.max(v>0?1:0,v-rd);
 const pv0=num(S.cur.pv);S.cur.pv=Math.max(0,pv0-d);const r={dano:d,pv:S.cur.pv,caiu:false,estado:null};
 if(S.morr.on){r.morreu=abrirPortoes(S,1);r.estado="morrendo";return r}
 if(pv0>0&&S.cur.pv===0){r.caiu=true;r.estado=cairA0(S,Dd)}
 else if(d>=Dd.M.pv/2)r.grave=true;return r}
export function sanLoss(S,Dd,dice,{nervos=false}={}){const m=Dd.np>=16?3:Dd.np>=11?2:Dd.np>=6?1:0,mt=String(dice).match(/(\d+)d(\d+)/);
 const ex=(+mt[1]+m)+"d"+mt[2],dm=rx(ex),t=teste(S,Dd,"Vontade",{dt:15});let loss=t.ok?Math.ceil(dm.total/2):dm.total;if(has(S,"Nervos de Aço"))loss=Math.max(0,loss-2);
 S.cur.san=Math.max(0,num(S.cur.san,Dd.M.san)-loss);const col=S.cur.san===0?rnd(6):0;return{ex,dm,t,loss,col}}

// ---------- Forja de Poderes (custos)
export function forjaCalc(c){const F=D.FORJA,ef=(c.efeitos||[]).map(i=>[...F.passivos,...F.ativos][i]).filter(Boolean),soma=ef.reduce((s,e)=>s+e[1],0);
 const aj=(F.freq[c.freq??1]||[0,0])[1]+(F.acao[c.acao||0]||[0,0])[1]+(F.alc[c.alc||0]||[0,0])[1];
 const rec=(F.rec[c.rec||0]||[0,0])[1],def=Math.max(-2,(c.defs||[]).length*-1);
 const alcv=(F.alc[c.alc||0]||[0,0])[1],bruto=soma+aj+rec+def,min=Math.ceil((soma+alcv)/2),final=Math.max(bruto,min),f=F.faixa(num(c.np,1)),orc=F.orc[c.tipo==="geral"?"geral":c.tipo==="origem"?"origem":c.tipo==="arma"?"arma":"classe"][f];
 const nAtivos=(c.efeitos||[]).filter(i=>i>=F.passivos.length).length;
 const erros=[];if(final>orc)erros.push(`Custo ${final} passa do orçamento (${orc} PP).`);if(nAtivos>2)erros.push("No máximo 2 efeitos ativos.");if(!soma)erros.push("Escolha ao menos um efeito.");if((c.defs||[]).length>2)erros.push("No máximo 2 defeitos.");
 return{soma,aj,rec,def,final,orc,min,erros,ok:!erros.length}}
export function dadosSlot(S){const Dd=derive(S);return Dd}
