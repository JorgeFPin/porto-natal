'use strict';
/* So na versao web: telemovel ao alto, ecra inteiro, pausa ao sair e postal por toque. Carrega depois de motor.js e cenas.js. */
(() => {
  const raiz = document.documentElement, ret = $('#retrato'), alto = () => innerHeight > innerWidth; let quer = false;      /* quer: escolheu a versao interativa e falta virar */
  if (!raiz.requestFullscreen) raiz.classList.add('sem-ecra');
  const veRetrato = () => {
    const mostra = FONE && alto() && !deitado; ret.classList.toggle('v', mostra); ret.classList.toggle('pede', mostra && (quer || idx >= 0)); parado = mostra;
    if (!mostra && quer) { quer = false; if (idx < 0) $('#bjogo').click(); }
  };
  const deita = async () => { try { if (!document.fullscreenElement) await raiz.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) { } };   /* Android; no iPhone vira-se a mao */
  ['resize', 'orientationchange'].forEach(n => addEventListener(n, () => { ajusta(); veRetrato(); setTimeout(() => { ajusta(); veRetrato(); }, 350); }));
  if (window.visualViewport) visualViewport.addEventListener('resize', ajusta);
  $('#rfilme').onclick = () => $('#bfilme').click();
  $('#rjogo').onclick = () => { Som.abre(); quer = true; veRetrato(); if (raiz.requestFullscreen) deita(); };
  $('#rpreso').onclick = () => { deitado = true; ajusta(); veRetrato(); };
  $('#rmenu').onclick = () => { quer = false; if (idx >= 0) abreMenu(); veRetrato(); };
  $('#bjogo').addEventListener('click', () => { if (FONE && raiz.requestFullscreen && !deitado) deita(); });

  /* ao mudar de aplicacao ou bloquear o telemovel, cala-se tudo */
  document.addEventListener('visibilitychange', () => { const f = $('#filme'); if (document.hidden) { if (Som.ctx) Som.ctx.suspend(); f.pause(); } else if (Som.ctx) Som.ctx.resume(); });
  addEventListener('touchend', () => { if (Som.ctx && Som.ctx.state !== 'running') Som.ctx.resume(); }, { passive: true });
  $('#gl').addEventListener('webglcontextlost', e => e.preventDefault()); $('#gl').addEventListener('webglcontextrestored', () => location.reload());

  /* a dica sobe quando os botoes ocupam duas filas */
  const pn = painel; painel = function (b) { pn(b); requestAnimationFrame(() => $('#ui').style.setProperty('--painel', Math.max(86, $('#painel').offsetHeight) + 'px')); };

  const cj = comecaJogo; comecaJogo = function () { $('#ui').dataset.cena = Cena.id; cj(); };
  if (!TOQUE) return;
  /* postal: o teclado taparia o ecra deitado, por isso escreve-se numa caixa do sistema; a imagem vai pela partilha do telemovel */
  const ap = abrePostal; abrePostal = async function () {
    await ap(); const m = $('#pmsg'), n = $('#pnome'); if (!m) return;
    [[m, 'Mensagem do postal', 190], [n, 'Assinatura', 42]].forEach(([e, t, k]) => { e.readOnly = true; e.onclick = () => { e.blur(); const v = prompt(t, e.value); if (v !== null) { e.value = v.slice(0, k); e.dispatchEvent(new Event('input')); } }; });
    const g = $('#pguarda'), baixa = g.onclick; g.textContent = 'Guardar ou enviar';
    g.onclick = () => $('#cpostal').toBlob(b => { const f = new File([b], 'Postal do Porto - Natal 2026.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') baixa(); }); else baixa(); }, 'image/jpeg', .92);
  };
  veRetrato();
})();
