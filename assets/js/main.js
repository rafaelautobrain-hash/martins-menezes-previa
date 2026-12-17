// Configuração central: trocar aqui quando os dados reais chegarem
const CONFIG = {
  whatsapp: '5521996637703', // número comercial (folheto da empresa): 55 + DDD + número
};

const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- WhatsApp ---------- */
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
$$('[data-whatsapp]').forEach((el) => {
  el.href = waLink(el.dataset.whatsapp);
  el.target = '_blank';
  el.rel = 'noopener';
});

/* ---------- Cabeçalho e menu ---------- */
const header = $('#header');
const toggle = $('.nav-toggle');
const nav = $('#nav');
const setMenu = (open) => {
  nav.classList.toggle('is-open', open);
  header.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
$$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
});
document.addEventListener('click', (e) => {
  if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
});

/* ---------- WhatsApp flutuante: escondido enquanto o botão do topo está na tela ---------- */
const waFloat = $('.wa-float');
waFloat.classList.add('is-hidden');
const vistos = new Set();
const ioWa = new IntersectionObserver((es) => {
  es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
  waFloat.classList.toggle('is-hidden', vistos.size > 0);
});
// escondido enquanto há outro botão/legenda no lugar: hero, comparador e formulário
[$('.hero .hero__ctas .btn'), $('#comp'), $('#form-orcamento')].forEach((el) => el && ioWa.observe(el));

/* ---------- Movimento ligado à rolagem: só transform e opacity ---------- */
const heroMedia = $('.hero__media');
const palco = $('[data-palco] .resultado__quadro');
const clamp01 = (v) => Math.min(1, Math.max(0, v));
let ticking = false;
let yAnterior = window.scrollY;
const aoRolar = () => {
  ticking = false;
  const y = window.scrollY;
  const vh = window.innerHeight;
  header.classList.toggle('is-solid', y > 40);
  // esconde ao descer, revela ao subir; nunca esconde com o menu aberto ou perto do topo
  const desce = y > yAnterior + 4, sobe = y < yAnterior - 4;
  if (y < 120 || header.classList.contains('is-open')) header.classList.remove('is-hidden');
  else if (desce) header.classList.add('is-hidden');
  else if (sobe) header.classList.remove('is-hidden');
  if (desce || sobe) yAnterior = y;
  if (reduzir) return;
  if (y < vh) heroMedia.style.transform = `translate3d(0, ${(y * 0.06).toFixed(1)}px, 0)`;
  if (palco) {
    const r = palco.getBoundingClientRect();
    const p = clamp01((vh - r.top) / (vh * 0.85));
    palco.style.transform = `scale(${(0.9 + 0.1 * p).toFixed(3)})`;
  }
};
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(aoRolar); } }, { passive: true });
window.addEventListener('resize', aoRolar);
aoRolar();

/* ---------- Revelações em sequência ---------- */
if (!reduzir && 'IntersectionObserver' in window) {
  $$('.passos, .pilares, .lista9').forEach((ol) => [...ol.children].forEach((li, i) => li.style.setProperty('--i', i)));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
}

/* ---------- Comparador antes/depois: mouse, toque e teclado; abas trocam o par ---------- */
const PARES = {
  fachada: { nome: 'Fachada', alt: ['A mesma fachada ao fim da obra, com poeira de gesso nas calçadas, respingos nos vidros e papelão de proteção no chão antes da limpeza', 'Fachada de casa contemporânea de tijolo e concreto, limpa e iluminada ao entardecer'] },
  entrada: { nome: 'Entrada', alt: ['Entrada da casa ao fim da obra, com poeira de gesso no piso, papelão de proteção e respingos nos vidros antes da limpeza', 'A mesma entrada limpa, com vidros claros e luz acesa'] },
  hall: { nome: 'Hall e escada', alt: ['Hall com escada de madeira ao fim da obra, com poeira de gesso e papelão de proteção no piso e respingos nos vidros antes da limpeza', 'O mesmo hall limpo, com piso brilhante e luz acesa'] }
};
const comp = $('#comp');
if (comp) {
  const alca = $('.comp__alca', comp);
  const imgA = $('[data-img="antes"]', comp);
  const imgD = $('[data-img="depois"]', comp);
  let p = 50;
  let animando = null;
  const set = (v) => {
    p = Math.min(100, Math.max(0, v));
    comp.style.setProperty('--p', p.toFixed(1));
    alca.setAttribute('aria-valuenow', Math.round(p));
    alca.setAttribute('aria-valuetext', `${Math.round(p)}% da imagem antes da limpeza visível`);
  };
  const parar = () => { if (animando) { cancelAnimationFrame(animando); animando = null; } };

  const daPosicao = (ev) => { const r = comp.getBoundingClientRect(); set(((ev.clientX - r.left) / r.width) * 100); };
  comp.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    parar();
    comp.setPointerCapture(e.pointerId);
    comp.classList.add('is-arrastando');
    daPosicao(e);
    const move = (ev) => daPosicao(ev);
    const up = () => {
      comp.classList.remove('is-arrastando');
      comp.removeEventListener('pointermove', move);
      comp.removeEventListener('pointerup', up);
      comp.removeEventListener('pointercancel', up);
    };
    comp.addEventListener('pointermove', move);
    comp.addEventListener('pointerup', up);
    comp.addEventListener('pointercancel', up);
  });
  alca.addEventListener('keydown', (e) => {
    const alvo = { ArrowRight: p + 5, ArrowUp: p + 5, ArrowLeft: p - 5, ArrowDown: p - 5, PageUp: p + 20, PageDown: p - 20, Home: 0, End: 100 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault(); parar(); set(alvo);
  });

  set(50); // começa centralizado: ANTES e DEPOIS visíveis ao mesmo tempo

  // abas: trocam as duas imagens com fade curto
  const abas = $$('.aba');
  const trocar = (aba) => {
    abas.forEach((b) => { b.setAttribute('aria-selected', b === aba); b.tabIndex = b === aba ? 0 : -1; });
    comp.setAttribute('aria-labelledby', aba.id);
    const k = aba.dataset.par, par = PARES[k];
    const base = (suf, w) => `assets/img/imersivo/${k}-${suf}-${w}.webp`;
    [[imgA, 'antes', par.alt[0]], [imgD, 'depois', par.alt[1]]].forEach(([img, suf, alt]) => {
      img.style.opacity = 0;
      const novo = new Image();
      const mostrar = () => {
        img.src = base(suf, 1800);
        img.srcset = `${base(suf, 900)} 900w, ${base(suf, 1800)} 1800w`;
        img.alt = alt;
        img.style.opacity = 1;
      };
      novo.onload = mostrar; novo.onerror = mostrar;
      novo.src = base(suf, 1800);
    });
  };
  abas.forEach((b, i) => {
    b.addEventListener('click', () => trocar(b));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = abas[(i + d + abas.length) % abas.length];
      n.focus(); trocar(n);
    });
  });
}

/* ---------- Formulário → WhatsApp ---------- */
const form = $('#form-orcamento');
const marcarCampo = (field, empty) => {
  field.classList.toggle('is-invalid', empty);
  field.setAttribute('aria-invalid', empty);
  document.getElementById(`erro-${field.name}`).hidden = !empty;
};
$$('[required]', form).forEach((field) => {
  const limpar = () => { if (field.value.trim()) marcarCampo(field, false); };
  field.addEventListener('input', limpar);
  field.addEventListener('change', limpar);
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  let firstInvalid = null;
  $$('[required]', form).forEach((field) => {
    const empty = !field.value.trim();
    marcarCampo(field, empty);
    if (empty && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) { firstInvalid.focus(); return; }

  const d = Object.fromEntries(new FormData(form));
  const msg = [
    'Olá! Gostaria de um orçamento de limpeza pós-obra.',
    `Nome: ${d.nome}`,
    `Local: ${d.local}`,
    `Tipo de imóvel: ${d.tipo}`,
    `Previsão de término da obra: ${(d.previsao || '').trim() || 'não informada'}`
  ].join('\n');
  // se o navegador bloquear a nova aba, abre na mesma
  const aba = window.open(waLink(msg), '_blank');
  if (aba) aba.opener = null;
  else window.location.href = waLink(msg);
});

/* ---------- Aviso de cookies: o site não usa cookies de análise nem de publicidade ---------- */
const aviso = $('#cookie');
if (aviso) {
  let visto = false;
  try { visto = localStorage.getItem('mm-aviso') === '1'; } catch (e) { /* sem armazenamento: mostra sempre */ }
  // só aparece depois do primeiro trecho de rolagem, para nunca cobrir o botão da abertura
  const mostrar = () => { const tr = document.querySelector('.hero-trilho'); const passou = tr ? tr.getBoundingClientRect().bottom < window.innerHeight * 0.5 : window.scrollY > window.innerHeight * 0.6; if (passou) { aviso.hidden = false; window.removeEventListener('scroll', mostrar); } };
  if (!visto) window.addEventListener('scroll', mostrar, { passive: true });
  $('button', aviso).addEventListener('click', () => {
    aviso.hidden = true;
    try { localStorage.setItem('mm-aviso', '1'); } catch (e) { /* ignora */ }
  });
}

$('#ano').textContent = new Date().getFullYear();

// Hero: sequência de 60 frames (descida do rodo) controlada pela rolagem, em canvas.
// Frame 1 carrega na hora; os demais depois. Com prefers-reduced-motion fica só a foto.
(() => {
  const cv = document.querySelector('.hero__canvas');
  const hero = document.querySelector('.hero');
  if (!cv || !hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!/[?&]hero=scroll\b/.test(location.search)) return; // prévia: hero estático por padrão
  // trilho: o hero fica fixo na tela enquanto a rolagem do trilho avança os frames (só com JS e sem reduzir movimento)
  const trilho = document.createElement('div');
  trilho.className = 'hero-trilho';
  hero.parentNode.insertBefore(trilho, hero);
  trilho.appendChild(hero);
  const N = 60, ctx = cv.getContext('2d');
  const frames = new Array(N);
  const src = (i) => 'assets/hero-frames/frame_' + String(i + 1).padStart(3, '0') + '.webp';
  const carregar = (i) => new Promise((ok) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { frames[i] = im; ok(); }; im.onerror = ok; im.src = src(i); });
  let atual = 0, alvo = 0, ultimo = -1, rodando = false;
  const posX = () => (window.innerWidth <= 600 ? 0.40 : 0.96), posY = 0.40;
  const dimensionar = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); ultimo = -1;
  };
  const desenhar = (i) => {
    let k = i;
    for (let s = 1; s < N && !frames[k]; s++) k = Math.max(0, Math.min(N - 1, i + (s % 2 ? -1 : 1) * Math.ceil(s / 2)));
    const im = frames[k]; if (!im || k === ultimo) return;
    const cw = cv.width, ch = cv.height, esc = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    const w = im.naturalWidth * esc, h = im.naturalHeight * esc;
    ctx.drawImage(im, (cw - w) * posX(), (ch - h) * posY, w, h);
    ultimo = k; cv.classList.add('is-on');
  };
  const progresso = () => Math.min(1, Math.max(0, -trilho.getBoundingClientRect().top / Math.max(1, trilho.offsetHeight - hero.offsetHeight)));
  const passo = () => {
    atual += (alvo - atual) * 0.14;
    if (Math.abs(alvo - atual) < 0.01) atual = alvo;
    desenhar(Math.round(atual));
    if (atual !== alvo) requestAnimationFrame(passo); else rodando = false;
  };
  const mover = () => { alvo = progresso() * (N - 1); if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
  dimensionar();
  carregar(0).then(() => {
    desenhar(0); mover();
    (async () => { for (let i = 1; i < N; i += 4) await Promise.all([i, i + 1, i + 2, i + 3].filter((x) => x < N).map(carregar)); ultimo = -1; mover(); })();
  });
  window.addEventListener('scroll', mover, { passive: true });
  window.addEventListener('resize', () => { dimensionar(); mover(); });
})();
