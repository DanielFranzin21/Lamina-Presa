# Lâmina & Presa · Ficha automática e Painel do Mestre (Edição 4)

Ficha de personagem 100% automática, com criação dinâmica e sincronização em tempo real com o Painel do Mestre.
Sem build, sem framework, sem dependências: HTML + JavaScript puro (~150 KB no total, funciona offline).

## O que ela faz

**Ficha (`index.html`)**
- Tudo calculado sozinho: PV, PF, PS, SAN, Defesa, Esquiva, Bloqueio, RD, deslocamento, DTs, Regeneração, bônus de perícias (treino por NP, classe, origem, poderes, condições, Fome, Humanidade, SAN).
- Conferência de criação e de nível: pontos de atributo, perícias treinadas, poderes de classe e gerais disponíveis em cada NP, pré-requisitos de NP.
- As 4 classes, 44 origens (filtradas por raça), 12 Estilos de Respiração e 9 Artes de Kekkijutsu, todos os poderes do livro.
- **Morrendo completo (cap. 9):** Teste de Portão de Fortitude com DT automática, Portões, Marcas, Despertar de Última Hora, Levantar (1× por cena), Segurar a porta, teto +6 nos auxílios, tabela de cura de Medicina.
- **Forja de Poderes (cap. 12):** criador de poderes com cálculo de PP, orçamento por NP, piso de custo e validação. Também há criação de Respiração (§7.6) e de Arte (§8.4).
- Combate: ataques, Formas com Variações e custo de PF automático, Kekkijutsu, Controle, Fome, Humanidade, Contaminação, Transbordo, eventos de Sanidade, descanso, início de turno com Regeneração.
- Equipamento: moedas, loja, armas, upgrades (+1/+2/+3 com teste do ferreiro), Encaixes e Propriedades, Arma Demoníaca e Tempera.
- Vários personagens, exportar/importar JSON, impressão, tema claro/escuro, funciona offline (PWA).

**Painel do Mestre (`mestre.html`)**
- Vê todas as fichas em tempo real (PV, PF, PS, SAN, condições, Portões, Fome, moedas, quem está online).
- Aplica dano (com RD, Nichirin), cura, condições, Portões, NP, moedas, itens; pede testes; envia mensagens; descanso, soldo e início de turno em massa.
- Rastreador de combate com iniciativa, bestiário do cap. 11 e ordem de turno publicada para os jogadores.
- Log de rolagens de toda a mesa.

## Como funciona a sincronização

Os jogadores entram numa **mesa** por um código. A ficha envia um resumo leve e a ficha completa; o Mestre não edita a ficha direto: manda **comandos** (dano, cura, condição, teste…) que a ficha do jogador aplica com as regras dela. Assim ninguém sobrescreve ninguém, e as regras (RD, Morrendo, limites) são sempre respeitadas.

Há dois modos:
- **Online (Firebase)**: para jogar à distância. Grátis no plano Spark.
- **Local**: mesmo navegador ou aparelho (útil para testar e para mesa presencial com um tablet). Não precisa de nada.

## Publicar (10 minutos)

### 1. GitHub Pages
1. Crie um repositório e envie todos os arquivos desta pasta para a raiz.
2. Em *Settings → Pages*, escolha a branch `main` e a pasta `/ (root)`.
3. Seu site ficará em `https://SEU-USUARIO.github.io/NOME-DO-REPO/` (ficha em `/`, Mestre em `/mestre.html`).

> Abrir `index.html` com duplo clique (`file://`) não funciona, porque navegadores bloqueiam módulos JS nesse modo. Use o GitHub Pages ou, no seu computador, `python3 -m http.server` na pasta.

### 2. Firebase (só para o modo online)
1. Em <https://console.firebase.google.com> crie um projeto.
2. **Authentication → Sign-in method**: ative **E-mail/senha** (para o Mestre) e **Anônimo** (para os jogadores).
3. **Realtime Database → Criar banco** (qualquer região). Na aba **Regras**, cole o conteúdo de `database.rules.json` e publique.
4. **Configurações do projeto → Seus apps → Web (`</>`)**: copie o objeto `firebaseConfig` e cole em `firebase-config.js`, no lugar de `null`. Confira que ele contém `databaseURL`.
5. **Authentication → Configurações → Domínios autorizados**: adicione `SEU-USUARIO.github.io`.
6. Faça commit. Pronto.

A `apiKey` do Firebase pode ficar pública: quem protege os dados são as regras do banco.

### 3. Jogar
- **Mestre:** abra `mestre.html`, escolha *Online*, informe e-mail e senha, clique em *Criar conta de Mestre* (só na primeira vez), defina o código e o nome da mesa e entre. Compartilhe o código.
- **Jogadores:** na ficha, botão **Mesa** → código (e senha, se houver) → Entrar. A ficha ativa passa a sincronizar sozinha. Trocar de personagem reconecta a ficha certa.
- Ajuda entre jogadores: quem tem Medicina rola *Primeiros socorros* e envia *Levantar*, *Segurar a porta* ou *Curar* ao aliado; a ficha do aliado aplica as regras (limite de 1 levantar por cena, DT 15 / 10).

## Segurança e limites
- Cada mesa tem um Mestre (o primeiro a criá-la); só ele lê as fichas completas e escreve comandos. Jogadores só escrevem a própria ficha, o log e socorros a aliados.
- A senha da mesa é uma barreira de entrada simples, não criptografia. Mesas públicas: troque o código.
- Plano gratuito do Firebase: 1 GB de armazenamento e 10 GB/mês de download; uma mesa com 6 jogadores usa uma fração mínima disso.
- Seus dados locais ficam em `localStorage` (`lamina-presa-v3`). Fichas da versão antiga (v2) são importadas automaticamente na primeira abertura, se existirem no mesmo navegador.

## Estrutura

| Arquivo | Função |
|---|---|
| `index.html`, `mestre.html` | páginas |
| `css/app.css` | visual (claro/escuro, impressão) |
| `js/data.js` | dados do sistema (classes, origens, poderes, Estilos, Artes, equipamento, Forja) |
| `js/engine.js` | motor de regras puro (sem DOM, testável em Node) |
| `js/ctx.js`, `app.js`, `tabs.js`, `tabs2.js` | interface da ficha |
| `js/sync.js` | adaptadores Firebase e local |
| `js/master.js` | painel do Mestre |
| `firebase-config.js`, `database.rules.json` | configuração e regras |
| `sw.js`, `manifest.webmanifest` | modo offline / instalável |
| `tests/` | testes do motor (`node tests/engine.test.mjs`) e de interface (Playwright) |

## Personalizar regras
Tudo que é número ou texto de regra está em `js/data.js`. Para adicionar um poder, acrescente uma linha em `PW.hun`, `PW.ger` etc. no formato `[nome, descrição, NP mínimo]`. Se ele der bônus automático, registre em `FX` (ex.: `"Meu Poder": {def:1, sk:{Furtividade:2}}`).

## Protocolo de comandos (para quem quiser estender)
O Mestre grava em `camp/<código>/cmd/<id-da-ficha>/<push>` objetos `{t, from, ts, ...}`. Tipos: `dano`, `cura`, `set`, `cond`, `portao`, `np`, `descanso`, `turno`, `soldo`, `moedas`, `item`, `msg`, `teste`, `socorro`. A ficha lê, aplica em `aplicaCmd` (`js/app.js`) e apaga o comando.
