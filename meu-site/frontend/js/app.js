const root = document.documentElement;
const nav = document.querySelector('.nav');
const toTop = document.querySelector('.to-top');
const hasMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Simulador ao vivo ---------- */
const RENDA = 1500, FIXOS = 700, PARCELA_ATUAL = 150, MESES_ATUAL = 3;
const valorEl = document.getElementById('valor');
const parcEl = document.getElementById('parc');
const barsEl = document.getElementById('bars');
const verdictEl = document.getElementById('verdict');
const frases = ['Cabe no seu mês.', 'Cabe, mas aperta.', 'Vai faltar dinheiro.'];

const brl = v => (v < 0 ? '-' : '') + 'R$ ' + Math.round(Math.abs(v)).toLocaleString('pt-BR');

const bars = [];
for (let m = 1; m <= 6; m++) {
  const el = document.createElement('div');
  el.className = 'bar';
  el.innerHTML = `<span class="val"></span><i></i><span class="mes">mês ${m}</span>`;
  barsEl.appendChild(el);
  bars.push(el);
}

function simular() {
  const valor = +valorEl.value;
  const n = +parcEl.value;
  const parcela = valor / n;
  const max = RENDA - FIXOS;
  let pior = 0;

  document.getElementById('valorOut').textContent = brl(valor);
  document.getElementById('parcOut').textContent = n + 'x';

  bars.forEach((el, i) => {
    const m = i + 1;
    const atual = m <= MESES_ATUAL ? PARCELA_ATUAL : 0;
    const nova = m <= n ? parcela : 0;
    const saldo = RENDA - FIXOS - atual - nova;
    const comprometido = (FIXOS + atual + nova) / RENDA;
    const nivel = saldo < 0 ? 2 : comprometido > 0.7 ? 1 : 0;
    pior = Math.max(pior, nivel);

    el.className = 'bar ' + ['ok', 'warn', 'bad'][nivel];
    el.querySelector('i').style.height = Math.max(saldo, 0) / max * 170 + 8 + 'px';
    el.querySelector('.val').textContent = brl(saldo);
  });

  verdictEl.textContent = frases[pior];
  verdictEl.dataset.s = pior;
  barsEl.setAttribute('aria-label', 'Saldo previsto por mês. Resultado: ' + frases[pior]);
}
valorEl.addEventListener('input', simular);
parcEl.addEventListener('input', simular);
simular();

/* ---------- Nav fixa e voltar ao topo ---------- */
function onScroll() {
  nav.classList.toggle('scrolled', scrollY > 20);
  toTop.classList.toggle('show', scrollY > 600);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

/* ---------- Scroll reveal ---------- */
const items = document.querySelectorAll('.reveal');
if (calm || !('IntersectionObserver' in window)) {
  items.forEach(el => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(el => io.observe(el));
}

/* ---------- Efeitos de cursor (só com mouse e sem "reduzir movimento") ---------- */
if (hasMouse && !calm) {
  const magnets = document.querySelectorAll('[data-magnetic]');

  addEventListener('pointermove', e => {
    root.style.setProperty('--mx', e.clientX + 'px');
    root.style.setProperty('--my', e.clientY + 'px');

    magnets.forEach(el => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const perto = Math.hypot(dx, dy) < Math.max(r.width, r.height) / 2 + 60;
      el.style.transform = perto ? `translate(${dx * 0.3}px, ${dy * 0.3}px)` : '';
    });
  }, { passive: true });

  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--cx', x * 100 + '%');
      card.style.setProperty('--cy', y * 100 + '%');
      card.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}
