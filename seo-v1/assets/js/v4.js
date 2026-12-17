// V4 (base V3): JS mínimo. WhatsApp, comparador, formulário e eventos (sem scripts de terceiros, sem cookies).
const CONFIG = { whatsapp: '5521996637703' }; // número comercial publicado no site de produção
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Rastreamento preparado: empurra eventos para dataLayer. Nada é carregado nem gravado sem integração futura.
window.dataLayer = window.dataLayer || [];
const evento = (el, extra = {}) => window.dataLayer.push({ event: el.dataset.evt, posicao: el.dataset.pos, ...extra });

$$('[data-wa]').forEach((a) => {
  a.href = waLink(a.dataset.wa);
  a.target = '_blank';
  a.rel = 'noopener';
  a.addEventListener('click', () => evento(a));
});

// Links internos com evento (menu e chamadas entre páginas): só dataLayer, sem rastreador carregado
$$('a[data-evt="link_interno"]').forEach((a) => a.addEventListener('click', () => evento(a, { destino: a.getAttribute('href') })));

// Comparador antes/depois: o input range nativo move a divisória (teclado e toque funcionam sem código extra)
const comp = $('#comp');
const range = comp && $('.comp__range', comp);
if (comp && range) {
  range.disabled = false; // sem JS o controle fica desativado
  range.step = 5;
  const set = () => {
    comp.style.setProperty('--p', range.value);
    range.setAttribute('aria-valuetext', `${range.value}% da imagem mostra o antes`);
  };
  range.addEventListener('input', set);
  set();
}

// Formulário: valida no cliente só para orientar; a mensagem segue para o WhatsApp
const form = $('#form-orcamento');
if (form) {
  const campos = ['nome', 'local', 'tipo', 'prazo'].map((n) => form.elements[n]);
  const mostrarErro = (c, ruim) => {
    const msg = $('#e-' + c.name);
    msg.hidden = !ruim;
    c.setAttribute('aria-invalid', ruim ? 'true' : 'false');
  };
  campos.forEach((c) => c.addEventListener('input', () => c.value.trim() && mostrarErro(c, false)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let primeiro = null;
    campos.forEach((c) => {
      const ruim = !c.value.trim();
      mostrarErro(c, ruim);
      if (ruim && !primeiro) primeiro = c;
    });
    if (primeiro) { primeiro.focus(); return; }
    const [nome, local, tipo, prazo] = campos.map((c) => c.value.trim());
    const msg = `Olá! Gostaria de um orçamento de limpeza pós-obra.\nNome: ${nome}\nLocal: ${local}\nTipo de imóvel: ${tipo}\nPrevisão de término da obra: ${prazo}`;
    evento($('button[type=submit]', form), { tipo_imovel: tipo });
    // link temporário com noopener: abre uma aba nova sem perder o formulário (window.open com noopener devolve sempre null)
    const a = document.createElement('a');
    a.href = waLink(msg); a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  });
}

// Botão flutuante só aparece depois que a abertura sai da tela (evita três botões iguais na primeira dobra)
const flut = $('#wa-float'), topo = $('#topo');
if (flut && topo && 'IntersectionObserver' in window) {
  flut.classList.add('is-off');
  new IntersectionObserver(([e]) => flut.classList.toggle('is-off', e.isIntersecting), { threshold: 0.15 }).observe(topo);
}

// Modo de revisão: ?revisao mostra as pendências internas (nunca vão ao ar)
if (/[?&]revisao\b/.test(location.search)) document.documentElement.classList.add('revisao');
