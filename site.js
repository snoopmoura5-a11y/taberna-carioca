{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
/* pedido do dono: todo cliente vê o site em movimento, mesmo com economia de bateria. Quem preferir parado usa o botão no fim da página */
let calmo = false; try { calmo = localStorage.getItem('taberna-parado') === '1'; } catch {}
document.documentElement.classList.toggle('calmo', calmo);
const real = v => v == null ? 'Preço a confirmar' : 'R$ ' + v.toFixed(2).replace('.', ',');
const zap = m => 'https://wa.me/' + (CASA.ddd ? '55' + CASA.ddd + CASA.fone : '') + '?text=' + encodeURIComponent(m);
$$('[data-z]').forEach(a => { a.href = zap(a.dataset.z); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- abertura ---------- */
const ab = $('#abertura'), fi = $('#filme'), pt = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'm' : 'd';
let fechou = false, comSom = false;
$('#final').src = `i/capa-${pt}.webp`;
function fecha(rapido) {
  if (fechou) return; fechou = true;
  ab.classList.add('fim', 'parou'); if (!rapido) ab.classList.add('treme');
  document.body.classList.add('pronto');
  setTimeout(depois, rapido ? 0 : 500);
}
const FECHO = 2.24;                       // instante em que o pão de cima encosta
const olha = () => { if (fi.currentTime >= FECHO || fi.ended) { ab.classList.add('fim', 'treme'); document.body.classList.add('pronto'); } else if (!fi.ended) requestAnimationFrame(olha); };
function toca() {
  if (toca.ja) return; toca.ja = 1;
  let quieto = false; try { quieto = localStorage.getItem('taberna-mudo') === '1'; } catch {}
  fi.muted = quieto; fi.volume = 1;
  const ok = () => requestAnimationFrame(olha);
  fi.play().then(() => { comSom = true; ok(); }).catch(() => { fi.muted = true; fi.play().then(ok).catch(e => e.name === 'NotAllowedError' ? caiFoto() : fecha(true)); });
}
/* celular que não deixa vídeo tocar sozinho: a mesma queda em imagem animada */
function caiFoto() {
  if (fechou || caiFoto.ja) return; caiFoto.ja = 1;
  const g = new Image(); g.id = 'queda-foto'; g.alt = ''; g.onerror = () => fecha(true);
  g.onload = () => { if (fechou) return; fi.after(g); setTimeout(() => { ab.classList.add('fim', 'treme'); document.body.classList.add('pronto'); }, FECHO * 1000); setTimeout(() => { fecha(); setTimeout(() => g.remove(), 300); }, 3000); };
  g.src = `i/queda-${pt}.webp`;
}
if (calmo) fecha(true);
else {
  fi.addEventListener('canplaythrough', toca, { once: true });
  fi.addEventListener('ended', () => fecha());
  fi.addEventListener('error', () => fecha(true));
  fi.src = `v/queda-${pt}.mp4`; fi.load();
  setTimeout(toca, 1500);                                  // aparelhos que só carregam ao tocar
  setTimeout(() => { if (fi.currentTime === 0 && !caiFoto.ja) fecha(true); }, 9000); // internet ruim: não prende ninguém
}
/* ---------- som dos hambúrgueres caindo ---------- */
if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch {}
let mesa = null; const sons = {};
function ligaMesa() {                      // só funciona a partir de um toque
  if (mesa) { if (mesa.state !== 'running') mesa.resume().catch(() => {}); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  mesa = new A(); mesa.resume().catch(() => {});
  ['tum1', 'tum2', 'cai'].forEach(n => { sons[n] = fetch(`v/${n}.mp3`).then(r => r.arrayBuffer()).then(b => new Promise((o, e) => mesa.decodeAudioData(b, o, e))); sons[n].catch(() => {}); });
}
function som(n, vol = 1, tom = 1, ini = 0) {
  if (mudo || !mesa || !sons[n]) return; const t = performance.now();
  sons[n].then(b => {
    if (performance.now() - t > 400) return;
    const s = mesa.createBufferSource(), g = mesa.createGain(); s.buffer = b; s.playbackRate.value = tom; g.gain.value = vol;
    s.connect(g).connect(mesa.destination); s.start(0, ini); (window.tocados ||= []).push(n);
  }).catch(() => {});
}
['pointerup', 'click', 'keydown'].forEach(e => addEventListener(e, ligaMesa, true));
/* vento do giro: feito na hora, sem arquivo */
function vento(f) {
  if (!mesa || mesa.state !== 'running' || mudo) return; const t = mesa.currentTime, d = .7, b = mesa.createBuffer(1, mesa.sampleRate * d, mesa.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  const s = mesa.createBufferSource(), q = mesa.createBiquadFilter(), g = mesa.createGain(); s.buffer = b; q.type = 'bandpass'; q.Q.value = 1.1; q.frequency.setValueAtTime(180, t); q.frequency.exponentialRampToValueAtTime(900, t + .2); q.frequency.exponentialRampToValueAtTime(140, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34 * Math.min(1, f), t + .16); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(mesa.destination); s.start(); (window.tocados ||= []).push('vento');
}
/* som de brasa enquanto o hambúrguer da capa gira */
let mudo = false, brasa = null; try { mudo = localStorage.getItem('taberna-mudo') === '1'; } catch {}
const naCapa = () => capa.vista && !document.hidden && !document.querySelector('dialog[open]') && ab.classList.contains('parou');
function clima() {
  const toca = naCapa() && !mudo && !calmo && mesa?.state === 'running';
  if (toca && !brasa) {
    const g = mesa.createGain(); g.gain.value = 0; g.connect(mesa.destination); brasa = { g };
    const eu = brasa; (sons.brasa ||= fetch('v/brasa.mp3').then(r => r.arrayBuffer()).then(b => new Promise((o, e) => mesa.decodeAudioData(b, o, e)))).then(b => { if (brasa !== eu) return; const s = eu.s = mesa.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .05; s.loopEnd = b.duration - .05; s.connect(g); s.start(); g.gain.linearRampToValueAtTime(.0001, mesa.currentTime); g.gain.linearRampToValueAtTime(.55, mesa.currentTime + 1.2); }).catch(() => { delete sons.brasa; brasa = null; });
  } else if (!toca && brasa) { const b = brasa; brasa = null; b.g.gain.cancelScheduledValues(mesa.currentTime); b.g.gain.setTargetAtTime(0, mesa.currentTime, .15); setTimeout(() => { try { b.s?.stop(); } catch {} b.g.disconnect(); }, 800); }
}
/* depois que cai, o hambúrguer da capa fica girando; dá para girar com o dedo também */
const capa = { im: $('#final'), vista: true, ativa: naCapa, acorda() {}, zera() {} };
const mexeCapa = () => { if (naCapa()) capa.acorda(); clima(); };
new MutationObserver(mexeCapa).observe(ab, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', mexeCapa);
['pointerup', 'click', 'keydown'].forEach(e => addEventListener(e, () => setTimeout(mexeCapa, 120)));
$$('dialog').forEach(d => d.addEventListener('close', () => setTimeout(mexeCapa, 60)));
if (window.IntersectionObserver) new IntersectionObserver(e => { capa.vista = e[e.length - 1].intersectionRatio > .25; mexeCapa(); }, { threshold: [0, .25, .5] }).observe(ab);
setTimeout(() => gira(ab, `capa-${pt}`, capa), 900);
const bs = $('#som'), poeSom = () => { bs.setAttribute('aria-pressed', !mudo); bs.setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som'); bs.classList.toggle('mudo', mudo); };
poeSom(); bs.addEventListener('click', () => { mudo = !mudo; try { mudo ? localStorage.setItem('taberna-mudo', '1') : localStorage.removeItem('taberna-mudo'); } catch {} if (mudo) sq.pause(); poeSom(); clima(); });
/* som da capa: se o navegador não deixou tocar sozinho, entra no primeiro toque; tocar na capa faz o hambúrguer cair de novo, com som */
const sq = new Audio(); sq.preload = 'auto'; let caindo = false;
const somDaQueda = t => { fi.muted = true; if (mudo) return Promise.resolve(); sq.volume = 1; try { sq.currentTime = t; } catch {} return sq.play().then(() => { comSom = true; if (Math.abs(sq.currentTime - fi.currentTime) > .12) sq.currentTime = fi.currentTime; }).catch(() => {}); };
function deNovo() {
  if (caindo) return; caindo = true; capa.zera(); ab.classList.remove('parou', 'treme'); fi.muted = true; fi.currentTime = 0;
  somDaQueda(0); fi.play().then(() => requestAnimationFrame(olha)).catch(() => { ab.classList.add('parou'); caindo = false; });
}
fi.addEventListener('ended', () => { ab.classList.add('parou'); caindo = false; });
fi.addEventListener('playing', () => { if (fechou && !caindo && fi.currentTime < 1) { caindo = true; ab.classList.remove('parou', 'treme'); } }); // vídeo que só chegou depois (internet lenta)
ab.addEventListener('click', e => {
  if (calmo || e.target.closest('a,button')) return;
  if (capa.puxou) { capa.puxou = false; return; }
  if (fechou) { if (!comSom && !mudo) deNovo(); } else if (!comSom && !fi.paused) somDaQueda(fi.currentTime);
});

/* ---------- tudo que só carrega depois da abertura ---------- */
function depois() {
  if (!calmo) sq.src = 'v/queda.mp3';
  $$('img[data-src]').forEach(i => { i.decoding = 'async'; i.src = i.dataset.src; });
  $$('.cena').forEach(fogo);
  if (!calmo) faiscas();
  camadas(); pinta();
  if (!navigator.connection?.saveData) setTimeout(() => { try { mesaGiro ||= montaGiro(); } catch {} Object.keys(GIRO).filter(n => !/^capa/.test(n)).reduce((p, n) => p.then(() => Promise.all(['', '-luz', '-mas'].map(x => fotoGiro(`gira/${n}${x}.webp`)))).catch(() => {}), Promise.resolve()); }, 3500); // deixa o giro pronto antes do toque
}
/* o fogo nunca fica parado: se o aparelho não deixar o vídeo tocar (economia de bateria, por exemplo), entra a versão em imagem animada */
function fogo(c) {
  c.poster = c.dataset.capa; if (calmo) return;
  let visto = false, trocou = false, conta = 0;
  const troca = () => { if (trocou) return; trocou = true; const g = new Image(); g.alt = c.getAttribute('aria-label'); g.className = 'cena'; g.onload = () => { c.pause(); c.replaceWith(g); }; g.onerror = () => { trocou = false; }; g.src = c.dataset.anima; };
  const toca = () => {
    if (!visto || trocou || !c.src) return; c.muted = true;
    c.play().catch(e => { if (e.name === 'NotAllowedError') troca(); });
    clearTimeout(conta); const t = c.currentTime; conta = setTimeout(() => { if (visto && c.currentTime === t) troca(); }, 2500);
  };
  const carrega = () => { if (!c.src) { c.preload = 'auto'; c.src = c.dataset.src; } };
  c.addEventListener('loadeddata', toca);
  c.addEventListener('error', troca);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) toca(); });
  addEventListener('pageshow', toca);
  new IntersectionObserver(e => { visto = e[e.length - 1].isIntersecting; if (visto) { carrega(); toca(); } else { clearTimeout(conta); c.pause(); } }, { rootMargin: '80px' }).observe(c);
  setTimeout(carrega, 600);
}
/* faíscas leves */
function faiscas() {
  const cv = $('#faiscas'), x = cv.getContext('2d'); let W, H, vis = true, p = [];
  const med = () => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }; med(); addEventListener('resize', med);
  const nova = (y) => ({ x: Math.random() * W, y: y ?? H + 5, v: 25 + Math.random() * 60, r: .7 + Math.random() * 1.7, f: Math.random() * 6, a: .4 + Math.random() * .6 });
  p = Array.from({ length: Math.min(34, W / 20) }, () => nova(Math.random() * H));
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) { u = 0; requestAnimationFrame(q); } }).observe(cv);
  let u = 0;
  const q = t => { if (!vis) return; const d = Math.min(.05, (t - u) / 1000 || 0); u = t; x.clearRect(0, 0, W, H);
    p.forEach((o, i) => { o.y -= o.v * d; o.x += Math.sin(t / 700 + o.f) * 14 * d; if (o.y < H * .1) p[i] = nova(); x.globalAlpha = o.a * Math.min(1, o.y / H) * (.6 + .4 * Math.sin(t / 130 + o.f)); x.fillStyle = o.r > 1.6 ? '#ffc169' : '#ff7a33'; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 7); x.fill(); });
    requestAnimationFrame(q); };
}
/* ---------- protagonista: cada ingrediente é uma foto que flutua ---------- */
const PECA = ['base', 'carne', 'queijo', 'bacon', 'tomate', 'cebola', 'alface', 'molho', 'topo'], LARG = [449, 427, 436, 511, 414, 370, 550, 390, 447];
const NOME = ['Base do pão', 'Carne na brasa', 'Cheddar', 'Bacon', 'Tomate', 'Cebola roxa', 'Alface', 'Molho', 'Pão com gergelim'];
const c3 = $('#cena3'), pil = $('#pilha'), fotos = PECA.map((n, i) => { const f = new Image(); f.alt = ''; f.decoding = 'async'; f.style.cssText = `left:${CAMADA[i].x / 6.4}%;top:${CAMADA[i].y / 11.52}%;width:${LARG[i] / 6.4}%`; pil.append(f); return f; });
$('#cena3').insertAdjacentHTML('beforeend', NOME.map((n, i) => `<b class="${i % 2 ? 'd' : 'e'}" style="top:${(CAMADA[i].alt * 100).toFixed(1)}%">${n}</b>`).join(''));
/* um toque abre, outro fecha: a placa de vídeo do aparelho faz o movimento sozinha */
let aberto = calmo, visto = false;
function desenha() {
  const k = c3.offsetHeight / 1152;
  fotos.forEach((f, i) => {
    f.style.transitionDelay = (aberto ? 8 - i : i) * 9 + 'ms';
    f.style.transform = `translate3d(0,${aberto ? 0 : ((CAMADA[i].fecha - 205) * k).toFixed(1)}px,0)`;
  });
  c3.classList.toggle('aberto', aberto); pil.setAttribute('aria-expanded', aberto);
}
function vira() { aberto = !aberto; desenha(); }
c3.addEventListener('click', vira);
pil.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira(); } });
/* medidas guardadas: rolar a página não precisa medir nada de novo */
const M = {};
function mede() {
  const y = scrollY, s = $('#prota'), f = $('#fim').getBoundingClientRect();
  M.H = innerHeight;
  M.p0 = s.getBoundingClientRect().top + y; M.ph = s.offsetHeight; M.f0 = f.top + y; if (c3.offsetHeight !== M.c) { M.c = c3.offsetHeight; desenha(); } ag();
}
const rola = () => {
  const y = scrollY, H = M.H; if (H === undefined) return;
  const perto = y > M.p0 - H && y < M.p0 + M.ph;
  if (perto !== visto) { visto = perto; $('#prota').classList.toggle('perto', perto); }
  const ft = M.f0 - y;
  if (!calmo && ft < H) $('#rolo').style.transform = `translate3d(0,${(Math.max(0, ft / H) * 150).toFixed(1)}px,0)`;
  $('#pedir').classList.toggle('off', !pedido.length && (y < H * .7 || ft < H * .45));
};
let pede = 0; const ag = () => { if (!pede) pede = requestAnimationFrame(() => { pede = 0; rola(); }); };
addEventListener('scroll', ag, { passive: true }); addEventListener('resize', mede);
if (window.ResizeObserver) new ResizeObserver(mede).observe(document.body);
function camadas() { PECA.forEach((n, i) => { fotos[i].src = `peca/${n}.webp`; fotos[i].decode?.().catch(() => {}); }); mede(); }

/* ---------- cardápio ---------- */
const ABAS = [['Tradicionais', TRAD], ['Linha Taberna', LINHA], ['Combos', COMBOS], ['Adicionais', ADIC], ['Bebidas', BEB], ['Sobremesas', []], ['Batata frita', BATATA]];
let aba = 1, podeFoto = false;
/* pedido: cada linha é { k, n, p, ex: [[nome, preço, quantidade]], q } */
let pedido = []; try { pedido = JSON.parse(sessionStorage.getItem('pedido')) || []; } catch {}
const MAX = 20;
const qt = (id, q, nome, min = 0) => `<span class="qt" data-id="${id}" role="group" aria-label="Quantidade de ${nome}"><button type="button" data-d="-1" aria-label="Menos ${nome}"${q <= min ? ' disabled' : ''}>−</button><output>${q}</output><button type="button" data-d="1" aria-label="Mais ${nome}"${q >= MAX ? ' disabled' : ''}>+</button></span>`;
const poeQt = (el, q, min = 0) => { el.children[1].textContent = q; el.children[0].disabled = q <= min; el.children[2].disabled = q >= MAX; };
const cada = l => l.p + l.ex.reduce((a, x) => a + x[1] * x[2], 0);
const somaTudo = () => pedido.reduce((a, l) => a + cada(l) * l.q, 0);
const tem = k => pedido.find(l => l.k === k)?.q || 0;
/* cartaz: conta o lanche puro e o mesmo lanche com adicionais */
const chave = (n, ex = []) => n + '|' + aba + JSON.stringify(ex);
const doLanche = n => pedido.filter(l => l.k.startsWith(n + '|' + aba + '['));
const temLanche = n => doLanche(n).reduce((a, l) => a + l.q, 0);
const atualiza = () => $$('#lista .qt').forEach(g => { const n = ABAS[aba][1][g.dataset.id][0]; poeQt(g, aba < 3 ? temLanche(n) : tem(n)); });
function muda(l, d) {
  const a = pedido.find(x => x.k === l.k);
  if (a) a.q = Math.min(MAX, a.q + d); else if (d > 0) pedido.push({ ...l, q: Math.min(MAX, d) });
  pedido = pedido.filter(x => x.q > 0); guarda();
}
const falta = () => pedido.some(l => l.p == null), val = l => l.p == null ? 'preço a confirmar' : real(cada(l) * l.q);
function guarda() {
  try { sessionStorage.setItem('pedido', JSON.stringify(pedido)); } catch {}
  const n = pedido.reduce((a, l) => a + l.q, 0);
  $('#pedir').textContent = n ? `Meu pedido (${n}) ${real(somaTudo())}` : 'Pedir agora'; ag();
}
const fotinha = f => `<img class="mini" src="b/${f}.webp" alt="" width="112" height="112" loading="lazy" decoding="async">`;
const vem = i => VEM[i] ? `<div class="vem" aria-hidden="true">${VEM[i].map(fotinha).join('')}</div>` : '';
const lista = v => `<ul class="lis">${v.map(([n, p, f], i) => `<li>${f ? fotinha(f) : ''}<span class="nm">${n}</span><b${p == null ? ' class="np"' : ''}>${real(p)}</b>${qt(i, tem(n), n)}</li>`).join('')}</ul>`;
$('.abas').innerHTML = ABAS.map(([n], i) => `<button role="tab" id="aba${i}" aria-controls="lista"${i === 5 && !ABAS[5][1].length ? ' hidden' : ''}${i > 2 ? ` style="order:${i === 6 ? 1 : 2}"` : ''}>${n}</button>`).join('');
const tam = n => { const m = Math.max(...n.split(/[ ]/).map(w => w.length)); return `--fs:clamp(30px,min(${(98 / m).toFixed(1)}vw,14vw),${Math.min(84, 520 / m).toFixed(0)}px)`; };
/* os cartazes caem um por um quando aparecem na tela */
let olho = null;
function cartazes() {
  if (olho) olho.disconnect(); if (calmo || !window.IntersectionObserver) return;
  const v = $$('#lista .cz'); v.forEach(c => c.classList.add('espera'));
  olho = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
    olho.unobserve(e.target);
    setTimeout(() => {
      if (!e.target.isConnected) return; e.target.classList.replace('espera', 'cai');
      setTimeout(() => som(i % 2 ? 'tum2' : 'tum1', .6, .9 + i * .05), 270);
    }, i * 150);
  }), { threshold: .3 });
  v.forEach(c => olho.observe(c));
}
function mostra() {
  $$('.abas button').forEach((b, i) => { b.setAttribute('aria-selected', i === aba); b.tabIndex = i === aba ? 0 : -1; });
  $('#lista').setAttribute('aria-labelledby', 'aba' + aba);
  const v = ABAS[aba][1];
  $('#lista').innerHTML = aba < 3
    ? `<div class="car">${v.map(([n, p, i, f, e], k) => `<div class="cx"><button class="cz${e ? ' v' : ''}" data-k="${k}" style="${tam(n)}"><img alt="" decoding="async" ${podeFoto ? 'src' : 'data-f'}="i/${i}.webp"><h3>${n}</h3>${vem(i).replace(/div/g, 'u')}<i>${f}</i><span>${real(p)}</span></button>${qt(k, temLanche(n), n)}</div>`).join('')}</div>` + (aba === 2 ? `<p class="nota" style="font-size:18px;color:inherit">Monte seu combo: qualquer burger com batata e refri por mais ${real(MAIS_COMBO)}.</p>` : '')
    : aba === 6 ? `<div class="beb"><img alt="Porção de batata frita" ${podeFoto ? 'src' : 'data-f'}="i/batata.webp"><div>${lista(v)}<p class="nota" style="font-size:18px;color:inherit">A batata também já vem nos combos.</p></div></div>`
    : aba === 3 ? lista(v)
    : aba === 4 ? `<div class="beb"><img alt="Copo de refrigerante gelado" ${podeFoto ? 'src' : 'data-f'}="i/copo.webp">${lista(v)}</div>`
    : `<ul class="lis"><li>[COLOCAR sobremesas]<b>[COLOCAR preço]</b></li></ul>`;
  if (aba < 3) cartazes();
}
const pinta = () => { podeFoto = true; $$('img[data-f]').forEach(i => { i.src = i.dataset.f; }); };
$('.abas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; aba = +b.id.slice(3); mostra(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
$('.abas').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; do aba = (aba + d + ABAS.length) % ABAS.length; while ($('#aba' + aba).hidden); mostra(); $('#aba' + aba).focus(); });
const dl = $('#det'), dp = $('#ped');
$('#lista').addEventListener('click', e => {
  const m = e.target.closest('.qt button');
  if (m) { const g = m.parentNode, [n, p] = ABAS[aba][1][g.dataset.id]; 
    if (aba < 3) {
      if (temLanche(n) >= MAX && +m.dataset.d > 0) return;
      const puro = chave(n), l = +m.dataset.d > 0 ? { k: puro, n, p, ex: [] } : pedido.find(x => x.k === puro) || doLanche(n).pop(); if (l) muda(l, +m.dataset.d);
    } else muda({ k: n, n, p, ex: [] }, +m.dataset.d);
    atualiza(); return;
  }
  const b = e.target.closest('.cz'); if (!b) return;
  const [n, p, i, f] = ABAS[aba][1][b.dataset.k], op = /combo/i.test(n) ? ADIC : [['Virar combo, com batata e refri', MAIS_COMBO], ...ADIC];
  const q = op.map(() => 0); let un = 1;
  /* do seu jeito: com ou sem cada ingrediente. Lanche sem ingredientes no cardápio começa sem nada marcado, e vai no pedido só o que a pessoa escolher */
  const combo = /combo/i.test(n), sabe = !!ING[n], iP = op.findIndex(o => /batata frita/i.test(o[0])), iC = op.findIndex(o => o[1] === MAIS_COMBO);
  const jeito = [...(sabe ? TIRA.filter(t => ING[n].includes(t)) : TIRA_GERAL), 'batata'], esc = jeito.map(t => sabe || (combo && t === 'batata') ? 1 : null);
  const temB = () => combo ? esc[jeito.length - 1] : +!!(q[iP] || q[iC] && iC >= 0);
  const pref = () => jeito.map((t, k) => t === 'batata' && !combo ? '' : esc[k] === 0 ? 'sem ' + t : esc[k] === 1 && !sabe && t !== 'batata' ? 'com ' + t : '').filter(Boolean);
  const poeJeito = () => dl.querySelectorAll('.cs').forEach(g => { const k = +g.dataset.j, v = jeito[k] === 'batata' ? temB() : esc[k]; [...g.children].forEach(b => b.setAttribute('aria-pressed', v === +b.dataset.v)); });
  const poeOp = k => { const g = dl.querySelector(`.ln .qt[data-id="${k}"]`); if (g) { poeQt(g, q[k]); if (k === iC && q[k]) g.children[2].disabled = true; } };
  dl.innerHTML = `<button class="fx" aria-label="Fechar">×</button><div class="det"><div class="foto"><img class="cai" src="i/${i}.webp" alt="Imagem ilustrativa: ${n}"></div><div><h3>${n}</h3>${vem(i)}<em>${f}</em>${ING[n] ? `<p>Ingredientes: ${ING[n]}</p>` : ''}<p style="margin:16px 0 4px"><b>Do seu jeito: com ou sem?</b></p>${jeito.map((t, k) => `<div class="ln"><strong>${t === 'batata' ? 'Batata frita' : t[0].toUpperCase() + t.slice(1)}</strong>${t === 'batata' && !combo ? `<span>+ ${real(op[iP][1])}</span>` : ''}<div class="cs" role="group" aria-label="${t}" data-j="${k}"><button type="button" data-v="1">Com</button><button type="button" data-v="0">Sem</button></div></div>`).join('')}<p style="margin:20px 0 4px"><b>Adicionais em cada lanche</b></p>${op.map(([o, v], k) => `<div class="ln"><strong>${o}</strong><span>+ ${real(v)}</span>${qt(k, 0, o)}</div>`).join('')}<div class="fim-p">${qt('un', 1, n, 1)}<button class="bt" type="button"></button></div></div></div>`;
  const linha = () => ({ n, p, ex: op.map((o, k) => [o[0], o[1], q[k]]).filter(x => x[2]), pr: pref() });
  const soma = () => { dl.querySelector('.fim-p .bt').textContent = `Adicionar ${real(cada(linha()) * un)}`; };
  dl.onclick = ev => {
    const j = ev.target.closest('.cs button');
    if (j) {
      const k = +j.parentNode.dataset.j, v = +j.dataset.v;
      if (jeito[k] === 'batata' && !combo) { if (v) { if (!temB()) q[iP] = 1; } else { q[iP] = 0; if (iC >= 0) q[iC] = 0; } poeOp(iP); poeOp(iC); }
      else esc[k] = !sabe && jeito[k] !== 'batata' && esc[k] === v ? null : v;
      poeJeito(); soma(); return;
    }
    const c = ev.target.closest('.qt button');
    if (c) {
      const g = c.parentNode, id = g.dataset.id, d = +c.dataset.d;
      if (id === 'un') { un = Math.max(1, Math.min(MAX, un + d)); poeQt(g, un, 1); }
      else { const teto = op[id][1] === MAIS_COMBO ? 1 : MAX; q[id] = Math.max(0, Math.min(teto, q[id] + d)); poeQt(g, q[id]); if (q[id] >= teto) g.children[2].disabled = true; }
      poeJeito(); soma();
    } else if (ev.target.closest('.fim-p .bt')) { const l = linha(); muda({ ...l, k: chave(n, l.ex) + (l.pr.length ? l.pr.join() : '') }, un); atualiza(); dl.close(); abrePedido(); }
    else if (ev.target === dl || ev.target.closest('.fx')) dl.close();
  };
  poeJeito(); soma(); ligaMesa(); som('cai', 1); dl.showModal(); dl.scrollTop = 0; gira(dl.querySelector('.foto'), i);
});
/* ---------- o hambúrguer gira com o dedo (é a própria foto que corre em volta dele) ---------- */
let paraGiro = () => {};
dl.addEventListener('close', () => paraGiro());
const GV = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const GF = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 u;uniform sampler2D foto,volta,luz,mas,raio;uniform float rot,ini,c,ya,n,er,asp;
void main(){vec3 o=texture2D(foto,u).rgb;float k=(u.y-ya)/n;if(k<0.||k>1.){discard;}
vec4 q=texture2D(raio,vec2(k,.5));float r=q.r*.6;float s=(u.x-c)/r;if(abs(s)>1.){discard;}
float t=asin(s),w=clamp(k*4.,0.,1.),h=u.y-er*cos(t)*w;
vec3 g=texture2D(volta,vec2((t+rot)/1.5707963+.5,(h-ya+er)/(n+er)),-.6).rgb*2.3182*texture2D(luz,u).rgb;
gl_FragColor=vec4(mix(o,g,texture2D(mas,u).r*ini),1.);}`;
const GB = 'precision mediump float;varying vec2 u;uniform sampler2D foto;void main(){gl_FragColor=vec4(texture2D(foto,u).rgb,1.);}';
let mesaGiro = null;                         // um só canvas para todos os lanches: não monta o efeito de novo a cada toque
function montaGiro(solto) {             // solto: pinta só o hambúrguer, com fundo transparente (capa)
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: !!solto, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = f => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, GV], [gl.FRAGMENT_SHADER, f]].forEach(([t, c]) => { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
  const pf = prog(GB), pg = prog(solto ? GF.replace(/gl_FragColor=vec4\(mix.*$/, 'float m=texture2D(mas,u).r*ini;gl_FragColor=vec4(g*m,m);}').replace('vec3 o=texture2D(foto,u).rgb;', '') : GF), L = {}; ['foto', 'volta', 'luz', 'mas', 'raio', 'rot', 'ini', 'c', 'ya', 'n', 'er'].forEach(n => { L[n] = gl.getUniformLocation(pg, n); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(pg); ['foto', 'volta', 'luz', 'mas', 'raio'].forEach((n, i) => gl.uniform1i(L[n], i));
  const m = { cv, gl, pf, pg, L, caiu: null }; cv.setAttribute('role', 'img');
  cv.addEventListener('webglcontextlost', () => { if (mesaGiro === m) mesaGiro = null; m.caiu?.(); });
  return m;
}
const fotoGiro = (u, n = 0) => new Promise((o, e) => { const x = new Image(); x.onload = () => (x.decode ? x.decode().catch(() => {}) : Promise.resolve()).then(() => o(x)); x.onerror = () => n < 3 ? setTimeout(() => fotoGiro(u, n + 1).then(o, e), 500 * (n + 1)) : e(); x.src = u; });
function gira(caixa, nome, capa) {
  if (!capa) paraGiro(); const D = typeof GIRO !== 'undefined' && GIRO[nome]; if (!D) return;
  const im = capa ? capa.im : caixa.querySelector('img'), abriu = performance.now(), LENTO = calmo ? 0 : capa ? .5 : .42, usadas = [];
  let vivo = true, pronto = false, quadro = 0, rot = 0, vel = LENTO, ini = 0, ult = 0, dedo = null, pinta = null;
  const reserva = () => { if (!vivo) return; para(); caixa.classList.add('balanca'); };
  let G = null; try { G = capa ? montaGiro(1) : mesaGiro ||= montaGiro(); } catch {}
  const para = () => { vivo = false; cancelAnimationFrame(quadro); if (G) { G.caiu = null; usadas.forEach(t => G.gl.deleteTexture(t)); G.cv.remove(); G.cv.classList.remove('ja'); } im.style.visibility = ''; if (!capa) paraGiro = () => {}; }; if (!capa) paraGiro = para;
  if (!G) return reserva();
  const { cv, gl, pf, pg, L } = G; G.caiu = reserva;
  const anda = t => {
    if (!vivo) return; if (capa && !capa.ativa()) { quadro = 0; return; } const dt = Math.max(0, Math.min(.05, (t - ult) / 1000)); ult = t;
    if (!dedo?.puxa) { const a = LENTO * (vel < 0 ? -1 : 1); vel = a + (vel - a) * Math.exp(-dt * 1.7); rot += vel * dt; }
    if (rot || dedo) ini = Math.min(1, ini + dt * 6);
    pinta(); quadro = LENTO || dedo || Math.abs(vel) > .01 ? requestAnimationFrame(anda) : 0;
  };
  const acorda = () => { if (!quadro && vivo && pronto) { ult = performance.now(); quadro = requestAnimationFrame(anda); } };
  /* o dedo: o lanche acompanha na mesma velocidade; soltou, continua no embalo; só tocou, dá uma volta */
  const raio = Math.max(...D.flatMap(d => d.r));
  caixa.addEventListener('pointerdown', e => {
    if (dedo || e.button > 0 || capa && (!capa.ativa() || e.target.closest('a,button'))) return;
    const w = Math.max(caixa.clientWidth, caixa.clientHeight * im.naturalWidth / (im.naturalHeight || 1)) || 300;
    dedo = { id: e.pointerId, x0: e.clientX, x: e.clientX, t0: e.timeStamp, puxa: false, por: 1 / (raio * w), hist: [[e.timeStamp, 0]], soma: 0 };
    try { caixa.setPointerCapture(e.pointerId); } catch {} caixa.classList.add('pega'); acorda();
  });
  caixa.addEventListener('pointermove', e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    if (!dedo.puxa) { if (Math.abs(e.clientX - dedo.x0) < 4) return; dedo.puxa = true; }
    const d = -(e.clientX - dedo.x) * dedo.por; dedo.x = e.clientX; dedo.soma += d; rot += d;
    dedo.hist.push([e.timeStamp, dedo.soma]); while (dedo.hist.length > 2 && e.timeStamp - dedo.hist[0][0] > 90) dedo.hist.shift();
  });
  const solta = e => {
    if (!dedo || e.pointerId !== dedo.id) return; const h = dedo.hist, a = h[0], z = h[h.length - 1];
    if (dedo.puxa) vel = e.timeStamp - z[0] > 90 ? 0 : Math.max(-12, Math.min(12, (z[1] - a[1]) / Math.max(.016, (z[0] - a[0]) / 1000)));
    else if (e.type === 'pointerup' && e.timeStamp - dedo.t0 < 350 && Math.abs(e.clientX - dedo.x0) < 8) { vel = (vel < 0 ? -1 : 1) * 9; vento(1); }
    if (dedo.puxa && Math.abs(vel) > 2.5) vento(Math.abs(vel) / 12); if (capa) capa.puxou = dedo.puxa;
    dedo = null; caixa.classList.remove('pega'); acorda();
  };
  ['pointerup', 'pointercancel'].forEach(n => caixa.addEventListener(n, solta));
  Promise.all([`i/${nome}`, `gira/${nome}-luz`, `gira/${nome}-mas`, ...D.map((_, j) => `gira/${nome}${j || ''}`)].map(f => fotoGiro(f + '.webp'))).then(I => {
    if (!vivo) return;
    const W = I[0].naturalWidth, H = I[0].naturalHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H);
    if (capa) { const d = D[0], x = d.c - raio, l = 2 * raio; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(x * W), Math.floor((1 - d.ya - d.n) * H), Math.ceil(l * W), Math.ceil(d.n * H)); }
    const tex = (img, rep) => { const t = gl.createTexture(); usadas.push(t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); img.length ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, img) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (rep) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, rep ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; };
    const F = tex(I[0]), Z = tex(I[1]), M = tex(I[2]), B = D.map((d, j) => [tex(I[3 + j], 1), tex(Uint8Array.from(d.r, x => Math.round(x / .6 * 255)))]);
    const liga = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }; liga(0, F); liga(2, Z); liga(3, M);
    pinta = () => {
      const g = rot % (Math.PI * 2);
      if (!capa) { gl.useProgram(pf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.useProgram(pg); gl.uniform1f(L.ini, ini);
      D.forEach((d, j) => { liga(1, B[j][0]); liga(4, B[j][1]); gl.uniform1f(L.rot, j % 2 ? -g : g); ['c', 'ya', 'n', 'er'].forEach(k => gl.uniform1f(L[k], d[k])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    };
    cv.setAttribute('aria-label', im.alt); pinta(); if (capa) im.after(cv); else caixa.append(cv);
    setTimeout(() => { if (vivo) { pronto = true; cv.classList.add('ja'); if (!capa) im.style.visibility = 'hidden'; acorda(); } }, calmo || dedo || capa ? 0 : Math.max(0, 640 - (performance.now() - abriu)));
  }).catch(reserva);
  if (capa) { capa.acorda = acorda; capa.zera = () => { rot = ini = 0; vel = 0; }; }
}
/* ---------- entrar: nome e endereço guardados só no aparelho ---------- */
let quem = null; try { quem = JSON.parse(localStorage.getItem('taberna-quem')); } catch {}
function poeQuem() {
  try { quem ? localStorage.setItem('taberna-quem', JSON.stringify(quem)) : localStorage.removeItem('taberna-quem'); } catch {}
  $('#entrar').textContent = quem ? quem.nome.split(' ')[0] : 'Entrar';
  if (dp.open) desenhaPedido();
}
function abreConta() {
  const f = $('#conta form'); f.nome.value = quem?.nome || ''; f.end.value = quem?.end || '';
  $('#t-conta').textContent = quem ? 'Meus dados' : 'Entrar'; f.querySelector('.bt').textContent = quem ? 'Salvar' : 'Entrar'; $('#sair').hidden = !quem;
  $('#conta').showModal();
}
/* ---------- meu pedido ---------- */
function desenhaPedido() {
  dp.innerHTML = `<button class="fx" aria-label="Fechar">×</button><div class="ped"><h3>Meu pedido</h3>${pedido.length ? `<ul>${pedido.map((l, i) => `<li><strong>${l.n}</strong>${l.ex.length || l.pr?.length ? `<small>${[...(l.pr?.length ? [l.pr.join(', ')] : []), ...l.ex.map(x => `+ ${x[2]}x ${x[0]}`)].join('<br>')}</small>` : ''}<span class="pr">${val(l)}</span>${qt(i, l.q, l.n)}</li>`).join('')}</ul>` : '<p style="padding:18px 0">Seu pedido está vazio.</p>'}${pedido.length ? '<button class="quem" type="button"></button>' : ''}<div class="tot">${pedido.length ? `<p aria-live="polite"><span>Total${falta() ? ' parcial' : ''}</span><span>${real(somaTudo())}</span></p><a class="bt" target="_blank" rel="noopener">Enviar no WhatsApp</a>` : ''}<button class="mais" type="button">Escolher mais itens</button></div></div>`;
  const w = dp.querySelector('.quem'); if (w) w.textContent = quem ? `Entrega para ${quem.nome}${quem.end ? ', ' + quem.end : ' (falta o endereço)'}` : 'Colocar meu nome e endereço';
  const a = dp.querySelector('a.bt');
  if (a) a.href = zap(`Olá, Taberna Carioca! Quero fazer este pedido:\n${pedido.map(l => `\n${l.q}x ${l.n} (${val(l)})${l.pr?.length ? `\n   ${l.pr.join(', ')}` : ''}${l.ex.map(x => `\n   + ${x[2]}x ${x[0]}${l.q > 1 ? ' em cada' : ''}`).join('')}`).join('')}\n\nTotal: ${real(somaTudo())}${falta() ? ' + itens a confirmar' : ''}${quem ? `\n\nNome: ${quem.nome}${quem.end ? `\nEndereço: ${quem.end}` : ''}` : ''}`);
}
function abrePedido() { desenhaPedido(); dp.showModal(); dp.scrollTop = 0; }
dp.addEventListener('click', e => {
  const c = e.target.closest('.qt button');
  if (c) { const id = c.parentNode.dataset.id, d = c.dataset.d, y = dp.scrollTop; muda(pedido[id], +d); desenhaPedido(); dp.scrollTop = y; (dp.querySelector(`.qt[data-id="${id}"] [data-d="${d}"]:not(:disabled)`) || dp.querySelector('.fx')).focus(); }
  else if (e.target.closest('.quem')) abreConta();
  else if (e.target === dp || e.target.closest('.fx,.mais')) { const m = e.target.closest('.mais'); dp.close(); if (m) $('#elenco').scrollIntoView(); }
});
dp.addEventListener('close', atualiza);
$$('[data-z]').forEach(a => { if (/pedido/.test(a.dataset.z)) a.addEventListener('click', e => { if (pedido.length) { e.preventDefault(); abrePedido(); } }); });
guarda();
mostra();

/* ---------- crítica e créditos ---------- */
$('#critica .g').innerHTML = CASA.avaliacoes.map(() => '<blockquote><p class="star"></p><div></div><footer></footer></blockquote>').join('');
$$('#critica blockquote').forEach((b, i) => { const [e, t, n] = CASA.avaliacoes[i], c = b.children; c[0].textContent = '★'.repeat(e) + '☆'.repeat(5 - e); c[0].setAttribute('aria-label', e + ' de 5 estrelas'); c[1].textContent = `“${t}”`; c[2].textContent = n; });
if (!CASA.avaliacoes.length) $('#critica .g').hidden = true;
const dc = $('#conta'), dv = $('#aval'), fc = dc.querySelector('form'), fv = dv.querySelector('form');
fv.querySelector('.est').insertAdjacentHTML('beforeend', [5, 4, 3, 2, 1].map(e => `<label>★<input type="radio" name="est" value="${e}" required aria-label="${e} ${e > 1 ? 'estrelas' : 'estrela'}"></label>`).join(''));
[dc, dv].forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.fx')) d.close(); }));
$('#entrar').addEventListener('click', abreConta);
$('#parar').textContent = calmo ? 'Ligar animações' : 'Parar animações';
$('#parar').addEventListener('click', () => { try { calmo ? localStorage.removeItem('taberna-parado') : localStorage.setItem('taberna-parado', '1'); } catch {} location.reload(); });
$('#sair').addEventListener('click', () => { quem = null; poeQuem(); dc.close(); });
fc.addEventListener('submit', () => { const nome = fc.nome.value.trim(); if (nome) { quem = { nome, end: fc.end.value.trim() }; poeQuem(); } });
$('#avaliar').addEventListener('click', () => { if (quem && !fv.nome.value) fv.nome.value = quem.nome; dv.showModal(); });
fv.addEventListener('submit', e => { e.preventDefault(); const n = +fv.est.value; window.open(zap(`Olá, Taberna Carioca! Esta é a minha avaliação:\n\n${'⭐'.repeat(n)} (${n} de 5)\n“${fv.txt.value.trim()}”\n\nNome: ${fv.nome.value.trim()}`), '_blank', 'noopener'); dv.close(); });
poeQuem();
$('#d-hor').textContent = CASA.horario;
$('#d-zap').textContent = `${CASA.ddd ? '(' + CASA.ddd + ')' : '[COLOCAR DDD]'} ${CASA.fone[0]} ${CASA.fone.slice(1, 5)}-${CASA.fone.slice(5)}`;
rola();
}
