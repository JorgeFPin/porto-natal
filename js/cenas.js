'use strict';
/* As nove cenas: o que se pode clicar, os segredos e os minijogos. Coordenadas em pixeis da imagem 1920x816. */
const NAT = ['Bom Natal, carago!', 'Boas Festas e um grande abraço!', 'Está um frio que não se aguenta. Vai uma castanha?', 'As rabanadas da minha avó são as melhores do Porto.', 'Já deste de comer às renas?', 'Uma francesinha agora é que era…', 'Boas Festas! E feliz 2027, que este ano já está no fim.', 'O São João é em junho, mas eu trouxe o martelinho na mesma.', 'Ouviste os sinos dos Clérigos?'];
let nNat = Math.floor(rnd(9)); const pessoa = (x, y, r = 46, t) => ({ x, y, r, nome: 'Dizer olá', oculto: true, ao: (a, b) => { fala(a, b - 30, t || NAT[nNat++ % NAT.length]); Som.toca('certo', { v: .3, x: a, ritmo: rnd(.9, 1.2) }); } });
const cart = (t, p, som, o) => () => { cartao(t, p); if (som) Som.toca(som, Object.assign({ v: .6 }, o)); };
function salpico(x, y, r = 1) { const a = clamp((y - 480) / 330, .3, 1) * r; for (let i = 0; i < 3; i++) setTimeout(() => anel(x, y, 70 * a * (1 + i * .5), '210,230,255', .26, 1.1), i * 130); for (let i = 0; i < 22 * r; i++) P.push({ x: x + rnd(-8, 8), y, vx: rnd(-90, 90) * a, vy: -rnd(90, 330) * a, g: 620, k: .4, t: 0, d: rnd(.4, .8), r: 4.5 * a, cor: '#bcd8ff' }); Som.toca('splash', { v: .45 * a + .15, x, ritmo: rnd(.85, 1.2) }); }
let cadente = null; const lancaCadente = () => cadente = { x: rnd(200, 1300), y: rnd(20, 110), t: 0, dx: rnd(500, 800), dy: rnd(90, 190) };
function desenhaCadente(dt) { if (!cadente) return; const u0 = cadente.t, u1 = cadente.t += dt * 1.1; if (u1 > 1) { cadente = null; return; } const n = Math.ceil((u1 - u0) * Math.hypot(cadente.dx, cadente.dy) / 5); for (let i = 0; i < n; i++) { const u = lerp(u0, u1, i / n); P.push({ x: cadente.x + cadente.dx * u, y: cadente.y + cadente.dy * u, vx: 20, vy: 4, g: 0, k: 1, t: 0, d: rnd(.25, .6), r: 4.5, cor: '#dbe8ff' }); } }

/* ============================================================ 1. abertura: acender a cidade */
const Luzes = [
  [953, 110, 190, 'Torre dos Clérigos', 'Obra do italiano Nicolau Nasoni, ficou pronta em 1763. Tem cerca de 75 metros de altura e 225 degraus até lá acima.', 'sino'],
  [1345, 160, 260, 'Sé e Paço Episcopal', 'A catedral-fortaleza do Porto começou a ser construída no século XII, no ponto mais alto da cidade antiga.', 'sino'],
  [1090, 470, 430, 'Ponte Luís I', 'Inaugurada a 31 de outubro de 1886, com projeto de Théophile Seyrig, antigo sócio de Gustave Eiffel. Em 2026 fez 140 anos.', 'metro'],
  [610, 360, 330, 'Ribeira', 'O coração do centro histórico, classificado pela UNESCO como Património Mundial em 1996.', 'certo'],
  [300, 620, 330, 'Barcos rabelos', 'Traziam as pipas de vinho do vale do Douro até às caves de Gaia. As pipas não iam cheias até cima: assim, se o barco naufragasse, flutuavam.', 'splash'],
  [1650, 330, 330, 'Muralha Fernandina', 'A muralha do século XIV que protegia a cidade. Hoje restam alguns troços, como este, encostado à ponte.', 'madeira'],
  [250, 210, 420, 'As casas do Porto', 'Milhares de janelas acesas. Atrás de cada uma há bacalhau na panela, rabanadas na mesa e alguém à espera.', 'certo']];
const Abertura = {
  id: 'abertura', nome: 'A cidade ao cair da noite', som: 'vento', antes: 'video/t0_abertura.mp4', neve: 380, amp: 17, foco: .3, objetos: [],
  entrar() {
    this.lux = Luzes.map(() => 0); this.tr = null; this.pt = 6; const feito = G.estrelas.abertura; this.jogando = !feito; this.apaga = feito ? 9 : 0; this.ok = !!feito; V.luz = 1;
    this.objetos = Luzes.map((l, i) => ({ x: l[0], y: l[1], r: i === 2 ? 130 : 78, nome: l[3], ao: (a, b) => this.acende(i, a, b) }));
    dica(feito ? 'Clica nos monumentos para os conheceres. Há quem ande a treinar no céu…' : 'Ups! Faltou a luz. Clica nos pontos dourados para acenderes a cidade.', 9);
  },
  acende(i, a, b) { const l = Luzes[i]; cartao(l[3], l[4]); Som.toca(l[5], { v: .6, x: a }); if (this.ok) { faisca(a, b, 16); V.onda = 0; return; } if (this.lux[i]) return; this.lux[i] = .01; faisca(a, b, 34, '#ffcf6b', 330); nota([0, 2, 4, 5, 7, 9, 12][this.lux.filter(q => q).length - 1], { v: .5 }); if (this.lux.every(q => q)) setTimeout(() => { if (Cena !== this) return; this.ok = true; V.onda = 0; for (let k = 0; k < 5; k++)setTimeout(() => Cena === this && foguete(rnd(250, 1500), rnd(60, 150), { y0: 420, r: rnd(90, 140) }), 500 * k); estrela(); dica('A cidade está acesa! E alguém anda a treinar no céu… consegues apanhá-lo?', 10); painelCena(); }, 900); },
  quadro(dt) {
    if (!this.ok) { this.apaga += dt; const q = this.apaga; V.luz = q < 1.1 ? 1 : q < 2.2 ? (Math.sin(q * 34) > .1 ? 1 : .12) : Math.max(0, 1 - (q - 2.2) * 3); if (q > 1.1 && !this.som1) { this.som1 = 1; Som.toca('errado', { v: .5 }); } } else V.luz = Math.min(1, V.luz + dt * .9);
    V.focos = Luzes.map((l, i) => { if (this.lux[i]) this.lux[i] = Math.min(1, this.lux[i] + dt * 1.2); return { x: l[0], y: l[1], r: l[2] * (.3 + .7 * smooth(0, 1, this.lux[i])), a: this.lux[i] }; });
    if (V.onda > -1) { V.onda += dt * .6; if (V.onda > 1.3) V.onda = -9; }
    this.pt -= dt; if (this.ok && !this.tr && this.pt < 0) { this.tr = { x: -80, y: rnd(28, 70), t: 0 }; Som.toca('guizos', { v: .14 }); }
    if (this.tr) { const t = this.tr; t.t += dt; t.x += 120 * dt; const y = t.y + 12 * Math.sin(t.t * 1.4); t.yy = y; treno(t.x, y, 120, 1, -.02); if (t.x > W + 100) { this.tr = null; this.pt = 9; } }
    desenhaCadente(dt);
  },
  clicar(x, y) { const t = this.tr; if (t && Math.abs(x - t.x) < 85 && Math.abs(y - t.yy) < 34) { Som.toca('hohoho', { v: .8, x }); faisca(t.x, t.yy, 40, '#ffe3a6', 260); segredo('O treino do Pai Natal', 'Apanhaste-o a ensaiar a rota antes da grande noite! Prometeu que não conta a ninguém que o viste.'); this.tr = null; this.pt = 14; } else if (y < 110) lancaCadente(); }
};

/* ============================================================ 2. rabelos: pesca as pipas */
const Rabelos = {
  id: 'rabelos', nome: 'Rabelos no Douro', som: 'rio', antes: 'video/t1_rabelos.mp4', neve: 460, amp: 20, foco: .55, dica: 'Clica no barco, na água e à volta. Dizem que há um peixe dourado no Douro…',
  toques: [], peixe: null,
  objetos: [
    { x: 620, y: 250, w: 170, h: 380, nome: 'Vela', ao: cart('A vela do rabelo', 'Uma única vela quadrada ajudava a subir o rio com o vento. A descer, era a corrente e a coragem dos homens ao leme.', 'passagem', { ritmo: .7, v: .8 }) },
    { x: 510, y: 635, w: 400, h: 130, nome: 'Pipas', ao: (x, y) => { cartao('As pipas', 'Antes do comboio, este era o caminho mais rápido entre o vale do Douro e Gaia. A última viagem comercial de um rabelo com pipas terá sido em 1971.'); Som.toca('madeira', { v: .8, x, ritmo: rnd(.8, 1.2) }); faisca(x, y, 8, '#e0a060', 120); } },
    { x: 1824, y: 495, r: 44, nome: 'Lanterna', ao: (x, y) => { clarao(x, y, 260, 1.1, [1, .7, .35], 1.6); Som.toca('estalo', { x }); } },
    { x: 850, y: 215, r: 110, nome: 'Paço e Sé', ao: cart('Lá no alto', 'O Paço Episcopal e as torres da Sé vigiam o rio. Clica em qualquer sítio da água para fazeres ondas.', 'sino', { v: .5 }) },
    { x: 1025, y: 455, r: 55, nome: 'Árvore da Ribeira', ao: (x, y) => { faisca(x, y - 30, 40, '#ffd58a', 200); Som.toca('certo', { x }); } },
    { x: 1500, y: 230, r: 90, nome: 'Ponte Luís I', ao: cart('Dois tabuleiros', 'O de cima é hoje do metro e de quem passeia a pé. O de baixo liga as duas margens junto à água.', 'metro', { v: .5 }) }],
  entrar() { this.toques = []; this.peixe = null; },
  clicar(x, y) { const [a, b] = inv(x, y, .5); if (agua(a, b) < .5) { if (y < 180) lancaCadente(); return; } salpico(x, y); const t = V.t; this.toques = this.toques.filter(q => t - q.t < 2.6 && Math.hypot(q.x - x, q.y - y) < 130).concat({ x, y, t }); if (this.toques.length >= 3 && !this.peixe) { this.toques = []; this.peixe = { x, y, t: 0 }; Som.toca('splash', { v: .8, x, ritmo: .8 }); segredo('A sardinha dourada', 'Salta do Douro a quem bate três vezes à porta. Diz a lenda, inventada agora mesmo, que dá sorte para o ano inteiro.'); } },
  quadro(dt) { const p = this.peixe; if (p) { p.t += dt; const u = p.t / 1.25; if (u > 1) { salpico(p.x + 210, p.y); this.peixe = null; } else { const x = p.x + 210 * u, y = p.y - 330 * Math.sin(Math.PI * u); peca('sardinha', x, y, 170, lerp(-.95, .95, u), 1, true); P.push({ x, y, vx: 0, vy: 20, g: 90, k: 1, t: 0, d: .7, r: 6, cor: '#ffd58a', cint: 1 }); } } desenhaCadente(dt); },
  jogo: {
    nome: 'Pesca as pipas', instr: 'As pipas caíram ao rio! Clica nelas antes que a corrente as leve.', tempo: 35, alvo: 12, vitoria: 'Carga salva! O mestre do rabelo agradece e oferece um cálice.',
    iniciar(J) { J.p = []; J.voa = []; J.prox = .3; },
    quadro(J, dt) {
      J.prox -= dt; if (J.prox < 0) { J.prox = rnd(.75, 1.35) * (1 - .4 * J.t / 35); const y = rnd(575, 765); J.p.push({ x: 1745, y, v: rnd(105, 180) * (1 + J.t / 60) * (y / 660), f: rnd(6), o: rnd() < .13 }); }
      J.p.sort((a, b) => a.y - b.y);
      for (const p of J.p) { p.x -= p.v * dt; const s = .42 + (p.y - 560) / 330, y = p.y + 5 * Math.sin(V.t * 2 + p.f), z = prof(1350, p.y); p.s = s; oculto(clamp(z + .03, .1, .93), c => { c.save(); c.beginPath(); c.rect(p.x - 150, y - 140, 300, 140 + 26 * s); c.clip(); if (p.o) c.filter = 'sepia(1) saturate(5) brightness(1.5)'; peca('pipa', p.x, y, 150 * s, -.12 + .08 * Math.sin(V.t * 1.6 + p.f), 1, false, c); c.restore(); }); if (rnd() < .1) anel(p.x, y + 18 * s, 60 * s, '200,222,255', .24, 1.2); }
      J.p = J.p.filter(p => p.x > 880);
      for (const v of J.voa) { v.t += dt * 1.5; const u = Math.min(1, v.t); peca('pipa', lerp(v.x, 520 + v.d, u), lerp(v.y, 575, u) - 260 * Math.sin(Math.PI * u), 150 * lerp(v.s, .75, u), u * 6.28, 1); if (v.t >= 1 && !v.ok) { v.ok = 1; Som.toca('madeira', { v: .7, x: 520, ritmo: rnd(.85, 1.15) }); faisca(520 + v.d, 580, 8, '#e0a060', 110); } } J.voa = J.voa.filter(v => v.t < 1);
    },
    clicar(J, x, y) { let m = null; for (const p of J.p) if (Math.hypot(x - p.x, y - p.y) < 88 * p.s + 14) m = p; if (m) { J.p.splice(J.p.indexOf(m), 1); J.voa.push({ x: m.x, y: m.y, s: m.s, t: 0, d: rnd(-150, 130) }); salpico(m.x, m.y, .7); ponto(m.o ? 3 : 1, m.x, m.y - 40); } else if (y > 545) salpico(x, y, .5); }
  }
};

/* ============================================================ 3. eletrico: melodia das estrelas */
const NOTAS = [-5, 0, 2, 4, 5], ESTR = [[790, 175], [935, 128], [1265, 128], [1420, 172], [1560, 235]], CEST = ['#7ec8ff', '#8dffa0', '#ffe27a', '#ffa25e', '#ff8fc0'], MELODIA = [1, 1, 0, 1, 2, 0, 3, 2, 3, 4, 3, 2, 1];
const Eletrico = {
  id: 'eletrico', nome: 'O elétrico na Ribeira', som: 'vento', antes: 'video/t2_eletrico.mp4', neve: 520, amp: 18, foco: .3, dica: 'Toca a campainha do elétrico, fala com as pessoas e acende os candeeiros.', camp: [], festa: 0,
  objetos: [
    { x: 1130, y: 440, w: 250, h: 270, nome: 'Tocar a campainha', ao(x) { Som.toca('campainha', { v: .7, x }); clarao(1135, 512, 300, 1.2, [1, .85, .6], .9); if (!this.dito) { this.dito = 1; cartao('Elétrico 213', 'A primeira linha de elétricos do Porto abriu a 12 de setembro de 1895, entre o Carmo e a Arrábida. Hoje a linha 1 continua a passear junto ao Douro.'); } const E = Eletrico, t = V.t; E.camp = E.camp.filter(q => t - q < 2.4).concat(t); if (E.camp.length >= 4) { E.camp = []; E.festa = 14; V.festaAlvo = 1; for (let i = 0; i < 13; i++)nota(NOTAS[MELODIA[i]] + 12, { atraso: i * .22, v: .5 }); segredo('Elétrico da festa', 'Quatro toques seguidos e a rua inteira vira arraial. O guarda-freio finge que não viu.'); } } },
    { x: 268, y: 30, r: 60, nome: 'Candeeiro', ao: (x, y) => { clarao(268, 30, 330, 1, [1, .72, .4], 1.8); Som.toca('estalo', { x }); } },
    { x: 707, y: 348, r: 34, nome: 'Candeeiro', ao: (x, y) => { clarao(x, y, 220, 1, [1, .72, .4], 1.8); Som.toca('estalo', { x }); } },
    { x: 1397, y: 360, r: 38, nome: 'Candeeiro', ao: (x, y) => { clarao(x, y, 240, 1, [1, .72, .4], 1.8); Som.toca('estalo', { x }); } },
    { x: 1623, y: 298, r: 44, nome: 'Candeeiro', ao: (x, y) => { clarao(x, y, 280, 1, [1, .72, .4], 1.8); Som.toca('estalo', { x }); } },
    { x: 1093, y: 75, r: 60, nome: 'Estrela', ao: (x, y) => { nota(12); faisca(1093, 75, 26, '#ffe3a6', 230); } },
    { x: 1040, y: 187, r: 44, nome: 'Estrela', ao: (x, y) => { nota(9); faisca(1040, 187, 22, '#dbe8ff', 200); } },
    { x: 1010, y: 256, r: 32, nome: 'Estrela', ao: (x, y) => { nota(7); faisca(1010, 256, 18, '#ffe3a6', 160); } },
    { x: 80, y: 430, w: 150, h: 330, nome: 'Montra', ao: cart('Montras da Ribeira', 'Por trás destes vidros há de tudo: lanifícios, filigrana, conservas e um gato a dormir em cima da caixa registadora.', 'certo') },
    { x: 1622, y: 530, w: 90, h: 190, nome: 'Boneco de neve', ao(x, y) { fala(1622, 440, 'Atchim! Quem me emprestou o cachecol?'); faisca(1622, 500, 24, '#e6f0ff', 200); Som.toca('guizos', { v: .5, x }); } },
    pessoa(411, 325, 40, 'Pai, daqui de cima vejo a ponte toda!'), pessoa(424, 430, 46, 'Às cavalitas é mais caro, menina!'), pessoa(161, 440, 56, 'Diz adeus ao senhor do elétrico!'), pessoa(234, 540, 46, 'Adeeeus! Para aqui, para aqui!'), pessoa(793, 510, 32, 'Não me apanhas!'), pessoa(683, 520, 26), pessoa(504, 470, 34, 'Somos da tuna. Só sabemos três músicas, mas são boas.'), pessoa(586, 522, 26), pessoa(1545, 520, 30, 'Falta-nos a cenoura. Alguém comeu o nariz!'), pessoa(1727, 505, 30, 'Mais uma bola e chega ao tabuleiro da ponte!'), pessoa(1780, 460, 40, 'Fui eu que ensinei. Agora ninguém me deixa ajudar.'), pessoa(1376, 520, 28), pessoa(1482, 480, 24)],
  entrar() { this.camp = []; this.festa = 0; this.objetos[0].dito = 0; }, sair() { V.festaAlvo = 0; },
  quadro(dt) { if (this.festa > 0) { this.festa -= dt; if (this.festa <= 0) V.festaAlvo = 0; } if (this.queda > 0 || Jogo) this.queda = clamp((this.queda || 0) + (Jogo ? dt : -dt) * 1.6); },
  jogo: {
    nome: 'Melodia das estrelas', instr: 'Ouve com atenção e repete a melodia nas estrelas.', alvo: 0, vitoria: 'Bravo! Acabaste de tocar o início do «Adeste Fideles», também conhecido como «Hino Português».',
    iniciar(J) { J.n = 0; J.fases = [3, 6, 10, 13]; J.br = [0, 0, 0, 0, 0]; Som.baixa(.0, 60); this.mostra(J, 1.2); },
    limpar() { Som.baixa(1, .1); },
    mostra(J, em) { J.modo = 'ouve'; J.i = 0; J.k = 0; J.es = em; hud('Ouve…'); },
    toca(J, e) { J.br[e] = 1; nota(NOTAS[e], { v: .9, x: ESTR[e][0] }); faisca(ESTR[e][0], this.y(e), 20, CEST[e], 210, 60, .8, 8); },
    y(e) { return lerp(-90, ESTR[e][1], 1 - Math.pow(1 - clamp((Eletrico.queda || 0) * 1.5 - e * .1), 3)) + 4 * Math.sin(V.t * 1.3 + e); },
    quadro(J, dt) {
      const m = J.fases[J.n];
      if (J.modo === 'ouve') { J.es -= dt; if (J.es < 0) { if (J.k < m) { this.toca(J, MELODIA[J.k++]); J.es = .52; } else { J.modo = 'toca'; hud(`Agora tu: 0 / ${m}`); } } }
      ESTR.forEach((s, e) => { J.br[e] = Math.max(0, J.br[e] - dt * 2.4); const y = this.y(e), b = J.br[e], perto = J.modo === 'toca' && Math.hypot(mx - s[0], my - y) < 62; T2.strokeStyle = 'rgba(255,220,160,.5)'; T2.lineWidth = 1.5; T2.beginPath(); T2.moveTo(s[0], -10); T2.lineTo(s[0], y - 46); T2.stroke(); T2.globalCompositeOperation = 'lighter'; T2.globalAlpha = .28 + .6 * b; const r = 105 + 80 * b; T2.drawImage(bolha(CEST[e]), s[0] - r, y - r, r * 2, r * 2); T2.globalAlpha = 1; T2.globalCompositeOperation = 'source-over'; peca('estrela', s[0], y, 104 * (1 + .22 * b + (perto ? .08 : 0)), .1 * Math.sin(V.t + e)); letra(['ré', 'sol', 'lá', 'si', 'dó'][e], s[0], y + 74, 26, CEST[e]); });
    },
    clicar(J, x, y) { if (J.modo !== 'toca') return; const e = ESTR.findIndex((s, i) => Math.hypot(x - s[0], y - this.y(i)) < 70); if (e < 0) return; this.toca(J, e); const m = J.fases[J.n]; if (e === MELODIA[J.i]) { J.i++; hud(`Agora tu: ${J.i} / ${m}`); if (J.i === m) { J.n++; if (J.n === J.fases.length) { J.modo = 'fim'; setTimeout(() => Jogo === J && fimJogo(true), 700); } else { J.modo = 'espera'; hud('Muito bem!'); setTimeout(() => Jogo === J && this.mostra(J, .4), 1000); } } } else { Som.toca('errado', { v: .5 }); flutua('Quase! Ouve outra vez', x, y - 60, '#ffb0a0', 32); this.mostra(J, 1.5); } }
  }
};

/* ============================================================ 4. mercado: quentes e boas */
const Mercado = {
  id: 'mercado', nome: 'Mercado de Natal', som: 'mercado', antes: 'video/t3_mercado.mp4', neve: 420, amp: 20, foco: .4, dica: 'Clica na árvore, nas bancas e nas pessoas. A estrela lá no topo também conta…', chuva: 0,
  objetos: [
    { x: 946, y: 14, r: 46, z: .3, nome: 'Estrela do topo', oculto: true, ao(x, y) { Mercado.chuva = 5; Som.toca('estrela', { v: .8 }); segredo('Chuva de ouro', 'Tocaste na estrela do topo. Pede um desejo depressa, antes que o pó de estrela chegue ao chão!'); } },
    pessoa(945, 520, 30, 'Já viste o tamanho daquele pinheiro?'),
    { x: 950, y: 330, w: 250, h: 440, nome: 'Árvore: mudar as luzes', ao() { V.arv = [950, 330, 175, 340]; V.arvM = (V.arvM + 1) % 4; nota([0, 4, 7, 12][V.arvM]); faisca(950, 200, 40, CORES[V.arvM * 2], 320, 120, 1.2); } },
    { x: 118, y: 480, w: 220, h: 230, nome: 'Artesanato', ao: cart('Artesanato', 'Bolas pintadas à mão, presépios de barro e peças de filigrana. O senhor da banca jura que não há duas iguais.', 'certo') },
    { x: 385, y: 435, w: 150, h: 80, nome: 'Banca', ao: cart('Vinho do Porto', 'Um cálice de tawny aquece as mãos e a conversa. À saúde!', 'brinde') },
    { x: 1745, y: 480, r: 44, nome: 'Bolo-rei', ao: cart('Bolo-rei', 'Manda a tradição que quem encontrar a fava paga o bolo do ano seguinte. Há um à tua espera na cena da janela.', 'madeira') },
    { x: 1600, y: 650, w: 270, h: 150, nome: 'Assador de castanhas', ao(x, y) { fala(1800, 440, 'Quentes e boas! Quem quer castanhas?'); for (let i = 0; i < 7; i++)Mercado.solta.push({ x: 1572, y: 580, vx: rnd(-330, 160), vy: -rnd(480, 760), r: rnd(6), t: 0 }); Som.toca('estalo', { x }); Som.toca('estalo', { x, atraso: .12 }); faisca(1572, 590, 26, '#ff8a3a', 220); } },
    { x: 1138, y: 165, r: 34, nome: 'Janela do sótão', ao: (x, y) => { fala(x, y, 'Falem baixo, que o menino já dorme!'); Som.toca('estalo', { x }); } },
    { x: 668, y: 520, r: 38, nome: 'Pai Natal', ao(x, y) { fala(668, 470, 'Ho ho ho! O trenó ficou mal estacionado na Batalha.'); Som.toca('hohoho', { v: .7, x }); } },
    pessoa(455, 510, 56, 'Só mais uma volta e vamos para casa. Prometo.'), pessoa(607, 610, 44, 'Quero ir ver o Pai Natal!'), pessoa(250, 510, 34), pessoa(317, 510, 34, 'Esta bola é igualzinha à que o gato partiu em 1987.'), pessoa(365, 565, 30), pessoa(1028, 585, 30, 'Mãe, o Pai Natal vem de elétrico?'), pessoa(1421, 585, 40, 'Cheira tão bem! Pode ser um cartucho?'), pessoa(1199, 520, 30, 'Vim só ver a árvore. Já cá estou há duas horas.'), pessoa(1251, 535, 26), pessoa(1094, 515, 28), pessoa(762, 575, 30), pessoa(870, 562, 26, 'A roda, a roda, que ninguém largue a mão!'), pessoa(1807, 490, 46, 'Acabadinhas de assar, freguês! Leve uma dúzia.')],
  solta: [], entrar() { this.solta = []; this.chuva = 0; },
  quadro(dt) { if (this.chuva > 0) { this.chuva -= dt; for (let i = 0; i < 9; i++)P.push({ x: rnd(W), y: rnd(-30, 60), vx: rnd(-20, 20), vy: rnd(60, 190), g: 70, k: .3, t: 0, d: rnd(1.6, 3.4), r: rnd(3, 8), cor: '#ffd070', cint: 1 }); } for (const s of this.solta) { s.t += dt; s.vy += 1150 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 6; peca('castanha', s.x, s.y, 42, s.r); } this.solta = this.solta.filter(s => s.y < 880); if (rnd() < .3) P.push({ x: 1572 + rnd(-40, 40), y: 585, vx: rnd(-6, 10), vy: -rnd(30, 90), g: -20, k: .4, t: 0, d: rnd(.6, 1.6), r: 3, cor: '#ff8a3a', cint: 1 }); },
  jogo: {
    nome: 'Quentes e boas', instrT: 'Arrasta o cartucho com o dedo, apanha as castanhas e foge do carvão!', instr: 'Apanha as castanhas com o cartucho e foge do carvão!', tempo: 32, alvo: 18, cursor: 'none', vitoria: 'Cartucho cheio! Uma dúzia e meia, que é Natal.',
    iniciar(J) { J.c = []; J.prox = .4; J.x = mx; },
    quadro(J, dt) {
      J.x += (clamp(mx, 130, 1790) - J.x) * (1 - Math.exp(-dt * 16)); J.prox -= dt; if (J.prox < 0) { J.prox = rnd(.45, .95) * (1 - .45 * J.t / 32); const mau = rnd() < .22; J.c.push({ x: 1572, y: 580, vx: -rnd(120, 1010), vy: -rnd(760, 1010), r: rnd(6), w: rnd(-7, 7), mau }); Som.toca('estalo', { v: .35, x: 1572, ritmo: rnd(.8, 1.3) }); faisca(1572, 585, 8, '#ff8a3a', 130); }
      for (const c of J.c) { c.vy += 940 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.w * dt; if (c.mau) { T2.save(); T2.translate(c.x, c.y); T2.rotate(c.r); T2.fillStyle = '#17120f'; T2.beginPath(); [[-26, -8], [-10, -24], [16, -20], [27, 2], [12, 23], [-16, 19]].forEach((q, i) => T2[i ? 'lineTo' : 'moveTo'](q[0], q[1])); T2.closePath(); T2.fill(); T2.fillStyle = 'rgba(255,90,30,.75)'; T2.beginPath(); T2.moveTo(-10, -4); T2.lineTo(6, -9); T2.lineTo(13, 5); T2.lineTo(-3, 9); T2.fill(); T2.restore(); } else peca('castanha', c.x, c.y, 62, c.r); if (c.vy > 0 && Math.abs(c.y - 640) < 34 && Math.abs(c.x - J.x) < 72) { c.ok = 1; if (c.mau) { Som.toca('errado', { v: .4 }); ponto(-2, c.x, 600); } else { Som.toca('madeira', { v: .35, ritmo: rnd(1.5, 1.9) }); faisca(c.x, 640, 9, '#ffcf8a', 130); ponto(1, c.x, 600); } if (Jogo !== J) return; } }
      J.c = J.c.filter(c => !c.ok && c.y < 860); peca('cartucho', J.x, 712, 168, (mx - J.x) * .0012);
    }
  }
};

/* ============================================================ 5. ponte: puzzle das luzes */
const NOS = [[330, 768], [760, 712], [1190, 672], [1500, 600], [1290, 470], [1150, 312], [1000, 196], [790, 88]];
const Ponte = {
  id: 'ponte', nome: 'Debaixo da Ponte Luís I', som: 'rio', antes: 'video/t4_ponte.mp4', neve: 420, amp: 20, foco: .45, dica: 'Clica no arco para veres as luzes correr. No tabuleiro de baixo há alguém com muita coragem…', salta: null, est: null,
  objetos: [
    { x: 985, y: 175, w: 360, h: 170, nome: 'Arco: onda de luz', ao() { V.onda = .15; Som.toca('passagem', { v: .5 }); [0, 4, 7, 12].forEach((n, i) => nota(n, { atraso: i * .13, v: .4 })); if (!this.d) { this.d = 1; cartao('140 anos', 'A ponte abriu a 31 de outubro de 1886. O tabuleiro inferior só ficou pronto em 1888. Ao todo, tem cerca de 395 metros de comprimento.'); } } },
    { x: 1073, y: 405, r: 50, nome: 'Torre dos Clérigos', ao: cart('Ouve-se até ao rio', 'Mesmo daqui se vê a Torre dos Clérigos. É o ponto que os marinheiros procuravam para saber que estavam a chegar.', 'sino', { v: .8 }) },
    { x: 1010, y: 605, r: 70, nome: 'Mercado da Ribeira', ao: (x, y) => { faisca(x, y, 40, '#ffd58a', 220); Som.toca('certo', { x }); } },
    { x: 1674, y: 205, r: 46, nome: 'Sé', ao: cart('A Sé espreita', 'Por cima do tabuleiro aparecem as torres da catedral.', 'sino', { v: .5, ritmo: .84 }) },
    { x: 415, y: 690, r: 46, nome: 'Rabelo', ao: (x, y) => { Som.toca('madeira', { x }); salpico(420, 735, .7); } },
    { x: 1245, y: 652, w: 120, h: 50, nome: '?', oculto: true, ao() { if (!Ponte.salta) { Ponte.salta = { t: 0 }; Som.toca('assobio' in Som.buf ? 'assobio' : 'foguete', { v: .3 }); } } }],
  entrar() { this.salta = null; this.est = null; },
  quadro(dt) {
    if (V.onda > -1) { V.onda += dt * .62; if (V.onda > 1.3) V.onda = -9; }
    if (this.est) { const e = this.est; V.luz += ((.10) - V.luz) * Math.min(1, dt * 3); e.a = e.a.map((q, i) => q + ((e.on[i] ? 1 : 0) - q) * Math.min(1, dt * 7)); V.focos = NOS.map((n, i) => ({ x: n[0], y: n[1], r: 235, a: e.a[i] })); } else { V.luz = Math.min(1, V.luz + dt * 1.3); V.focos = []; }
    const s = this.salta; if (s) { s.t += dt; const u = s.t; let x = 1245, y = 640, r = 0; if (u < .7) y -= 4 * Math.abs(Math.sin(u * 13)); else { const q = u - .7; x += 55 * q; y = 640 - 210 * q + 520 * q * q; r = q * 5.4; if (y > 792) { salpico(x, 790, 1.5); this.salta = null; segredo('Mergulho de Natal', 'Saltar da ponte é tradição antiga dos miúdos da Ribeira, mas no verão! Este levou o gorro para não se constipar. (Não tentes isto em casa. Nem na ponte.)'); return; } } T2.save(); T2.translate(x, y); T2.rotate(r); T2.fillStyle = '#e8b48c'; T2.fillRect(-5, -14, 10, 17); T2.fillRect(-13, -14, 8, 4); T2.fillRect(5, -14, 8, 4); T2.fillStyle = '#c4202a'; T2.fillRect(-5, 0, 10, 7); T2.fillStyle = '#e8b48c'; T2.fillRect(-5, 7, 4, 10); T2.fillRect(1, 7, 4, 10); T2.beginPath(); T2.arc(0, -20, 6, 0, 6.3); T2.fill(); T2.fillStyle = '#c4202a'; T2.beginPath(); T2.moveTo(-7, -22); T2.lineTo(7, -22); T2.lineTo(9, -34); T2.fill(); T2.fillStyle = '#fff'; T2.fillRect(-7, -24, 14, 3); T2.beginPath(); T2.arc(9, -34, 3, 0, 6.3); T2.fill(); T2.restore(); }
  },
  clicar(x, y) { const [a, b] = inv(x, y, .3); if (agua(a, b) > .5) salpico(x, y, .8); else if (y < 380 && x < 900) lancaCadente(); },
  jogo: {
    nome: 'Liga o circuito', instr: 'Cada interruptor muda os dois vizinhos. Acende a ponte toda!', alvo: 0, vitoria: 'Fez-se luz! A Ponte Luís I brilha de ponta a ponta.',
    iniciar(J) { J.m = 0; const on = NOS.map(() => true), n = NOS.length, u = new Set(); while (u.size < 3) u.add(Math.floor(rnd(n))); u.forEach(i => [i, (i + 1) % n, (i + n - 1) % n].forEach(k => on[k] = !on[k])); if (on.every(q => q)) [0, 1, n - 1].forEach(k => on[k] = !on[k]); Ponte.est = { on, a: NOS.map(() => 0) }; hud('0 jogadas'); },
    limpar() { Ponte.est = null; V.onda = 0; },
    quadro(J) { const on = Ponte.est.on; T2.lineWidth = 3; T2.setLineDash([4, 10]); T2.strokeStyle = 'rgba(255,214,140,.35)'; T2.beginPath(); NOS.forEach((n, i) => { const [x, y] = px(n[0], n[1], prof(n[0], n[1])); T2[i ? 'lineTo' : 'moveTo'](x, y); }); T2.closePath(); T2.stroke(); T2.setLineDash([]); NOS.forEach((n, i) => { const [x, y] = px(n[0], n[1], prof(n[0], n[1])), p = Math.hypot(mx - x, my - y) < 50, r = p ? 36 : 31; T2.fillStyle = on[i] ? '#ffcf6b' : 'rgba(12,16,34,.9)'; T2.strokeStyle = on[i] ? '#fff1cf' : '#8f96ad'; T2.lineWidth = 3; T2.beginPath(); T2.arc(x, y, r, 0, 6.283); T2.fill(); T2.stroke(); T2.strokeStyle = on[i] ? '#6a4208' : '#aeb6cf'; T2.lineWidth = 4; T2.beginPath(); T2.arc(x, y + 2, 11, -1.05, 4.19); T2.moveTo(x, y - 14); T2.lineTo(x, y - 1); T2.stroke(); }); },
    clicar(J, x, y) { const n = NOS.length, i = NOS.findIndex(q => { const [a, b] = px(q[0], q[1], prof(q[0], q[1])); return Math.hypot(x - a, y - b) < (TOQUE ? 76 : 52); }); if (i < 0 || J.fim) return; const on = Ponte.est.on;[i, (i + 1) % n, (i + n - 1) % n].forEach(k => on[k] = !on[k]); J.m++; hud(J.m + (J.m === 1 ? ' jogada' : ' jogadas')); Som.toca('estalo', { v: .6, x }); nota([-5, 0, 2, 4, 5, 7, 9, 12][on.filter(q => q).length - 1] || -12, { v: .4 }); if (on.every(q => q)) { J.fim = 1; setTimeout(() => Jogo === J && fimJogo(true, false, `Fez-se luz em ${J.m} jogadas! A Ponte Luís I brilha de ponta a ponta.`), 800); } }
  }
};

/* ============================================================ 6. janela: velas, vidro embaciado e a fava */
const VELAS = [[785, 440], [1047, 305], [1728, 335]];
const Janela = {
  id: 'janela', nome: 'Serão junto à janela', som: 'lareira', antes: 'video/t5_janela.mp4', neve: 260, zneve: .22, amp: 13, foco: .8, lim: .3, dica: 'Sopra as velas com um clique. E bafeja o vidro: dá para desenhar com o dedo.', on: [1, 1, 1], emb: 0,
  objetos: [
    ...VELAS.map((v, i) => ({ x: v[0], y: v[1], r: 62, nome: 'Soprar / acender', ao() { Janela.vela(i); } })),
    { x: 545, y: 330, w: 170, h: 640, nome: 'Tawny 20 anos', ao: cart('Tawny, 20 anos', 'Envelheceu devagar em cascos de carvalho, nas caves de Gaia, do outro lado do rio. Merece ser bebido sem pressa.', 'servir') },
    { x: 1041, y: 600, w: 160, h: 330, nome: 'Fazer um brinde', ao: (x, y) => { Som.toca('brinde', { x, v: .8 }); fala(1041, 420, escolhe(['À nossa!', 'Saúde e que para o ano cá estejamos todos!', 'À família, à mesa e ao Porto!'])); faisca(1041, 430, 14, '#ffe3a6', 140); } },
    { x: 1545, y: 670, w: 520, h: 230, nome: 'Bolo-rei', ao: () => comecaJogo() },
    { x: 228, y: 650, r: 66, nome: 'Bola de Natal', ao: (x, y) => { Som.toca('nota', { v: .5, ritmo: 1.6, x }); faisca(x, y, 14, '#ff8a7a', 150); fala(228, 590, 'Olha bem: vê-se a lareira refletida.'); } },
    { x: 45, y: 700, r: 50, nome: 'Bola dourada', ao: (x, y) => { Som.toca('nota', { v: .5, ritmo: 1.9, x }); faisca(x, y, 14, '#ffd58a', 150); } }],
  entrar() { this.on = [1, 1, 1]; this.emb = 0; this.esc = [0, 0, 0]; const c = document.createElement('canvas'); c.width = 960; c.height = 408; this.c = c; V.nev = c; this.pos = null; this.bolo = null; },
  vela(i) { this.on[i] ^= 1; Som.toca(this.on[i] ? 'fosforo' : 'sopro', { x: VELAS[i][0], v: .7 }); const [x, y] = px(VELAS[i][0], VELAS[i][1], prof(...VELAS[i])); if (!this.on[i]) for (let k = 0; k < 16; k++)P.push({ x: x + rnd(-3, 3), y: y - 10, vx: rnd(-12, 12), vy: -rnd(30, 90), g: -14, k: .5, t: -k * .05, d: rnd(1.2, 2.2), r: rnd(7, 13), fumo: 1 }); else faisca(x, y, 18, '#ffb45a', 130); if (this.on.every(q => !q)) { lancaCadente(); cadente = { x: 260, y: 40, t: 0, dx: 1300, dy: 190 }; segredo('Pede um desejo', 'Com todas as velas apagadas, a cidade brilha mais lá fora. E passou mesmo agora uma estrela cadente. Viste?'); } },
  vidro(x, y) { const [a, b] = inv(x, y, .1); return agua(a, b) > .4 ? [a, b] : null; },
  clicar(x, y) { const v = this.vidro(x, y); if (v && this.emb < .5) { this.emb = 1; this.enche = 1; Som.toca('sopro', { v: .8, ritmo: .6 }); dica('Agora desenha no vidro com o rato (ou com o dedo).', 6); } },
  mover(x, y, b) { if (!b || Jogo || !ativo || this.enche > 0 || this.emb < .5) { this.pos = null; return; } const v = this.vidro(x, y); if (!v) { this.pos = null; return; } const c = this.c.getContext('2d'), p = this.pos || v; c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = 15; c.strokeStyle = 'rgba(0,0,0,.9)'; c.beginPath(); c.moveTo(p[0] / 2, p[1] / 2); c.lineTo(v[0] / 2 + .1, v[1] / 2); c.stroke(); c.globalCompositeOperation = 'source-over'; V.nevSuja = true; if (!this.pos || Math.hypot(v[0] - p[0], v[1] - p[1]) > 26) { if (rnd() < .5) Som.toca('vidro', { v: .16, x, ritmo: rnd(.85, 1.2) }); } this.pos = v; },
  quadro(dt) {
    if (this.enche > 0) { this.enche -= dt * .9; const c = this.c.getContext('2d'); c.fillStyle = `rgba(255,255,255,${dt * 3.6})`; c.fillRect(0, 0, 960, 408); V.nevSuja = true; }
    const apag = this.on.every(q => !q); this.on.forEach((o, i) => { this.esc[i] += ((o ? 0 : 1) - this.esc[i]) * Math.min(1, dt * 9); V.trocas[i] = { x: VELAS[i][0], y: VELAS[i][1], r: 290, a: this.esc[i] }; }); this.tt = (this.tt || 0) + ((apag ? 1 : 0) - (this.tt || 0)) * Math.min(1, dt * 5); V.trocas[3] = { x: 960, y: 408, r: 4000, a: this.tt }; desenhaCadente(dt);
    V.brilho += ((Jogo ? .30 : apag ? 1 : 1 - .09 * this.on.filter(q => !q).length) - V.brilho) * Math.min(1, dt * 5);
  },
  jogo: {
    nome: 'A fava do bolo-rei', instr: 'Encontra o brinde antes que te saia a fava!', alvo: 0, vitoria: 'Saiu-te o brinde! O próximo bolo-rei fica por conta de outra pessoa.',
    iniciar(J) { J.n = 8; J.br = Math.floor(rnd(8)); do J.fa = Math.floor(rnd(8)); while (J.fa === J.br); J.f = Array.from({ length: 8 }, () => ({ o: 0, a: 0 })); J.txt = 'Escolhe uma fatia'; hud('Escolhe uma fatia'); J.livres = 8; },
    ang(x, y) { let a = Math.atan2(y - 440, x - 960) + Math.PI / 2; if (a < 0) a += 6.2832; return Math.floor(a / (6.2832 / 8)) % 8; },
    quadro(J, dt) {
      const im = Peca.bolo, R = 300, cx = 960, cy = 440; T2.fillStyle = '#e9ecf2'; T2.shadowColor = 'rgba(0,0,0,.7)'; T2.shadowBlur = 50; T2.beginPath(); T2.arc(cx, cy, R + 52, 0, 6.283); T2.fill(); T2.shadowBlur = 0; T2.lineWidth = 14; T2.strokeStyle = '#23468f'; T2.beginPath(); T2.arc(cx, cy, R + 34, 0, 6.283); T2.stroke(); T2.fillStyle = '#d9dde6'; T2.beginPath(); T2.arc(cx, cy, R + 14, 0, 6.283); T2.fill();
      const d = Math.hypot(mx - cx, my - cy), s = d < R + 20 && d > 70 && !J.fim ? this.ang(mx, my) : -1;
      for (let i = 0; i < 8; i++) { const f = J.f[i], a0 = -Math.PI / 2 + i * Math.PI / 4, am = a0 + Math.PI / 8; f.a += ((f.o ? 1 : 0) - f.a) * Math.min(1, dt * 7); const m = f.a * 110 + (s === i && !f.o ? 14 : 0) + 3; if (f.o) { const q = R * .64, n = i === J.br ? 'sino' : i === J.fa ? 'fava' : null; if (n) { T2.globalAlpha = f.a; T2.globalCompositeOperation = 'lighter'; T2.drawImage(bolha('#ffcf6b'), cx + Math.cos(am) * q - 95, cy + Math.sin(am) * q - 95, 190, 190); T2.globalCompositeOperation = 'source-over'; peca(n, cx + Math.cos(am) * q, cy + Math.sin(am) * q, 104, .15 * Math.sin(V.t * 3)); T2.globalAlpha = 1; } else { T2.fillStyle = '#b9834a'; for (let k = 0; k < 9; k++) { const u = am + Math.sin(k * 9 + i) * .24, v = R * (.42 + .055 * k); T2.beginPath(); T2.arc(cx + Math.cos(u) * v, cy + Math.sin(u) * v, 3 + (k * 7 % 4), 0, 6.3); T2.fill(); } } } T2.save(); T2.globalAlpha = 1 - f.a; if (f.a < .98) { T2.translate(cx + Math.cos(am) * m, cy + Math.sin(am) * m); T2.beginPath(); T2.moveTo(0, 0); T2.arc(0, 0, R + 16, a0, a0 + Math.PI / 4); T2.closePath(); T2.clip(); T2.drawImage(im, -R, -R, R * 2, R * 2); } T2.restore(); }
    },
    clicar(J, x, y) { const d = Math.hypot(x - 960, y - 440); if (d > 330 || d < 60 || J.fim) return; const i = this.ang(x, y), f = J.f[i]; if (f.o) return; f.o = 1; Som.toca('madeira', { v: .4, ritmo: 1.5 }); if (i === J.br) { J.fim = 1; Som.toca('certo'); hud('O brinde!'); faisca(x, y, 40, '#ffd58a', 260); setTimeout(() => Jogo === J && fimJogo(true), 1300); } else if (i === J.fa) { J.fim = 1; hud('A fava!'); Som.toca('errado'); setTimeout(() => Jogo === J && fimJogo(false, false, 'Saiu-te a fava: pagas o próximo bolo-rei! Tenta outra vez.'), 1500); } else { const q = Math.min((i - J.br + 8) % 8, (J.br - i + 8) % 8); hud(q === 1 ? 'Quente! O brinde está mesmo ao lado' : q === 2 ? 'Morno… está perto' : 'Frio, frio… só fruta cristalizada'); } }
  }
};

/* ============================================================ 7. trenó: entrega de prendas */
/* telhado: mais perto do que o ceu desta cena */
const telhado = (x, y) => prof(x, y) > prof(400, 60) + .025;
const CHAM = [[165, 735], [330, 720], [660, 718], [1075, 688], [1240, 668], [1500, 632], [1690, 578], [1860, 560]];
const Treno = {
  id: 'treno', nome: 'Noite nos Clérigos', som: 'vento', antes: 'video/t6_treno.mp4', neve: 420, amp: 22, foco: .5, dica: 'Clica nas casas para acenderes janelas. E a lua… não estará a olhar para ti?', jan: [], lua: 0, pisca: 0,
  objetos: [
    { x: 1290, y: 228, r: 172, z: .02, nome: 'Lua', ao(x, y) { const t = Treno; t.lua++; nota([0, 4, 7][Math.min(2, t.lua - 1)] - 12, { v: .6 }); faisca(x, y, 12, '#e8eefc', 120); if (t.lua >= 3) { t.pisca = 7; segredo('A lua piscou-te o olho', 'Três toques e ela acorda. Pediu para não contares a ninguém que também gosta de rabanadas.'); t.lua = 0; } } },
    { x: 890, y: 480, w: 110, h: 440, nome: 'Torre dos Clérigos', ao: cart('Torre dos Clérigos', 'Durante muito tempo foi o edifício mais alto da cidade. São 225 degraus até à varanda do topo, e a vista paga cada um deles.', 'sino', { v: .9 }) }],
  entrar() { this.jan = []; this.lua = 0; this.pisca = 0; this.x = -300; this.y = 200; },
  clicar(x, y) { const [a, b] = inv(x, y, .4); if (b > 520 && telhado(a, b)) { this.jan.push([a, b, rnd(6), rnd(.8, 1.15)]); if (this.jan.length > 160) this.jan.shift(); Som.toca('estalo', { v: .4, x }); nota(escolhe([0, 2, 4, 7, 9, 12]), { v: .25, x }); } else if (b < 520) lancaCadente(); },
  quadro(dt) {
    T2.globalCompositeOperation = 'lighter'; for (const j of this.jan) { const [x, y] = px(j[0], j[1], prof(j[0], j[1])); T2.globalAlpha = .75 + .15 * Math.sin(V.t * 3 + j[2]); T2.fillStyle = '#ffcf86'; const s = 9 * j[3]; T2.fillRect(x - s * .62, y - s, s * 1.24, s * 2); T2.globalAlpha = .28; T2.drawImage(bolha('#ffb45a'), x - 38, y - 38, 76, 76); } T2.globalAlpha = 1; T2.globalCompositeOperation = 'source-over';
    if (this.pisca > 0) { this.pisca -= dt; const a = clamp(this.pisca) * clamp((7 - this.pisca) * 2), [x, y] = px(1290, 228, .02), w = this.pisca % 1.9 < .42; T2.globalAlpha = a * .82; T2.strokeStyle = T2.fillStyle = '#3d4763'; T2.lineWidth = 9; T2.lineCap = 'round'; T2.beginPath(); T2.ellipse(x - 58, y - 32, 15, 23, 0, 0, 6.3); T2.fill(); T2.beginPath(); if (w) { T2.moveTo(x + 36, y - 28); T2.quadraticCurveTo(x + 58, y - 46, x + 80, y - 28); T2.stroke(); } else { T2.ellipse(x + 58, y - 32, 15, 23, 0, 0, 6.3); T2.fill(); } T2.beginPath(); T2.arc(x, y + 14, 66, .35, 2.79); T2.stroke(); T2.fillStyle = 'rgba(240,150,150,.5)'; T2.beginPath(); T2.arc(x - 100, y + 18, 20, 0, 6.3); T2.arc(x + 100, y + 18, 20, 0, 6.3); T2.fill(); T2.globalAlpha = 1; }
    if (rnd() < .25) { const c = escolhe(CHAM), [x, y] = px(c[0], c[1], prof(c[0], c[1] + 14)); P.push({ x, y, vx: rnd(4, 16), vy: -rnd(18, 40), g: -4, k: .2, t: 0, d: rnd(1.6, 3), r: rnd(8, 16), fumo: 1 }); } desenhaCadente(dt);
  },
  jogo: {
    nome: 'Entrega de prendas', largar: true, instrT: 'Guia o trenó com o dedo e levanta-o para largares a prenda na chaminé marcada.', instr: 'Guia o trenó com o rato e clica para largares a prenda na chaminé marcada.', tempo: 45, alvo: 8, cursor: 'none', vitoria: 'Entregas feitas! O Pai Natal dá-te folga até para o ano.',
    iniciar(J) { J.x = -200; J.y = 220; J.vx = 0; J.g = []; J.a = 3; J.es = 0; J.dir = 1; Som.toca('hohoho', { v: .7 }); },
    quadro(J, dt) {
      const ox = J.x; J.x += (clamp(mx, 60, 1860) - J.x) * (1 - Math.exp(-dt * 2.6)); J.y += (clamp(my, 70, 430) - J.y) * (1 - Math.exp(-dt * 3)); J.vx = lerp(J.vx, (J.x - ox) / Math.max(dt, .001), .2); if (Math.abs(J.vx) > 40) J.dir = Math.sign(J.vx); J.es -= dt; if (!J.sg || J.sg < V.t) { J.sg = V.t + 3; Som.toca('guizos', { v: .16 }); }
      const c = CHAM[J.a], [cx, cy] = px(c[0], c[1], prof(c[0], c[1] + 14)), b = 7 * Math.sin(V.t * 5); T2.globalCompositeOperation = 'lighter'; T2.globalAlpha = .55 + .2 * Math.sin(V.t * 5); T2.drawImage(bolha('#7dff9a'), cx - 85, cy - 85, 170, 170); T2.globalAlpha = 1; T2.globalCompositeOperation = 'source-over'; T2.fillStyle = '#9dffb4'; T2.beginPath(); T2.moveTo(cx - 20, cy - 76 + b); T2.lineTo(cx + 20, cy - 76 + b); T2.lineTo(cx, cy - 46 + b); T2.fill();
      for (const g of J.g) { g.vy += 520 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.r += g.w * dt; peca('prenda' + g.n, g.x, g.y, 58, g.r); if (!g.ok && Math.abs(g.x - cx) < 62 && Math.abs(g.y - cy) < 34) { g.ok = 1; Som.toca('certo', { v: .7, x: g.x }); faisca(cx, cy, 34, '#9dffb4', 260); let n; do n = Math.floor(rnd(CHAM.length)); while (n === J.a); J.a = n; ponto(1, cx, cy - 80); if (Jogo !== J) return; } else if (!g.ok) { const [a, b2] = inv(g.x, g.y, .4); if (g.y > 540 && telhado(a, b2 - 20)) { g.ok = 1; Som.toca('madeira', { v: .3, x: g.x }); faisca(g.x, g.y, 14, '#e8f0ff', 130); } } } J.g = J.g.filter(g => !g.ok && g.y < 860);
      treno(J.x, J.y, 330, J.dir, clamp((my - J.y) * .0012, -.25, .25) * J.dir);
    },
    clicar(J) { if (J.es > 0) return; J.es = .42; J.g.push({ x: J.x - J.dir * 120, y: J.y + 26, vx: J.vx * .55, vy: 30, r: 0, w: rnd(-3, 3), n: Math.floor(rnd(4)) }); Som.toca('passagem', { v: .28, ritmo: 1.5, x: J.x }); }
  }
};

/* ============================================================ 8. fogo de artificio: baloes de São João */
const Fogo = {
  id: 'fogo', nome: 'Fogo no cais', som: 'mercado', antes: 'video/t7_fogo.mp4', neve: 330, amp: 20, foco: .4, dica: 'Clica no céu para lançares foguetes. Quantos aguentas de seguida?', n: 0,
  objetos: [
    { x: 1332, y: 372, r: 62, nome: 'Mosteiro da Serra do Pilar', ao: cart('Mosteiro da Serra do Pilar', 'A igreja redonda de Gaia faz parte do Património Mundial, junto com o centro histórico do Porto e a Ponte Luís I.', 'sino', { v: .6 }) },
    { x: 1143, y: 385, r: 46, nome: 'Candeeiro', ao: (x, y) => { clarao(x, y, 300, 1, [1, .72, .4], 1.8); Som.toca('estalo', { x }); } },
    { x: 1320, y: 650, r: 74, nome: 'Rabelo', ao: (x, y) => { Som.toca('madeira', { x }); faisca(x, y - 60, 20, '#ffcf6b', 170); } },
    pessoa(433, 625, 40, 'Shhh! Vai começar.'), pessoa(493, 685, 38, 'Olha a minha estrelinha! Esta não faz barulho.'), pessoa(344, 672, 30, 'Eu gosto é dos dourados, que caem devagarinho.'), pessoa(917, 570, 28, 'Sou mais alto do que o fogo!'), pessoa(917, 628, 32, 'Está pesado, o rapaz. Foram as rabanadas.'), pessoa(1111, 632, 28, 'Parece o São João, mas com cachecol.'), pessoa(1152, 636, 28, 'Dá cá um abraço, que está frio.'), pessoa(655, 632, 32), pessoa(703, 692, 28, 'Pai, põe-me às cavalitas!'), pessoa(838, 638, 30), pessoa(773, 642, 26), pessoa(711, 625, 24), pessoa(555, 672, 24)],
  entrar() { this.n = 0; }, clicar(x, y) { if (y < 560) { foguete(x, y, { y0: 610 }); this.n++; if (this.n === 15) { segredo('Mestre pirotécnico', 'Quinze foguetes lançados! O cais inteiro parou para ver. Aqui vai o grande final…'); for (let i = 0; i < 26; i++)setTimeout(() => Cena === this && !Jogo && foguete(rnd(200, 1720), rnd(60, 330), { y0: 610 }), 600 + i * 210); } } },
  jogo: {
    nome: 'Balões de São João', instr: 'Balões fora de época! Acerta-lhes com os foguetes.', tempo: 40, alvo: 14, cursor: 'crosshair', vitoria: 'Que pontaria! Os balões voltam a 23 de junho, na noite de São João.',
    iniciar(J) { J.b = []; J.prox = .2; },
    quadro(J, dt) { J.prox -= dt; if (J.prox < 0) { J.prox = rnd(.8, 1.4) * (1 - .4 * J.t / 40); const e = rnd() < .5; J.b.push({ x: rnd(260, 1660), y: 600, vy: -rnd(48, 95) * (1 + J.t / 70), a: rnd(18, 60), f: rnd(6), n: Math.floor(rnd(4)), s: rnd(.55, 1) }); } for (const b of J.b) { b.y += b.vy * dt; b.xx = b.x + b.a * Math.sin(V.t * .7 + b.f); T2.globalCompositeOperation = 'lighter'; T2.globalAlpha = .4; const r = 120 * b.s; T2.drawImage(bolha('#ffb45a'), b.xx - r, b.y - r, r * 2, r * 2); T2.globalAlpha = 1; T2.globalCompositeOperation = 'source-over'; b.s > .74 ? peca('balao' + b.n, b.xx, b.y, 104 * b.s, .06 * Math.sin(V.t + b.f)) : oculto(.3, c => peca('balao' + b.n, b.xx, b.y, 104 * b.s, .06 * Math.sin(V.t + b.f), 1, false, c)); } J.b = J.b.filter(b => !b.ok && b.y > -90); },
    clicar(J, x, y) { foguete(x, Math.min(y, 560), { y0: 640, d: .42, r: 120, fim: f => { if (Jogo !== J) return; let n = 0; for (const b of J.b) if (Math.hypot(b.xx - f.x, b.y - f.y) < 62 + 52 * b.s) { b.ok = 1; n++; faisca(b.xx, b.y, 30, ['#ff6a4a', '#6aa2ff', '#6dff86', '#ff9ad2'][b.n], 300, 200, 1.1, 9); } if (n) { Som.toca('certo', { x: f.x, v: .6 }); ponto(n > 1 ? n * 2 : 1, f.x, f.y); } } }); }
  }
};

/* ============================================================ 9. final: fotografia e postal */
const Final = {
  id: 'final', nome: 'O teu postal do Porto', som: 'rio', antes: 'video/t8_final.mp4', neve: 420, amp: 20, foco: .4, dica: 'Clica no céu para lançares foguetes, tira a fotografia perfeita e cria o teu postal.', m: null,
  objetos: [
    { x: 1850, y: 265, r: 74, nome: 'Serra do Pilar', ao: cart('A melhor varanda', 'É daqui, do lado de Gaia, que se tiram quase todas as fotografias famosas do Porto.', 'sino', { v: .5 }) },
    { x: 250, y: 712, r: 40, nome: 'Elétrico', ao: (x, y) => { Som.toca('campainha', { x, v: .6 }); clarao(x, y, 120, 1, [1, .8, .5], 1); } },
    { x: 1000, y: 470, w: 420, h: 90, nome: 'Ponte: onda de luz', ao() { V.onda = .1; Som.toca('passagem'); } }],
  entrar() { this.m = null; this.pm = 3; if (Object.keys(G.estrelas).length >= 9 && !G.segredos.final) setTimeout(() => Cena === this && this.surpresa(), 1500); },
  surpresa() { segredo('A noite das nove estrelas', 'Acendeste a cidade, salvaste as pipas, tocaste o hino, encheste o cartucho, ligaste a ponte, achaste o brinde, entregaste as prendas e acertaste nos balões. O Porto agradece. Boas Festas e Feliz Ano 2027!'); this.gr = 16; Som.toca('hohoho', { v: .9 }); },
  painelExtra() { return [['✉ Criar o meu postal', abrePostal, 'ouro'], ...(Object.keys(G.estrelas).length >= 9 ? [['✦ Surpresa', () => this.surpresa(), '']] : [])]; },
  metro(x) { T2.save(); T2.shadowColor = '#ffd9a0'; T2.shadowBlur = 16; T2.fillStyle = '#fff0d2'; T2.fillRect(x - 70, 361, 140, 9); T2.shadowBlur = 0; T2.fillStyle = '#c99a2a'; T2.fillRect(x - 70, 370, 140, 4); T2.fillStyle = '#4b4030'; for (let i = -4; i <= 4; i++)T2.fillRect(x + i * 15.5 - 1, 361, 2, 9); T2.restore(); },
  quadro(dt) {
    if (V.onda > -1) { V.onda += dt * .62; if (V.onda > 1.3) V.onda = -9; }
    if (!Jogo) { this.pm -= dt; if (this.pm < 0) { this.pm = 13; this.m = { x: 240, v: 130 }; } if (this.m) { this.m.x += this.m.v * dt; if (this.m.x > 1790) this.m = null; else this.desenhaMetro(this.m.x); } }
    if (this.gr > 0) { this.gr -= dt; if (rnd() < dt * 3.2) foguete(rnd(250, 1650), rnd(50, 230), { y0: 560, r: rnd(110, 190) }); for (let i = 0; i < 4; i++)P.push({ x: rnd(W), y: -10, vx: rnd(-15, 15), vy: rnd(60, 170), g: 40, k: .3, t: 0, d: rnd(2, 4), r: rnd(3, 7), cor: '#ffd070', cint: 1 }); const u = 1 - this.gr / 16; treno(lerp(-300, 2250, u), 190 - 90 * Math.sin(u * 3.1), 420, 1, -.05); letra('Boas Festas', W / 2, 235, 120 * smooth(0, .12, u), '#ffe3b0', 'center', 'Gabriola,"Palatino Linotype",serif'); if (u > .08) { T2.globalAlpha = smooth(.08, .16, u); letra('E   F E L I Z   A N O   2 0 2 7', W / 2, 312, 34); T2.globalAlpha = 1; } }
  },
  desenhaMetro(x) { const [, dy] = px(x, 367, .3); T2.save(); T2.beginPath(); T2.rect(px(262, 0, .3)[0], 0, px(1788, 0, .3)[0] - px(262, 0, .3)[0], H); T2.clip(); T2.translate(px(x, 367, .3)[0] - x, dy - 367); this.metro(x); T2.restore(); },
  clicar(x, y) { if (y < 350) foguete(x, y, { y0: 560, r: rnd(110, 180) }); else { const [a, b] = inv(x, y, .4); if (agua(a, b) > .5) salpico(x, y, .6); } },
  jogo: {
    nome: 'Fotografia perfeita', instr: 'Dispara quando o metro estiver mesmo no centro do arco!', alvo: 0, vitoria: 'Que fotografia! Agora escreve o teu postal.',
    iniciar(J) { J.r = 0; J.ps = 0; J.x = 200; J.v = 270; J.es = .8; J.lib = 1; J.f = []; hud('Fotografia 1 de 3'); },
    quadro(J, dt) {
      if (J.es > 0) J.es -= dt; else { J.x += J.v * J.dir2 * dt || J.v * dt; if (J.x > 1790) { J.r++; this.segue(J, 0); if (Jogo !== J) return; } } if (J.x > 230) Final.desenhaMetro(J.x);
      const [cx, cy] = px(1008, 367, .3); T2.strokeStyle = 'rgba(255,240,210,.85)'; T2.lineWidth = 3; const a = 122, b = 74;[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j]) => { T2.beginPath(); T2.moveTo(cx + i * a, cy + j * (b - 26)); T2.lineTo(cx + i * a, cy + j * b); T2.lineTo(cx + i * (a - 26), cy + j * b); T2.stroke(); }); T2.lineWidth = 1.5; T2.beginPath(); T2.moveTo(cx, cy - 16); T2.lineTo(cx, cy + 16); T2.moveTo(cx - 16, cy); T2.lineTo(cx + 16, cy); T2.stroke();
      if (J.fl > 0) { J.fl -= dt * 2.6; T2.fillStyle = `rgba(255,255,255,${clamp(J.fl)})`; T2.fillRect(0, 0, W, H); }
      J.f.forEach((f, i) => { f.t = Math.min(1, f.t + dt * 2.2); const x = lerp(cx, 200 + i * 250, smooth(0, 1, f.t)), y = lerp(cy, 640, smooth(0, 1, f.t)), im = Camada.final.img; T2.save(); T2.translate(x, y); T2.rotate((-.09 + .08 * i) * f.t); T2.shadowColor = 'rgba(0,0,0,.6)'; T2.shadowBlur = 24; T2.fillStyle = '#f7f1e4'; T2.fillRect(-105, -85, 210, 186); T2.shadowBlur = 0; T2.drawImage(im, 1008 - 150, 367 - 105, 300, 210, -94, -74, 188, 132); T2.save(); T2.beginPath(); T2.rect(-94, -74, 188, 132); T2.clip(); T2.scale(.627, .627); T2.translate(-1008, -372); Final.metro(f.x); T2.restore(); T2.fillStyle = '#3b2c18'; T2.font = '24px Gabriola,Georgia,serif'; T2.textAlign = 'center'; T2.fillText(f.n, 0, 86); T2.restore(); });
    },
    segue(J, p, x) { J.ps += p; if (J.r >= 3) { hud(`${J.ps} pontos`); J.es = 9; J.x = 0; setTimeout(() => Jogo === J && fimJogo(J.ps >= 150, false, J.ps >= 150 ? `${J.ps} em 300 pontos. Que olho! Agora escreve o teu postal.` : `Fizeste ${J.ps} pontos. Precisas de 150. Tenta outra vez!`), 1500); } else { J.x = 200; J.v = [270, 400, 560][J.r]; J.es = 1.3; J.lib = 1; hud(`Fotografia ${J.r + 1} de 3 · ${J.ps} pontos`); } },
    clicar(J) { if (!J.lib || J.es > 0 || J.x < 260) return; J.lib = 0; const e = Math.abs(J.x - 1008), p = Math.round(100 * Math.max(0, 1 - Math.pow(e / 210, 1.15))); Som.toca('foto', { v: .9 }); J.fl = 1; J.f.push({ x: J.x, t: 0, n: p > 92 ? 'Perfeita!' : p > 60 ? 'Muito boa' : p > 0 ? 'Quase…' : 'Só a ponte' }); flutua('+' + p, W / 2, 300, '#ffe3a6', 56); J.r++; this.segue(J, p); }
  }
};
Lista = [Abertura, Rabelos, Eletrico, Mercado, Ponte, Janela, Treno, Fogo, Final];
const _pc = painelCena; painelCena = function () { _pc(); if (Cena.painelExtra) { const p = $('#painel'), f = document.createDocumentFragment(); Cena.painelExtra().forEach(([t, fn, c]) => { const b = document.createElement('button'); b.textContent = t; if (c) b.className = c; b.onclick = fn; f.appendChild(b); }); p.insertBefore(f, p.firstChild); } };

/* ------------------------------------------------------------ postal para guardar */
const Post = { fundo: 'final', msg: 'Que a mesa seja grande, o frio fique lá fora e o ano novo traga boas notícias.', nome: '', c: null };
const FUNDOS = ['final', 'abertura', 'rabelos', 'eletrico', 'mercado', 'ponte', 'janela', 'treno', 'fogo'];
async function abrePostal() {
  ativo = false; painel([]); limpaUI(); try { await Promise.all(FUNDOS.map(id => junta(`dados/${id}.js`))); } catch (e) { ativo = true; painelCena(); dica('Ainda falta carregar uma parte. Vê a ligação à Internet e tenta outra vez.'); return; } const p = $('#postal'); p.style.display = 'block';
  p.innerHTML = '<canvas id="cpostal" width="1920" height="1200" style="position:absolute;right:560px;top:-10px;width:1120px;height:700px;border-radius:6px;box-shadow:0 20px 70px rgba(0,0,0,.75)"></canvas><h3>O teu postal</h3><label>Fundo</label><div class="fundos"></div><label for="pmsg">Mensagem</label><textarea id="pmsg" rows="4" maxlength="190"></textarea><label for="pnome">Assinatura</label><input id="pnome" maxlength="42" placeholder="Com um abraço de…"><div class="ac"><button class="bt ouro" id="pguarda">Guardar imagem</button><button class="bt" id="pfecha">Fechar</button></div>';
  $('#pmsg').value = Post.msg; $('#pnome').value = Post.nome; const f = p.querySelector('.fundos'); FUNDOS.forEach(id => { const b = document.createElement('button'); b.style.backgroundImage = `url(${DADOS.cenas[id].mini})`; b.title = Lista.find(c => c.id === id).nome; b.className = id === Post.fundo ? 'a' : ''; b.onclick = () => { Post.fundo = id;[...f.children].forEach(q => q.className = ''); b.className = 'a'; desenhaPostal(); }; f.appendChild(b); });
  $('#pmsg').oninput = e => { Post.msg = e.target.value; desenhaPostal(); }; $('#pnome').oninput = e => { Post.nome = e.target.value; desenhaPostal(); };
  $('#pfecha').onclick = () => { p.style.display = 'none'; ativo = true; painelCena(); };
  $('#pguarda').onclick = () => $('#cpostal').toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Postal do Porto - Natal 2026.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); Som.toca('foto', { v: .8 }); }, 'image/png');
  desenhaPostal();
}
async function desenhaPostal() {
  const id = Post.fundo, k = await preparaCamada(id), c = $('#cpostal'); if (!c || id !== Post.fundo) return; const x = c.getContext('2d'), w = 1920, h = 1200, m = 46, ih = 816 * (w - 2 * m) / 1920;
  x.fillStyle = '#f6efdf'; x.fillRect(0, 0, w, h); x.drawImage(k.img, m, m, w - 2 * m, ih); x.save(); x.beginPath(); x.rect(m, m, w - 2 * m, ih); x.clip(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 330; i++) { const q = r(), d = 2 + q * q * 9; x.globalAlpha = .3 + .5 * r(); x.drawImage(bolaNeve, m + r() * w, m + r() * ih, d * 2, d * 2); } x.globalAlpha = 1; x.restore();
  x.strokeStyle = '#b98a3a'; x.lineWidth = 3; x.strokeRect(m - 12, m - 12, w - 2 * m + 24, h - 2 * m + 24); const y0 = m + ih, F = 'Gabriola,"Palatino Linotype",Palatino,Georgia,serif', kf = SEMGAB ? .7 : 1; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#8a1f1f'; x.font = 92 * kf + 'px ' + F; const tit = 'Boas Festas e Feliz Ano 2027'; x.fillText(tit, m + 26, y0 + 92); const livre = 1470 - (m + 26 + x.measureText(tit).width) - 50;
  x.fillStyle = '#33291c'; x.font = 46 * (SEMGAB ? .78 : 1) + 'px ' + F; const L = []; Post.msg.split('\n').forEach(par => { let l = ''; par.split(/\s+/).forEach(p => { if (x.measureText(l + p).width > 1330 && l) { L.push(l); l = ''; } l += p + ' '; }); L.push(l); }); L.slice(0, 4).forEach((l, i) => x.fillText(l.trim(), m + 28, y0 + 152 + i * 48)); if (Post.nome) { x.fillStyle = '#8a1f1f'; x.textAlign = 'right'; let tn = Math.round(54 * kf); do x.font = tn + 'px ' + F; while (x.measureText(Post.nome).width > livre && --tn > 24); x.fillText(Post.nome, 1470, y0 + 92); }
  const sx = 1600, sy = y0 + 30, sw = 226, sh = 262; x.save(); x.translate(sx + sw / 2, sy + sh / 2); x.rotate(.035); x.translate(-sw / 2, -sh / 2); x.fillStyle = '#fffaf0'; x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 10; x.fillRect(0, 0, sw, sh); x.shadowBlur = 0; x.fillStyle = '#f6efdf'; for (let i = 0; i <= 12; i++)for (const [a, b] of [[i * sw / 12, 0], [i * sw / 12, sh], [0, i * sh / 12], [sw, i * sh / 12]]) { x.beginPath(); x.arc(a, b, 5.5, 0, 6.3); x.fill(); } x.fillStyle = '#1d3c7c'; x.fillRect(17, 17, sw - 34, sh - 34); const im = Peca.sino; x.drawImage(im, sw / 2 - 57, 38, 114, 114 * im.height / im.width); x.fillStyle = '#fff3d6'; x.textAlign = 'center'; x.font = '27px "Palatino Linotype",Georgia,serif'; x.fillText('PORTO', sw / 2, sh - 60); x.font = '21px "Palatino Linotype",Georgia,serif'; x.fillText('NATAL 2026', sw / 2, sh - 32); x.restore();
  x.save(); x.translate(1600, y0 + 205); x.rotate(-.16); x.strokeStyle = x.fillStyle = 'rgba(40,36,60,.62)'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 78, 0, 6.3); x.stroke(); x.beginPath(); x.arc(0, 0, 56, 0, 6.3); x.lineWidth = 2; x.stroke(); x.textAlign = 'center'; x.font = '600 21px "Segoe UI",sans-serif'; x.fillText('RIBEIRA', 0, -10); x.fillText('24 DEZ', 0, 16); x.fillText('2026', 0, 40); for (let i = 0; i < 4; i++) { x.beginPath(); for (let u = 0; u <= 130; u += 6) x[u ? 'lineTo' : 'moveTo'](78 + u, -36 + i * 24 + 6 * Math.sin(u / 15)); x.stroke(); } x.restore();
}
