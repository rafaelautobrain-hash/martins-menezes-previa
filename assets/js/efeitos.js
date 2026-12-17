/* Refino visual (módulo isolado, carregado depois do main.js).
   Cada efeito é independente: se algum falhar, os outros e o site seguem normais. */
(() => {
  'use strict';
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 2 · Revelações em sequência ---------- */
  const escalonar = (lista) => lista.forEach((el, i) => el.style.setProperty('--i', i));
  document.querySelectorAll('.passos').forEach((ul) => escalonar([...ul.children]));
  const novos = ['.secao-head', '.duvidas__head', '.final__copy', '.resultado__head > .label', '.resultado__head > h2', '.resultado__head > p'];
  novos.forEach((sel) => document.querySelectorAll(sel).forEach((el) => el.setAttribute('data-reveal', '')));
  escalonar([...document.querySelectorAll('.resultado__head > [data-reveal]')]);
  if (!reduzir) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: .15 });
    document.querySelectorAll(novos.join(',')).forEach((el) => io.observe(el));
  }

  /* ---------- 4 · Comparador: marcador "% limpo" ao vivo ---------- */
  document.querySelectorAll('.compare').forEach((box) => {
    const pega = box.querySelector('.pega');
    const chip = document.createElement('span');
    chip.className = 'compare__pct';
    chip.setAttribute('aria-hidden', 'true');
    chip.textContent = pega.getAttribute('aria-valuetext');
    box.appendChild(chip);
    new MutationObserver(() => { chip.textContent = `${pega.getAttribute('aria-valuenow')}% limpo`; })
      .observe(pega, { attributes: true, attributeFilter: ['aria-valuenow'] });
  });
})();
