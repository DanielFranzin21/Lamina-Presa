import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
const {def,derive,setRng}=E;
const mk=(k,np,vig=2)=>{const S=def(k);S.np=np;S.VIG=vig;return S};
// PV do livro (VIG 2)
const exp={hun:[17,41,71,101,131],dev:[14,34,59,84,109],pac:[20,44,74,104,134],oni:[24,52,87,122,157]};
for(const k in exp)[1,5,10,15,20].forEach((np,i)=>assert.equal(derive(mk(k,np)).M.pv,exp[k][i],k+np));
// atributos/perícias
{const S=mk('hun',5);S.AGI=3;const D=derive(S);assert.equal(D.def,14);assert.equal(D.sk.Luta.grau,1);assert.equal(D.sk.Luta.bonus,5);assert.equal(D.sk.Acrobacia.bonus,0)}
// Cirurgia, tabela de cura
assert.deepEqual([5,6,9,10,14,15,19,20,24,25,40].map(E.D.medStep),[0,1,1,2,2,3,3,4,4,5,5]);
// Morrendo: portão DT e fluxo
{const S=mk('hun',5);S.sk.Fortitude={g:2};let D=derive(S);
 assert.equal(E.cairA0(S,D),'morrendo');assert.ok(S.morr.on);assert.equal(E.portaoDT(S,D),22);
 setRng(()=>0.0);let r=E.testePortao(S,D);assert.equal(r.abriu,2);assert.equal(S.morr.portoes,2); // dado 1: falha desastrosa
 assert.equal(E.portaoDT(S,D),20+2+4+1);
 setRng(()=>0.5);r=E.testePortao(S,D);assert.ok(!r.nat20);
 // socorro
 const lv=E.receberSocorro(S,D,{tipo:'levantar',tot:22,cura:6});assert.ok(lv.ok);assert.ok(S.morr.estab);assert.equal(S.morr.levantado,1);assert.equal(S.cur.pv,6)||0;
 assert.equal(S.morr.marcas,2);
 // cai de novo na mesma cena
 S.cur.pv=0;E.cairA0(S,D);const l2=E.receberSocorro(S,D,{tipo:'levantar',tot:30,cura:5});assert.ok(!l2.ok);
 const sg=E.receberSocorro(S,D,{tipo:'segurar',tot:12});assert.ok(sg.ok);assert.equal(S.morr.segurar,1);
 const b=E.portaoBonus(S,D);assert.equal(b.aj,2);assert.equal(b.pen,2);
 S.poderes.push('Vontade de Viver');S.morr.chamar=1;S.morr.ancora=1;assert.equal(E.portaoBonus(S,D).aj,6); // teto +6
 // nat 20 desperta
 setRng(()=>0.999);S.morr.despertar=0;r=E.testePortao(S,D);assert.ok(r.despertou);assert.ok(!S.morr.on);assert.equal(S.cur.pv,5)}
// dano em Morrendo abre portão, 3 = morte
{const S=mk('dev',3);S.sk={};let D=derive(S);S.cur.pv=1;S.tg.equilUsado=1;E.aplicarDano(S,D,10);assert.ok(S.morr.on);E.aplicarDano(S,D,3);E.aplicarDano(S,D,3);const r=E.aplicarDano(S,D,3);assert.ok(r.morreu)}
// oni nao fica morrendo
{const S=mk('oni',3);const D=derive(S);S.cur.pv=2;E.aplicarDano(S,D,50);assert.ok(!S.morr.on)}
// Forja: exemplo do livro (A: 2 de 4; B: 3 de 4; C: 3 de 5)
const F=E.D.FORJA,ia=n=>[...F.passivos,...F.ativos].findIndex(x=>x[0].startsWith(n));
{let c=E.forjaCalc({tipo:'classe',np:5,efeitos:[ia('recuperar 2d4'),ia('remover uma condição leve')],freq:0,acao:0});assert.equal(c.final,2);assert.ok(c.ok)
 c=E.forjaCalc({tipo:'classe',np:8,efeitos:[ia('+2d6'),ia('condição leve'),ia('curar 2d8')],freq:1,rec:2});assert.equal(c.final,3);
 c=E.forjaCalc({tipo:'classe',np:11,efeitos:[ia('curar 4d8'),ia('remover uma condição leve')],freq:1,alc:1,rec:2,defs:[0]});assert.equal(c.final,3);assert.equal(c.orc,5)}
// origem aplica bônus
{const S=mk('hun',1);S.origem='Selecionado da Colina';const D=derive(S);assert.equal(D.M.pf,4+2+2);}
console.log('engine ok');
// fuzz: nenhuma combinação classe/NP/origem/estilo gera NaN ou lança erro
{let n=0;const R=()=>Math.random();for(const k of ['hun','dev','oni','pac'])for(let np=1;np<=20;np++)for(const o of E.orgsFor(k)){
  const S=E.def(k);S.np=np;S.origem=o[0];for(const a of E.D.ATTRS)S[a]=Math.floor(R()*5);S.poderes=E.D.PW[k].filter(()=>R()<.5).map(x=>x[0]).concat(E.D.PW.ger.filter(()=>R()<.5).map(x=>x[0]));
  const D=E.derive(S);const bad=[D.M.pv,D.M.pf,D.M.ps,D.M.san,D.def,D.esq,D.blq,D.rd,D.desl,D.dtK,D.dtF,D.dtC,D.regen,...Object.values(D.sk).map(s=>s.bonus)].some(v=>typeof v!=='number'||isNaN(v));
  assert.ok(!bad,k+np+o[0]);JSON.parse(JSON.stringify(S));n++}console.log('fuzz',n,'fichas ok')}
