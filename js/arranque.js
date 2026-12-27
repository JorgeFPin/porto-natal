'use strict';
/* carrega dados (cenas, pecas e sons embutidos em .js para funcionar com duplo clique, sem servidor) e abre o menu */
(async () => {
  const barra = $('#carga b');
  try {
    /* na web abre com a primeira cena e o resto vem a seguir, por ordem */
    const tudo = ['dados/pecas.js', 'dados/abertura.js', 'dados/sons.js', ...Lista.slice(1).map(c => `dados/${c.id}.js`)], fs = window.WEB ? tudo.slice(0, 2) : tudo; let n = 0; await Promise.all(fs.map(f => junta(f).then(() => barra.style.width = (++n / fs.length * 80) + '%')));
    await Promise.all(Object.entries(DADOS.pecas).map(async ([k, v]) => Peca[k] = await carregaImg(v))); if (!preparaGL()) throw Error('Este navegador não tem WebGL ativo. Experimenta o Edge ou o Chrome.');
    const nav = $('#nav'); Lista.forEach((c, i) => { const b = document.createElement('button'); b.textContent = '★'; b.title = c.nome; b.setAttribute('aria-label', c.nome); b.onclick = () => { if (i !== idx) vaiPara(i); }; nav.appendChild(b); });
    $('#ui').style.opacity = 0; await preparaCamada(Lista[0].id); barra.style.width = '100%'; conta(); fundoMenu();
    $('#bjogo').onclick = () => { Som.abre(); fechaMenu(); vaiPara(0, true); }; $('#bfilme').onclick = abreFilme; $('#fecha').onclick = fechaFilme; $('#bcheia').onclick = cheia; $('#bsom').onclick = () => { Som.abre(); alternaSom(); }; $('#bsom').textContent = 'Som: ' + (G.mudo ? 'desligado' : 'ligado');
    $('#blimpa').onclick = e => { const b = e.target; if (b.dataset.c) { G.estrelas = {}; G.segredos = {}; guarda(); conta(); b.textContent = 'Progresso apagado'; delete b.dataset.c; setTimeout(() => b.textContent = 'Recomeçar do zero', 1800); } else { b.dataset.c = 1; b.textContent = tq('Apagar estrelas? Clica outra vez'); setTimeout(() => { if (b.dataset.c) { delete b.dataset.c; b.textContent = 'Recomeçar do zero'; } }, 3500); } };
    addEventListener('pointerdown', () => { Som.abre(); if (idx === -1 && $('#cinema').style.display !== 'block') { Som.musica(true); Som.ambiente('vento'); } }, { once: true });
    const c = $('#carga'); c.style.opacity = 0; setTimeout(() => c.remove(), 700); requestAnimationFrame(ciclo); (async () => { for (const f of tudo) await junta(f).catch(() => { }); })();
  } catch (e) { console.error(e); $('#carga').innerHTML = `<p style="max-width:640px;text-align:center;line-height:1.5">Não consegui abrir o postal.<br>${e.message}</p>`; }
})();
