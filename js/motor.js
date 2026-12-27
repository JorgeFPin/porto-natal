'use strict';
/* Motor da versao interativa: imagem 2.5D em WebGL (profundidade real do render), neve com oclusao, particulas, som e progresso. */
const W = 1920, H = 816, $ = q => document.querySelector(q);
const DADOS = window.DADOS || (window.DADOS = { cenas: {}, sons: {}, pecas: {} });
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const escolhe = a => a[Math.floor(Math.random() * a.length)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* telemovel e tablet: ecra tatil; nos telemoveis desenha-se a 1280x544 e guardam-se menos cenas em memoria */
const TOQUE = matchMedia('(pointer: coarse)').matches, FONE = TOQUE && Math.min(screen.width, screen.height) < 600, QR = FONE ? 2 / 3 : 1;
const tq = t => TOQUE ? t.replace(/\bClica\b/g, 'Toca').replace(/\bclica\b/g, 'toca').replace(/\bclique\b/g, 'toque').replace('com o rato (ou com o dedo)', 'com o dedo') : t;
/* Gabriola so existe no Windows: sem ela as letras de recurso sao mais largas e encolhem-se */
const SEMGAB = (() => { const x = document.createElement('canvas').getContext('2d'), m = f => { x.font = '40px ' + f; return x.measureText('Boas Festas').width; }; return m('Gabriola,monospace') === m('monospace'); })();
let girado = false, deitado = false, parado = false, dedo = false;   /* palco rodado por nos (telemovel com a rotacao bloqueada); jogo em pausa; dedo no ecra */
/* junta um .js de dados uma so vez; se a rede falhar, tenta mais duas vezes */
const Pedidos = {}, junta = src => Pedidos[src] || (Pedidos[src] = (async () => { for (let i = 0; ; i++) try { return await new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(Error('Falta o ficheiro ' + src)); }; document.head.appendChild(s); }); } catch (e) { if (i > 1) { delete Pedidos[src]; throw e; } await new Promise(r => setTimeout(r, 1200)); } })());

/* ------------------------------------------------------------ progresso */
const CH = 'porto-natal-2026';
let G = { estrelas: {}, segredos: {}, recordes: {}, mudo: false };
try { G = Object.assign(G, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) { }
const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(G)); } catch (e) { } };

/* ------------------------------------------------------------ som */
const Som = {
  ctx: null, buf: {}, amb: null, nomeAmb: '', mus: null,
  async abre() {
    if (this.ctx) { if (this.ctx.state !== 'running') await this.ctx.resume(); return; }
    if (navigator.audioSession) navigator.audioSession.type = 'playback';   /* iPhone: toca mesmo com o botao de silencio */
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.geral = c.createGain(); this.geral.gain.value = G.mudo ? 0 : 1; this.geral.connect(c.destination);
    this.gm = c.createGain(); this.gm.gain.value = 0; this.gm.connect(this.geral);
    this.ge = c.createGain(); this.ge.gain.value = .9; this.ge.connect(this.geral);
    try { await junta('dados/sons.js'); } catch (e) { console.warn(e); return; }
    await Promise.all(Object.entries(DADOS.sons).map(async ([k, b]) => {
      const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      try { this.buf[k] = await c.decodeAudioData(u.buffer); } catch (e) { console.warn('som', k, e); }
    }));
    if (this.quer) this.ambiente(this.quer); if (this.querM) this.musica(true);
  },
  /* arranca um som em ciclo; os .mp3 da web trazem folga nas pontas e os limites certos em DADOS.lacos */
  ciclo(s, n) { const l = (DADOS.lacos || {})[n]; s.loop = true; if (l) { s.loopStart = l[0]; s.loopEnd = l[1]; s.start(0, l[0]); } else s.start(); },
  toca(n, o = {}) {
    if (!this.ctx || !this.buf[n]) return null;
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[n]; s.playbackRate.value = o.ritmo || 1; g.gain.value = o.v === undefined ? .7 : o.v;
    let f = g; if (o.x !== undefined && c.createStereoPanner) { f = c.createStereoPanner(); f.pan.value = clamp(o.x / W * 1.6 - .8, -1, 1); g.connect(f); }
    s.connect(g); f.connect(this.ge); s.start(c.currentTime + (o.atraso || 0)); return s;
  },
  ambiente(n) {
    this.quer = n; if (!this.ctx || this.nomeAmb === n || (n && !this.buf[n])) return;
    const c = this.ctx, t = c.currentTime; if (this.amb) { const a = this.amb; a.g.gain.setTargetAtTime(0, t, .5); a.s.stop(t + 3); this.amb = null; }
    this.nomeAmb = n; if (!n) return;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[n]; g.gain.value = 0; g.gain.setTargetAtTime(n === 'vento' ? .34 : .42, t, 1); s.connect(g); g.connect(this.ge); this.ciclo(s, n); this.amb = { s, g };
  },
  musica(lig) {
    this.querM = lig; if (!this.ctx || !this.buf.musica) return; const c = this.ctx;
    if (!this.mus) { this.mus = c.createBufferSource(); this.mus.buffer = this.buf.musica; this.mus.connect(this.gm); this.ciclo(this.mus, 'musica'); }
    this.gm.gain.cancelScheduledValues(c.currentTime); this.gm.gain.setTargetAtTime(lig ? .42 : 0, c.currentTime, lig ? 1.2 : .35);
  },
  baixa(v, seg) { if (this.ctx) { const t = this.ctx.currentTime; this.gm.gain.setTargetAtTime(.42 * v, t, .2); this.gm.gain.setTargetAtTime(.42, t + seg, .8); } },
  mudo(m) { G.mudo = m; guarda(); if (this.ctx) this.geral.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .05); }
};
/* nota sol4 = base */
const nota = (semi, o = {}) => Som.toca('nota', Object.assign({ v: .75 }, o, { ritmo: Math.pow(2, semi / 12) }));

/* ------------------------------------------------------------ WebGL */
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 v;
uniform sampler2D uCor,uMap,uAlt,uNev;uniform vec2 uOff;uniform float uZoom,uFoc,uT,uLuz,uFesta,uOnda,uTemNev,uLim,uBrilho;
uniform vec4 uFoco[10];uniform vec4 uClar[6];uniform vec3 uClarC[6];uniform vec4 uTroca[4];uniform vec4 uArv;uniform float uArvM;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 hsv(float h,float s,float b){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return b*mix(vec3(1.),k,s);}
void main(){
 vec2 b=(v-.5)/uZoom+.5,p=b;
 for(int i=0;i<=30;i++){float z=1.-float(i)/30.;vec2 q=b+uOff*(z-uFoc);if(texture2D(uMap,q).r>=z-.034){p=q;break;}p=q;}
 vec3 m=texture2D(uMap,p).rgb;
 float ag=uLim>0.?0.:m.b;
 if(ag>.02){float k=ag*(.35+m.r);vec2 w=p+k*vec2(sin(p.y*190.+uT*1.7+3.*sin(p.x*37.+uT*.6))*.00062+sin(p.y*433.-uT*2.9+p.x*71.)*.0005,cos(p.x*110.+p.y*300.-uT*1.6)*.0019);if(texture2D(uMap,w).b>.8*ag&&texture2D(uMap,p*2.-w).b>.8*ag)p=w;}
 vec3 c=texture2D(uCor,p).rgb;
 float tr=0.;for(int i=0;i<4;i++){vec4 t=uTroca[i];if(t.w>0.){vec2 d=(p-t.xy)*vec2(2.353,1.);float q=t.w*(1.-smoothstep(t.z*.45,t.z,length(d)));c=mix(c,texture2D(uAlt,p).rgb,q);tr=max(tr,q);}}
 float cel=h2(floor(p*vec2(250.,106.)));
 float lg=.25*(texture2D(uMap,p+vec2(.0055,0.)).g+texture2D(uMap,p-vec2(.0055,0.)).g+texture2D(uMap,p+vec2(0.,.013)).g+texture2D(uMap,p-vec2(0.,.013)).g);float lar=smoothstep(.12,.36,lg);
 c*=1.+m.g*(1.-lar)*.2*sin(uT*(1.2+2.6*cel)+cel*47.);
 if(ag>.02)c*=1.+ag*.13*sin(uT*2.3+p.y*420.+cel*9.);
 c*=1.+m.g*2.2*exp(-pow((p.x-uOnda)/.035,2.));
 float lum=dot(c,vec3(.3,.6,.1));
 float fe=uFesta;vec2 da=(p-uArv.xy)/uArv.zw;float na=1.-smoothstep(.80,1.,length(da));
 vec3 fc=hsv(fract(mix(cel*.9,p.y*1.7+.12*sin(p.x*21.+uT),lar)+uT*.22+p.x*.6),mix(.86,.62,lar),1.25);
 c=mix(c,fc*max(lum,.75),clamp(m.g*fe,0.,1.));
 if(uArvM>0.){float q=uArvM<1.5?fract(p.y*3.-uT*.35):(uArvM<2.5?fract(mix(cel,p.y*4.,lar)+uT*.5):.62);vec3 ac=hsv(q,uArvM>2.5?.55:.85,1.2);c=mix(c,ac*max(lum,.72),clamp(m.g*1.3,0.,1.)*na);c*=1.+na*.12*sin(uT*3.);}
 float L=uLuz;for(int i=0;i<10;i++){vec4 f=uFoco[i];if(f.w>0.){float d=length((p-f.xy)*vec2(2.353,1.));L+=f.w*(1.-smoothstep(f.z*.55,f.z,d));}}
 L=clamp(L,0.,1.);vec3 esc=pow(c,vec3(1.45))*vec3(.20,.27,.44)*(1.-m.g*.72);c=mix(esc,c,L);
 for(int i=0;i<6;i++){vec4 f=uClar[i];if(f.w>0.){float d=length((p-f.xy)*vec2(2.353,1.));c+=uClarC[i]*f.w*exp(-d*d/(f.z*f.z))*(c*1.3+.05);}}
 if(uTemNev>.5&&m.b>.01){float n=texture2D(uNev,p).a*m.b;for(int i=0;i<3;i++)n*=1.-(1.-uTroca[i].w)*(1.-smoothstep(.55,1.,length((p-uTroca[i].xy)*vec2(1920./34.,816./62.))));if(n>.003){vec3 s=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785+cel*.3;vec2 o=p+vec2(cos(a)*.0085,sin(a)*.02);s+=mix(texture2D(uCor,o).rgb,texture2D(uAlt,o).rgb,tr);}s*=.125;c=mix(c,s*.62+vec3(.30,.35,.44)*.62,n*.93);}}
 gl_FragColor=vec4(c*uBrilho,1.);}`;
const gl = $('#gl').getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const U = {}; let prog = null;
function preparaGL() {
  if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(prog, i).name.replace('[0]', ''); U[q] = gl.getUniformLocation(prog, q); }
  ['uCor', 'uMap', 'uAlt', 'uNev'].forEach((q, i) => gl.uniform1i(U[q], i)); return true;
}
function textura(img, linear = true) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, linear ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
const carregaImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('imagem ' + src.slice(0, 40))); i.src = src; });

/* camadas de cada cena: imagem, mapa, grelha de profundidade para a neve e mascaras de oclusao */
const Camada = {};
async function preparaCamada(id) {
  if (Camada[id]) return Camada[id];
  if (!DADOS.cenas[id]) await junta(`dados/${id}.js`);
  const d = DADOS.cenas[id]; if (!d) throw Error('sem dados da cena ' + id);
  const [cor, mapa, alt] = await Promise.all([carregaImg(d.cor), carregaImg(d.mapa), d.alt ? carregaImg(d.alt) : null]);
  const c = document.createElement('canvas'); c.width = 960; c.height = 408; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(mapa, 0, 0, 960, 408);
  const px = x.getImageData(0, 0, 960, 408).data, prof = new Uint8Array(960 * 408), agua = new Uint8Array(960 * 408); for (let i = 0; i < prof.length; i++) { prof[i] = px[i * 4]; agua[i] = px[i * 4 + 2]; }
  return Camada[id] = { cor: textura(cor), mapa: textura(mapa), alt: alt ? textura(alt) : null, img: cor, prof, agua, masc: {} };
}
function liberta(fica) { for (const id in Camada) if (!fica.includes(id)) { const k = Camada[id];[k.cor, k.mapa, k.alt].forEach(t => t && gl.deleteTexture(t)); delete Camada[id]; } }
const prof = (x, y) => { const k = Camada[Cena.id]; if (!k) return 0; const i = clamp(x >> 1, 0, 959), j = clamp(y >> 1, 0, 407); return k.prof[j * 960 + i] / 255; };
const agua = (x, y) => { const k = Camada[Cena.id]; const i = clamp(x >> 1, 0, 959), j = clamp(y >> 1, 0, 407); return k.agua[j * 960 + i] / 255; };
function mascara(z) {
  const k = Camada[Cena.id], q = Math.round(z * 50); if (k.masc[q]) return k.masc[q];
  const c = document.createElement('canvas'); c.width = 960; c.height = 408; const x = c.getContext('2d'), d = x.createImageData(960, 408), l = q / 50 * 255; for (let i = 0; i < k.prof.length; i++) d.data[i * 4 + 3] = k.prof[i] > l ? 255 : 0; x.putImageData(d, 0, 0);
  return k.masc[q] = c;
}

/* ------------------------------------------------------------ estado visual */
const V = {
  t: 0, zoom: 1.03, foco: .35, rx: 0, ry: 0, ax: 0, ay: 0, amp: 15, luz: 1, festa: 0, onda: -9, brilho: 1, arv: [0, 0, 1, 1], arvM: 0, lim: 0,
  focos: [], claros: [], trocas: [0, 0, 0, 0].map(() => ({ x: 0, y: 0, r: 0, a: 0 })), nev: null, nevSuja: false, tnev: null
};
const offX = () => V.ax * V.amp, offY = () => V.ay * V.amp * .6;
/* ponto da imagem (com profundidade) -> palco, e o inverso aproximado */
const px = (x, y, z) => [((x - W / 2) - offX() * (z - V.foco)) * V.zoom + W / 2, ((y - H / 2) - offY() * (z - V.foco)) * V.zoom + H / 2];
const inv = (x, y, z) => [(x - W / 2) / V.zoom + W / 2 + offX() * (z - V.foco), (y - H / 2) / V.zoom + H / 2 + offY() * (z - V.foco)];
function clarao(x, y, r, i, cor, dur = .7) { if (V.claros.length > 5) V.claros.shift(); V.claros.push({ x, y, r, i, cor, dur, t: 0 }); }
const buf40 = new Float32Array(40), buf24 = new Float32Array(24), buf18 = new Float32Array(18), buf16 = new Float32Array(16);
function desenhaGL() {
  const k = Camada[Cena.id]; if (!k) return;
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);[[0, k.cor], [1, k.mapa], [2, k.alt || k.cor]].forEach(([i, t]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.activeTexture(gl.TEXTURE3);
  if (V.nev) { if (!V.tnev) { V.tnev = textura(V.nev); V.nevSuja = false; } gl.bindTexture(gl.TEXTURE_2D, V.tnev); if (V.nevSuja) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, V.nev); V.nevSuja = false; } } else gl.bindTexture(gl.TEXTURE_2D, k.cor);
  gl.uniform2f(U.uOff, offX() / W, offY() / H); gl.uniform1f(U.uZoom, V.zoom); gl.uniform1f(U.uFoc, V.foco); gl.uniform1f(U.uT, V.t % 1000); gl.uniform1f(U.uLuz, V.luz); gl.uniform1f(U.uFesta, V.festa); gl.uniform1f(U.uOnda, V.onda);
  gl.uniform1f(U.uTemNev, V.nev ? 1 : 0); gl.uniform1f(U.uLim, V.lim); gl.uniform1f(U.uBrilho, V.brilho); gl.uniform4f(U.uArv, V.arv[0] / W, V.arv[1] / H, V.arv[2] / W, V.arv[3] / H); gl.uniform1f(U.uArvM, V.arvM);
  buf40.fill(0); V.focos.slice(0, 10).forEach((f, i) => buf40.set([f.x / W, f.y / H, f.r / H, f.a], i * 4)); gl.uniform4fv(U.uFoco, buf40);
  buf24.fill(0); buf18.fill(0); V.claros.forEach((f, i) => { const e = Math.min(1, f.t / .05) * Math.pow(1 - clamp(f.t / f.dur), 1.6); buf24.set([f.x / W, f.y / H, f.r / H, f.i * e], i * 4); buf18.set(f.cor, i * 3); }); gl.uniform4fv(U.uClar, buf24); gl.uniform3fv(U.uClarC, buf18);
  buf16.fill(0); V.trocas.forEach((f, i) => buf16.set([f.x / W, f.y / H, f.r / H, f.a], i * 4)); gl.uniform4fv(U.uTroca, buf16);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ------------------------------------------------------------ 2D: neve, particulas, pecas */
const tela = $('#tela'), T2 = tela.getContext('2d'), L2 = $('#luz').getContext('2d'), Aux = document.createElement('canvas'), A2 = Aux.getContext('2d'); Aux.width = W; Aux.height = H;
if (QR < 1) { [$('#gl'), tela, $('#luz'), Aux].forEach(c => { c.width = Math.round(W * QR); c.height = Math.round(H * QR); });[T2, L2, A2].forEach(x => x.scale(QR, QR)); }
const Peca = {};
const flocos = []; for (let i = 0; i < (calmo ? 160 : 620); i++) flocos.push({ x: rnd(W), y: rnd(H), z: Math.pow(rnd(), 1.7), v: rnd(.75, 1.35), f: rnd(6.3), w: rnd(.5, 1.6) });
const bolaNeve = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(240,245,255,.7)'); g.addColorStop(1, 'rgba(230,238,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; })();
function neve(dt, n, zmin = 0, zmax = 1) {
  const m = Math.min(flocos.length, n * (FONE ? .6 : 1));
  for (let i = 0; i < m; i++) {
    const f = flocos[i], z = lerp(zmin, zmax, f.z), s = .7 + f.z * f.z * 5.5; f.y += f.v * (34 + 210 * f.z) * dt; f.x += (16 + 60 * f.z + 26 * Math.sin(V.t * f.w + f.f)) * dt;
    if (f.y > H + 10) { f.y = -10; f.x = rnd(W); } if (f.x > W + 10) f.x = -10;
    const [a, b] = inv(f.x, f.y, z + .1); if (prof(a, b) > z + .10) continue;
    T2.globalAlpha = .34 + .5 * (1 - Math.abs(f.z - .4)); T2.drawImage(bolaNeve, f.x - s, f.y - s * 1.25, s * 2, s * 2.7);
  }
  T2.globalAlpha = 1;
}
const nuvem = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(205,212,228,1)'); g.addColorStop(.5, 'rgba(205,212,228,.42)'); g.addColorStop(1, 'rgba(205,212,228,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
let P = [];
const brilho = {}; function bolha(cor) { if (brilho[cor]) return brilho[cor]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); const q = rgb(cor).map(v => Math.round(v * 255)).join(','); g.addColorStop(0, '#fff'); g.addColorStop(.13, cor); g.addColorStop(.42, `rgba(${q},.32)`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return brilho[cor] = c; }
function faisca(x, y, n = 14, cor = '#ffcf6b', v = 190, g = 160, vida = .9, r = 7) { for (let i = 0; i < n; i++) { const a = rnd(6.283), s = Math.sqrt(rnd()) * v; P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g, k: 1.6, t: 0, d: vida * rnd(.6, 1.2), r: r * rnd(.5, 1.3), cor, l: 1 }); } }
function particulas(dt) {
  L2.clearRect(0, 0, W, H); L2.globalCompositeOperation = 'lighter';
  for (const p of P) { p.t += dt; if (p.t < 0) continue; const e = Math.exp(-p.k * dt); p.vx *= e; p.vy = p.vy * e + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = 1 - p.t / p.d; if (u <= 0) continue; if (p.fumo) { const q = p.r * (1 + 2.2 * (1 - u)); T2.globalAlpha = .13 * Math.min(1, p.t * 3) * u; T2.drawImage(nuvem, p.x - q, p.y - q, q * 2, q * 2); T2.globalAlpha = 1; continue; } const r = p.r * (.4 + .6 * u) * (p.cint ? rnd(.4, 1.4) : 1) * 1.5; if (p.ras) { const c = p.ras * Math.min(1, p.t * 5); L2.globalAlpha = clamp(u * 1.3) * .55; L2.strokeStyle = p.cor; L2.lineWidth = r * .3; L2.beginPath(); L2.moveTo(p.x - p.vx * c, p.y - (p.vy - p.g * .1) * c); L2.lineTo(p.x, p.y); L2.stroke(); } L2.globalAlpha = clamp(u * 1.5); L2.drawImage(bolha(p.cor), p.x - r, p.y - r, r * 2, r * 2); }
  P = P.filter(p => p.t < p.d); if (P.length > 5200) P.splice(0, P.length - 5200); L2.globalAlpha = 1;
}
function peca(n, x, y, w, rot = 0, al = 1, esp = false, c = T2) { const i = Peca[n]; if (!i) return; const h = w * i.height / i.width; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(rot); if (esp) c.scale(-1, 1); c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); }
/* desenha por tras de tudo o que esta mais perto do que z */
function oculto(z, fn) { A2.globalCompositeOperation = 'source-over'; A2.clearRect(0, 0, W, H); fn(A2); A2.globalCompositeOperation = 'destination-out'; const o = z + .12, s = V.zoom; A2.drawImage(mascara(z), (-W / 2 - offX() * (o - V.foco)) * s + W / 2, (-H / 2 - offY() * (o - V.foco)) * s + H / 2, W * s, H * s); A2.globalCompositeOperation = 'source-over'; T2.drawImage(Aux, 0, 0, W, H); }
const aneis = []; function anel(x, y, r = 46, cor = '255,214,140', achat = 1, d = .7) { aneis.push({ x, y, r, cor, achat, d, t: 0 }); }
function desenhaAneis(dt) { for (const a of aneis) { a.t += dt; const u = a.t / a.d; if (u >= 1) continue; T2.strokeStyle = `rgba(${a.cor},${(1 - u) * .9})`; T2.lineWidth = 3 * (1 - u) + .6; T2.beginPath(); T2.ellipse(a.x, a.y, a.r * (.2 + u), a.r * (.2 + u) * a.achat, 0, 0, 6.283); T2.stroke(); } while (aneis.length && aneis[0].t > aneis[0].d) aneis.shift(); }
function letra(t, x, y, tam, cor = '#ffe3b0', al = 'center', fonte = '"Palatino Linotype",Palatino,Georgia,serif') { T2.font = `${tam}px ${fonte}`; T2.textAlign = al; T2.textBaseline = 'middle'; T2.shadowColor = 'rgba(0,0,0,.85)'; T2.shadowBlur = 12; T2.fillStyle = cor; T2.fillText(t, x, y); T2.shadowBlur = 0; }
let flut = []; const flutua = (t, x, y, cor = '#ffe3b0', tam = 34) => flut.push({ t, x, y, cor, tam, q: 0 });
function desenhaFlut(dt) { for (const f of flut) { f.q += dt; T2.globalAlpha = clamp(2.4 - f.q * 2); letra(f.t, f.x, f.y - f.q * 60, f.tam, f.cor); } T2.globalAlpha = 1; flut = flut.filter(f => f.q < 1.2); }
/* fogo de artificio */
const CORES = ['#ffb14a', '#ff5a4a', '#6dff86', '#6aa2ff', '#ffe9c8', '#c77bff', '#9fe8ff', '#ff9ad2'], rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
const foguetes = []; function foguete(x, y, o = {}) { foguetes.push({ x0: o.x0 === undefined ? x + rnd(-60, 60) : o.x0, y0: o.y0 || H * .80, x, y, t: 0, d: o.d || rnd(.75, 1.0), cor: o.cor || escolhe(CORES), tipo: o.tipo || escolhe(['peonia', 'salgueiro', 'peonia', 'crisantemo', 'crisantemo', 'peonia', 'salgueiro', 'anel']), r: o.r || rnd(150, 250), fim: o.fim }); Som.toca('foguete', { v: .22, x, ritmo: rnd(.9, 1.15) }); }
function rebenta(x, y, cor, tipo, r) {
  const n = tipo === 'anel' ? 54 : tipo === 'salgueiro' ? 170 : 210, c2 = escolhe(CORES), w = tipo === 'salgueiro', an = tipo === 'anel', lento = P.length > 2600 ? .5 : 1;
  for (let i = 0; i < n * lento; i++) { const a = an ? i / n * 6.283 : rnd(6.283), dentro = !an && i % 3 === 0, s = r * 2.3 * (an ? 1 : Math.sqrt(1 - Math.pow(rnd(), 2)) * rnd(.8, 1.05) * (dentro ? .5 : 1)); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (an ? .45 : 1), g: w ? 62 : 44, k: w ? 1.7 : 2.1, t: 0, d: (w ? 2.6 : 1.7) * rnd(.7, 1.1), r: w ? 4.5 : 5.5, ras: w ? .3 : an ? 0 : .14, cor: w ? '#ffc56b' : (dentro ? c2 : cor), cint: tipo === 'crisantemo' || w }); }
  clarao(x, y, H * .62, .48, rgb(cor).map(q => q * .8 + .2), .9); Som.toca(tipo === 'salgueiro' || tipo === 'crisantemo' ? 'crepitar' : 'explosao', { v: .62, x, atraso: .1, ritmo: rnd(.88, 1.14) });
}
function desenhaFoguetes(dt) { for (const f of foguetes) { f.t += dt; const u = clamp(f.t / f.d), e = 1 - Math.pow(1 - u, 2), x = lerp(f.x0, f.x, e), y = lerp(f.y0, f.y, e); P.push({ x, y, vx: rnd(-14, 14), vy: rnd(10, 50), g: 60, k: 1, t: 0, d: rnd(.2, .5), r: 4, cor: '#ffc56b' }); if (u >= 1 && !f.ok) { f.ok = 1; rebenta(f.x, f.y, f.cor, f.tipo, f.r); if (f.fim) f.fim(f); } } for (let i = foguetes.length; i--;) if (foguetes[i].ok) foguetes.splice(i, 1); }
/* trenó a galope: x,y = centro */
function treno(x, y, w, dir = 1, rot = 0, al = 1, c = T2) { peca('treno' + (Math.floor(V.t * 14) % 8), x, y, w, rot, al, dir < 0, c); if (rnd() < .6) P.push({ x: x - dir * w * .47, y: y + w * .06 + rnd(-6, 6) * w / 400, vx: -dir * rnd(20, 90), vy: rnd(-14, 14), g: 14, k: .8, t: 0, d: rnd(.5, 1.5), r: 5 * w / 400 + 1.6, cor: '#ffd58a', cint: 1 }); }

/* ------------------------------------------------------------ interface */
let Cena = { id: '' }, Lista = [], idx = -1, Jogo = null, ativo = false, mx = W / 2, my = H / 2, sobre = null;
let tCart, tFala, tDica;
function cartao(t, p, seg = 9) { $('#cartao b').textContent = t; $('#cartao p').textContent = tq(p); $('#cartao').classList.add('v'); clearTimeout(tCart); tCart = setTimeout(() => $('#cartao').classList.remove('v'), seg * 1000); }
function fala(x, y, t, seg = 3.4) { const f = $('#fala'); f.textContent = t; const m = TOQUE ? 340 : 220; f.style.left = clamp(x, m, W - m) + 'px'; f.style.top = Math.max(TOQUE ? 190 : 110, y - 18) + 'px'; f.classList.add('v'); clearTimeout(tFala); tFala = setTimeout(() => f.classList.remove('v'), seg * 1000); }
function dica(t, seg = 6) { const d = $('#dica'); d.textContent = tq(t); d.classList.add('v'); clearTimeout(tDica); if (seg) tDica = setTimeout(() => d.classList.remove('v'), seg * 1000); }
function limpaUI() { ['#cartao', '#fala', '#dica', '#rotulo', '#hud'].forEach(q => $(q).classList.remove('v')); }
function conta() { const e = Object.keys(G.estrelas).length, s = Object.keys(G.segredos).length; $('#conta').innerHTML = `<em>★ ${e}/9 estrelas</em><em>◆ ${s}/9 segredos</em>`; [...$('#nav').children].forEach((b, i) => { b.className = (G.estrelas[Lista[i].id] ? 'g ' : '') + (i === idx ? 'a' : ''); }); }
function estrela(id = Cena.id) { if (G.estrelas[id]) return false; G.estrelas[id] = 1; guarda(); conta(); Som.toca('estrela', { v: .8 }); for (let i = 0; i < 5; i++)faisca(W / 2 + rnd(-260, 260), 170 + rnd(-40, 60), 22, '#ffd58a', 300, 130, 1.4, 9); flutua('★ Estrela ganha!', W / 2, 210, '#ffd790', 54); if (Object.keys(G.estrelas).length === 9) setTimeout(() => dica('As nove estrelas brilham! Vai ao Final: há uma surpresa à tua espera.', 12), 2600); return true; }
function segredo(t, p) { const novo = !G.segredos[Cena.id]; G.segredos[Cena.id] = 1; guarda(); conta(); cartao((novo ? '◆ Segredo: ' : '◆ ') + t, p, 10); if (novo) { Som.toca('estrela', { v: .7, ritmo: 1.19 }); faisca(300, 200, 40, '#9fe8ff', 340, 90, 1.4, 8); } return novo; }
function painel(bs) { const p = $('#painel'); p.innerHTML = ''; bs.forEach(([t, fn, c]) => { const b = document.createElement('button'); b.textContent = t; if (c) b.className = c; b.onclick = e => { e.stopPropagation(); fn(); }; p.appendChild(b); }); }
function painelCena() { const b = []; if (Cena.jogo) b.push([(G.estrelas[Cena.id] ? '★ ' : '') + Cena.jogo.nome, comecaJogo, G.estrelas[Cena.id] ? '' : 'ouro']); b.push([idx < Lista.length - 1 ? 'Continuar o filme ▸' : 'Voltar ao menu', () => idx < Lista.length - 1 ? avanca() : abreMenu(), G.estrelas[Cena.id] ? 'ouro' : '']); painel(b); }

/* ------------------------------------------------------------ minijogos */
function comecaJogo() {
  if (!Cena.jogo) return; limpaUI(); P = []; const j = Cena.jogo; Jogo = { t: 0, pontos: 0, tempo: j.tempo, alvo: j.alvo, j }; Som.toca('passagem', { v: .5 });
  $('#hudt').textContent = TOQUE && j.instrT || tq(j.instr); $('#hud').classList.add('v'); $('#ui').classList.add('jogo'); $('#hudb').style.display = j.tempo ? '' : 'none'; painel([['Desistir', () => fimJogo(false, true)]]); hud(); if (j.iniciar) j.iniciar(Jogo);
}
function hud(t) { if (Jogo) $('#hudp').textContent = t || (Jogo.alvo ? `${Jogo.pontos} / ${Jogo.alvo}` : Jogo.pontos); }
function ponto(n = 1, x, y) { if (!Jogo) return; Jogo.pontos = Math.max(0, Jogo.pontos + n); hud(); if (x !== undefined) flutua((n > 0 ? '+' : '') + n, x, y, n > 0 ? '#ffe3a6' : '#ff8d7a', 40); if (Jogo.alvo && Jogo.pontos >= Jogo.alvo) fimJogo(true); }
function fimJogo(ganhou, desiste, texto) {
  if (!Jogo) return; const j = Jogo.j, p = Jogo.pontos; Jogo = null; $('#ui').classList.remove('jogo'); if (j.limpar) j.limpar(); $('#hud').classList.remove('v');
  if (!desiste) { if (ganhou) { Som.toca('vitoria', { v: .75 }); Som.baixa(.3, 2.5); if (!estrela()) flutua('Conseguiste outra vez!', W / 2, 210, '#ffd790', 50); dica(texto || j.vitoria, 9); } else { Som.toca('errado', { v: .5 }); dica(texto || `Fizeste ${p}. Precisas de ${j.alvo}. Tenta outra vez!`, 7); } }
  painelCena();
}

/* ------------------------------------------------------------ rato, toque e teclado */
const local = e => { const r = $('#palco').getBoundingClientRect(); return girado ? [(e.clientY - r.top) / r.height * W, (r.right - e.clientX) / r.width * H] : [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
function dentro(o, x, y) { const z = o.z === undefined ? prof(o.x, o.y) : o.z, [a, b] = px(o.x, o.y, z); return o.w ? Math.abs(x - a) < o.w / 2 && Math.abs(y - b) < o.h / 2 : Math.hypot(x - a, y - b) < o.r; }
/* com o dedo ha uma folga de 28 px a volta dos pontos redondos, se nada responder no sitio exato */
const acha = (x, y, folga) => { const l = (Cena.objetos || []).filter(o => !o.se || o.se()), o = l.find(o => dentro(o, x, y)); if (o || !folga) return o; let m, d = 28; for (const o of l) if (!o.w) { const [a, b] = px(o.x, o.y, o.z === undefined ? prof(o.x, o.y) : o.z), q = Math.hypot(x - a, y - b) - o.r; if (q < d) { d = q; m = o; } } return m; };
tela.addEventListener('pointermove', e => { [mx, my] = local(e); V.rx = (mx / W * 2 - 1); V.ry = (my / H * 2 - 1); if (Cena.mover) Cena.mover(mx, my, e.buttons); if (!ativo || e.pointerType === 'touch') return; const o = Jogo ? null : acha(mx, my); if (o !== sobre) { sobre = o; const r = $('#rotulo'); tela.style.cursor = o ? 'pointer' : (Jogo && Jogo.j.cursor) || 'default'; if (o && o.nome) { const [a, b] = px(o.x, o.y, o.z === undefined ? prof(o.x, o.y) : o.z); r.textContent = o.nome; r.style.left = clamp(a, 120, W - 120) + 'px'; r.style.top = Math.max(120, b - (o.h ? o.h / 2 : o.r) - 8) + 'px'; r.classList.add('v'); } else r.classList.remove('v'); } });
tela.addEventListener('pointerdown', e => {
  [mx, my] = local(e); Som.abre(); const toque = e.pointerType === 'touch'; dedo = toque; if (!ativo) return; if (Cena.mover) Cena.mover(mx, my, 1);
  if (Jogo) { if (Jogo.j.clicar && !(toque && Jogo.j.largar)) Jogo.j.clicar(Jogo, mx, my); return; }
  const o = acha(mx, my, toque); if (o) { anel(mx, my); o.visto = true; o.ao(mx, my, o); } else if (Cena.clicar) Cena.clicar(mx, my);
});
/* levantar o dedo: acaba o traco no vidro e, nos jogos com 'largar', faz a vez do clique */
['pointerup', 'pointercancel'].forEach(n => tela.addEventListener(n, e => { if (e.pointerType !== 'touch') return; dedo = false; if (Cena.mover) Cena.mover(mx, my, 0); if (n === 'pointerup' && ativo && Jogo && Jogo.j.largar) Jogo.j.clicar(Jogo, mx, my); }));
const KON = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kon = 0, verPontos = 0;
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  kon = k === KON[kon] ? kon + 1 : (k === KON[0] ? 1 : 0); if (kon === KON.length) { kon = 0; if (ativo) { V.festaAlvo = V.festaAlvo ? 0 : 1; cartao('Modo discoteca', V.festaAlvo ? 'O Porto nunca esteve tão colorido. Repete o código para voltar ao normal.' : 'As luzes voltaram ao normal.'); Som.toca('estrela'); } return; }
  if (k === 'm') alternaSom(); else if (k === 'f') cheia(); else if (k === 'Escape') { if ($('#cinema').style.display === 'block') fechaFilme(); else if (Jogo) fimJogo(false, true); else if (ativo || idx >= 0) abreMenu(); }
  else if (ativo && k === 'h') verPontos = 3; else if (ativo && !Jogo && k === 'PageDown') avanca(); else if (ativo && !Jogo && k === 'PageUp' && idx > 0) vaiPara(idx - 1);
  else if (ativo && Jogo && k === ' ' && Jogo.j.clicar) { e.preventDefault(); Jogo.j.clicar(Jogo, mx, my); }
});
function ajusta() {
  const v = TOQUE && window.visualViewport, r = document.documentElement; let w = v ? v.width * v.scale : innerWidth, h = v ? v.height * v.scale : innerHeight; const p = $('#palco').style;
  if (v) { p.left = w / 2 + 'px'; p.top = h / 2 + 'px'; } girado = deitado && h > w; if (girado) [w, h] = [h, w];
  const s = Math.min(w / W, h / H); p.transform = `${girado ? 'rotate(90deg) ' : ''}scale(${s}) translate(-50%,-50%)`; r.classList.toggle('girado', girado); r.classList.toggle('peq', TOQUE && s < .62); r.style.setProperty('--lw', w + 'px'); r.style.setProperty('--lh', h + 'px');
} addEventListener('resize', ajusta); ajusta();
function cheia() { if (!document.documentElement.requestFullscreen) return; document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); }
function alternaSom() { Som.mudo(!G.mudo); $('#bsom').textContent = 'Som: ' + (G.mudo ? 'desligado' : 'ligado'); $('#filme').muted = G.mudo; }

/* ------------------------------------------------------------ navegacao entre cenas */
let vez = 0;
const dorme = ms => new Promise(r => setTimeout(r, ms));
function toca(src, v) { return new Promise(ok => { const e = $('#troco'); let f = false; const fim = () => { if (f) return; f = true; $('#ui').classList.remove('video', 'espera'); $('#saltar').style.display = 'none'; e.onended = e.onerror = null; ok(); }; e.onended = fim; e.onerror = fim; $('#saltar').onclick = () => { e.pause(); fim(); }; e.src = src; e.currentTime = 0; const es = setTimeout(() => { if (!f && v === vez) { $('#ui').classList.add('espera'); $('#saltar').style.display = 'block'; } }, 700); e.play().then(() => { clearTimeout(es); $('#ui').classList.remove('espera'); if (f || v !== vez) return; e.style.opacity = 1; $('#ui').classList.add('video'); $('#saltar').style.display = 'block'; }).catch(fim); }); }
async function vaiPara(i, comVideo = false) {
  const v = ++vez, c = Lista[i]; if (Jogo) fimJogo(false, true); if (Cena.sair) Cena.sair(); ativo = false; limpaUI(); painel([]); $('#postal').style.display = 'none'; sobre = null; tela.style.cursor = 'default';
  idx = i; $('#nome').textContent = c.nome; conta(); const pronto = preparaCamada(c.id).catch(e => { console.error(e); return null; }); Som.musica(true); Som.ambiente(c.som);
  if (comVideo && c.antes) await toca(c.antes, v); else { $('#escuro').style.opacity = 1; await dorme(450); }
  if (v !== vez) return; const ok = await pronto; if (v !== vez) return; if (!ok) { abreMenu(); $('#bjogo small').textContent = 'Não consegui carregar a cena. Vê a ligação à Internet e tenta outra vez.'; return; } entra(c); $('#troco').style.opacity = 0; $('#escuro').style.opacity = 0; await dorme(550); if (v !== vez) return; $('#troco').pause();
}
function entra(c) {
  if (FONE) liberta([c.id, Lista[0].id]); Cena = c; P = []; flut = []; foguetes.length = 0; aneis.length = 0; V.claros = []; V.focos = []; V.trocas.forEach(t => t.a = 0); V.zoom = 1.001; V.ax = V.ay = 0; V.nev = null; V.tnev = null; V.luz = 1; V.arvM = 0; V.onda = -9; V.brilho = 1; V.amp = c.amp || 15; V.foco = c.foco === undefined ? .35 : c.foco; V.lim = c.lim || 0; ativo = true; verPontos = 2.6;
  (c.objetos || []).forEach(o => o.visto = false); if (c.entrar) c.entrar(); painelCena(); if (c.dica) dica(c.dica, 8);
}
/* 'continuar' toca o fim deste plano e o inicio do seguinte (um so video); saltar no mapa de cenas passa por preto */
function avanca() { idx >= Lista.length - 1 ? abreMenu() : vaiPara(idx + 1, true); }
function abreMenu() { ++vez; if (Jogo) fimJogo(false, true); if (Cena.sair) Cena.sair(); ativo = false; idx = -1; limpaUI(); painel([]); $('#postal').style.display = 'none'; $('#troco').pause(); $('#troco').style.opacity = 0; $('#escuro').style.opacity = 0; $('#ui').style.opacity = 0; const m = $('#menu'); m.style.display = 'flex'; requestAnimationFrame(() => m.style.opacity = 1); fundoMenu(); Som.musica(true); Som.ambiente('vento'); }
function fundoMenu() { const c = Lista[0]; preparaCamada(c.id).then(() => { if (idx === -1) { entra(Object.assign({}, c, { entrar: null, dica: '', objetos: [], jogo: null, clicar: null, sair: null, quadro: null })); ativo = false; painel([]); limpaUI(); } }); }
function fechaMenu() { const m = $('#menu'); m.style.opacity = 0; $('#ui').style.opacity = 1; setTimeout(() => m.style.display = 'none', 600); }
function abreFilme() { Som.abre(); Som.musica(false); Som.ambiente(''); const f = $('#filme'); $('#cinema').style.display = 'block'; f.src = window.FILME || 'video/filme.mp4'; f.controls = true; f.muted = G.mudo; f.currentTime = 0; f.play().catch(() => { }); f.onended = fechaFilme; }
function fechaFilme() { $('#filme').pause(); $('#cinema').style.display = 'none'; Som.musica(true); Som.ambiente('vento'); }

/* ------------------------------------------------------------ ciclo */
let ant = 0, tErro = 0;
function passo(dt) {
  if (TOQUE && !dedo && !Jogo) { V.rx = .6 * Math.sin(V.t * .23); V.ry = .35 * Math.sin(V.t * .31); }   /* sem rato, a camara balanca devagar */
  V.t += dt; const k = 1 - Math.exp(-dt * 4.2), par = calmo ? .25 : 1; V.ax += (V.rx * par - V.ax) * k; V.ay += (V.ry * par - V.ay) * k; V.zoom += (1.03 - V.zoom) * k * .3; V.festa += ((V.festaAlvo || 0) - V.festa) * k; V.claros.forEach(c => c.t += dt); V.claros = V.claros.filter(c => c.t < c.dur);
  T2.clearRect(0, 0, W, H); if (!Cena.id) return;
  if (Cena.quadro) Cena.quadro(dt); if (Jogo) { Jogo.t += dt; if (Jogo.tempo) { $('#hudb i').style.transform = `scaleX(${clamp(1 - Jogo.t / Jogo.tempo)})`; if (Jogo.t > Jogo.tempo) { const J = Jogo; fimJogo(J.alvo ? J.pontos >= J.alvo : true); } } if (Jogo && Jogo.j.quadro) Jogo.j.quadro(Jogo, dt); }
  desenhaFoguetes(dt); particulas(dt); neve(dt, Cena.neve === undefined ? 420 : Cena.neve, 0, Cena.zneve || 1); desenhaAneis(dt); desenhaFlut(dt);
  if (ativo && !Jogo && Cena.objetos) { verPontos -= dt; for (const o of Cena.objetos) { if (o.se && !o.se()) continue; const s = verPontos > 0 ? clamp(verPontos) : (!o.visto && !o.oculto ? .30 : 0); if (!s || o.oculto) continue; const [a, b] = px(o.x, o.y, o.z === undefined ? prof(o.x, o.y) : o.z), q = 7 + 2.5 * Math.sin(V.t * 3 + o.x); T2.globalAlpha = s; T2.strokeStyle = '#ffe3b0'; T2.lineWidth = 2; T2.beginPath(); T2.arc(a, b, q + 5, 0, 6.283); T2.stroke(); T2.fillStyle = '#ffd58a'; T2.beginPath(); T2.arc(a, b, q * .45, 0, 6.283); T2.fill(); T2.globalAlpha = 1; } }
  desenhaGL();
}
/* telemovel lento: se a media passar de 30 ms por imagem durante 2 a 3 s, a cena desenha-se mais pequena (ate metade) */
let qual = QR, somaT = 0, nT = 0;
function afina(ms) { if (!TOQUE || !ativo || qual <= .5 || ms > 400) return; somaT += ms; if (++nT < 80) return; const m = somaT / nT; somaT = nT = 0; if (m > 30) { qual = Math.max(.5, qual - .17); const g = $('#gl'); g.width = Math.round(W * qual); g.height = Math.round(H * qual); } }
function ciclo(t) { requestAnimationFrame(ciclo); afina(t - ant); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; if (parado || $('#cinema').style.display === 'block') return; try { passo(dt); } catch (e) { if (!tErro++) console.error(e); } }
