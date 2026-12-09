/* ============================================================
   HULQUENE NGOLA: PORTFÓLIO  |  assets/js/motion.js
   Só a página principal carrega este ficheiro.
   ------------------------------------------------------------
   Duas camadas:
   1. Interação sem bibliotecas (relógio, cabeçalho, acordeão,
      moldura de projetos). Funciona sempre.
   2. Movimento com GSAP, ScrollTrigger e Lenis. Só corre se as
      bibliotecas carregarem e se a pessoa não pediu menos
      movimento; caso contrário o site fica estático e completo.
   ============================================================ */

'use strict';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;


/* ── RELÓGIO DE LUANDA ─────────────────────────────────────── */
(function () {
  const el = document.getElementById('luanda-time');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Luanda' });
  const tick = () => {
    el.textContent = fmt.format(new Date());
    el.dateTime = new Date().toISOString();
  };
  tick();
  setInterval(tick, 15000);
})();


/* ── CABEÇALHO: transparente sobre o hero, sólido depois ───── */
(function () {
  const header = document.getElementById('site-header');
  const hero = document.getElementById('hero');
  if (!header || !hero) return;

  const update = () => {
    const past = window.scrollY > hero.offsetHeight - header.offsetHeight - 40;
    header.classList.toggle('on-hero', !past);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();


/* ── SERVIÇOS: acordeão, um aberto de cada vez ─────────────── */
(function () {
  const groups = [...document.querySelectorAll('.service-group')];
  if (!groups.length) return;

  groups.forEach(group => {
    const head = group.querySelector('.acc-head');
    head.addEventListener('click', () => {
      const willOpen = !group.classList.contains('is-open');
      groups.forEach(g => {
        const open = g === group ? willOpen : false;
        g.classList.toggle('is-open', open);
        g.querySelector('.acc-head').setAttribute('aria-expanded', String(open));
      });
      // ScrollTrigger precisa de recalcular posições quando a altura muda
      setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), 560);
    });
  });
})();


/* ── TRABALHO: a moldura troca de captura com o caso em leitura */
(function () {
  const cases = [...document.querySelectorAll('.case')];
  const items = [...document.querySelectorAll('.stage-item')];
  const url = document.getElementById('frame-url');
  if (!cases.length || items.length !== cases.length) return;

  const labels = ['reserve.ao', 'Okenda ERP', 'Powerfull CRM & ERP', 'Okenda.EDU'];
  let current = 0;

  function show(index) {
    if (index === current) return;
    const prev = items[current];
    prev.classList.remove('is-active');
    prev.classList.add('is-prev');
    setTimeout(() => prev.classList.remove('is-prev'), 950);

    items[index].classList.remove('is-prev');
    items[index].classList.add('is-active');

    cases[current].classList.remove('is-current');
    cases[index].classList.add('is-current');
    if (url) url.textContent = labels[index] || '';
    current = index;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) show(Number(entry.target.dataset.index));
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  cases.forEach(c => io.observe(c));
})();


/* ============================================================
   MOVIMENTO (GSAP + ScrollTrigger + Lenis)
   ============================================================ */
window.addEventListener('DOMContentLoaded', () => {
  const ready = window.gsap && window.ScrollTrigger;
  if (reduceMotion || !ready) {
    root.classList.remove('motion');
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out' });

  /* ── Separar texto em palavras, mantendo uma cópia legível ── */
  function splitWords(el, wrapMask) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    const words = text.split(' ');
    const aria = document.createElement('span');
    aria.className = 'sr-only';
    aria.textContent = text;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    visual.innerHTML = words.map(w => wrapMask
      ? `<span class="w"><span class="wi">${w}</span></span>`
      : `<span class="ww">${w}</span>`).join(' ');
    el.textContent = '';
    el.append(aria, visual);
    return [...visual.querySelectorAll(wrapMask ? '.wi' : '.ww')];
  }

  /* ── Scroll suave (só com rato; em toque fica o nativo) ───── */
  let lenis = null;
  if (window.Lenis && finePointer) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    root.classList.add('lenis-active');

    const headerH = document.getElementById('site-header')?.offsetHeight || 68;
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -headerH, duration: 1.4 });
      });
    });
  }

  /* ── Entrada do hero: uma sequência só ─────────────────────── */
  const heroTitle = document.querySelector('.hero-title');
  const heroWords = splitWords(heroTitle, true);
  gsap.set(heroWords, { yPercent: 110 });
  heroTitle.style.visibility = 'visible';
  const tl = gsap.timeline({ delay: 0.15 });
  tl.fromTo(heroWords, { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.07 }, 0)
    .fromTo('.hero-photo img',
      { clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)' },
      { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', duration: 1.4 }, 0.1)
    .fromTo('.hero-echo', { opacity: 0, scale: 0.8 }, { opacity: 0.55, scale: 1, duration: 1.6 }, 0.3)
    .fromTo(['.hero-desc', '.hero-actions', '.hero-foot'], { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.7);

  /* ── Hero: a foto e o contorno seguem o rato em profundidades diferentes ── */
  if (finePointer) {
    const hero = document.getElementById('hero');
    const photo = document.querySelector('.hero-photo');
    const echo = document.querySelector('.hero-echo');
    const photoX = gsap.quickTo(photo, 'x', { duration: 0.9 });
    const photoY = gsap.quickTo(photo, 'y', { duration: 0.9 });
    const echoX = gsap.quickTo(echo, 'x', { duration: 1.4 });
    const echoY = gsap.quickTo(echo, 'y', { duration: 1.4 });
    hero.addEventListener('mousemove', e => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      photoX(nx * -22); photoY(ny * -22);
      echoX(nx * 26);   echoY(ny * 26);
    });
  }

  /* ── Títulos de secção: palavras sobem de uma máscara ─────── */
  document.querySelectorAll('[data-reveal]').forEach(el => {
    const words = splitWords(el, true);
    gsap.fromTo(words, { yPercent: 110 }, {
      yPercent: 0, duration: 1, stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* ── Sobre: o texto acende-se palavra a palavra ───────────── */
  document.querySelectorAll('[data-scrub]').forEach(el => {
    const words = splitWords(el, false);
    gsap.fromTo(words, { opacity: 0.16 }, {
      opacity: 1, ease: 'none', stagger: 0.12,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true }
    });
  });

  /* ── Processo: a linha de cada passo acende-se ao chegar ──── */
  document.querySelectorAll('.step').forEach(step => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 82%',
      onEnter: () => step.classList.add('is-lit'),
      onLeaveBack: () => step.classList.remove('is-lit')
    });
  });

  /* ── Botões magnéticos ────────────────────────────────────── */
  if (finePointer) {
    document.querySelectorAll('[data-magnetic]').forEach(btn => {
      const x = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
      const y = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.25);
        y((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      btn.addEventListener('mouseleave', () => { x(0); y(0); });
    });
  }

  /* ── Cursor em losango ────────────────────────────────────── */
  if (finePointer) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor is-hidden';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<i></i>';
    document.body.append(cursor);
    root.classList.add('has-cursor');

    const cx = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3.out' });
    const cy = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3.out' });
    window.addEventListener('mousemove', e => {
      cursor.classList.remove('is-hidden');
      cx(e.clientX); cy(e.clientY);
    });
    document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
    document.querySelectorAll('a, button, .chips li, .site').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hot'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hot'));
    });
  }

  // Fontes e imagens mudam alturas depois do primeiro desenho
  window.addEventListener('load', () => ScrollTrigger.refresh());
});
