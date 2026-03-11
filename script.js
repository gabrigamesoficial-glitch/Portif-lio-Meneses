// ─── Cursor & Spotlight ───────────────────────────────────────────────────────
const spotlight = document.createElement('div');
spotlight.style.cssText = `
  position:fixed;inset:0;pointer-events:none;
  z-index:50;transition:opacity 0.3s;opacity:0;
`;
document.body.appendChild(spotlight);

const cursor = document.getElementById('cursor');
const ring   = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
  spotlight.style.opacity = '1';
  spotlight.style.background = `radial-gradient(circle 260px at ${mx}px ${my}px,
    rgba(0,245,255,0.08) 0%, rgba(0,245,255,0.03) 45%, transparent 70%)`;
});

document.addEventListener('mouseleave', () => { spotlight.style.opacity = '0'; });

function animateRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(2)';
    ring.style.transform   = 'translate(-50%,-50%) scale(1.5)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    ring.style.transform   = 'translate(-50%,-50%) scale(1)';
  });
});

// ─── Modal ────────────────────────────────────────────────────────────────────
function openCalc() {
  document.getElementById('calcModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeCalc() {
  document.getElementById('calcModal').classList.remove('active');
  document.body.style.overflow = '';
}
function closeCalcOnBg(e) {
  if (e.target === document.getElementById('calcModal')) closeCalc();
}

// ─── Calculator Logic ─────────────────────────────────────────────────────────
let expression     = '';
let justCalculated = false;

const exprEl   = document.getElementById('expression');
const resultEl = document.getElementById('result');

function formatDisplay(expr) {
  return expr
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/-/g,  ' − ');
}

function appendChar(char) {
  const ops = ['+', '-', '*', '/'];
  if (justCalculated) {
    if (!ops.includes(char)) expression = '';
    justCalculated = false;
  }
  if (ops.includes(char) && ops.includes(expression.slice(-1))) {
    expression = expression.slice(0, -1);
  }
  if (char === '.') {
    const parts = expression.split(/[+\-*/]/);
    if (parts[parts.length - 1].includes('.')) return;
  }
  expression += char;
  exprEl.textContent = formatDisplay(expression);
  resultEl.classList.remove('error');
}

function clearAll() {
  expression = '';
  exprEl.textContent   = '';
  resultEl.textContent = '0';
  resultEl.classList.remove('error');
  justCalculated = false;
}

function backspace() {
  if (justCalculated) { clearAll(); return; }
  expression = expression.slice(0, -1);
  exprEl.textContent = formatDisplay(expression);
  if (!expression) resultEl.textContent = '0';
}

function calculate() {
  if (!expression) return;
  try {
    let res = Function('"use strict"; return (' + expression + ')')();
    if (res === Infinity || isNaN(res)) {
      resultEl.textContent = 'Erro';
      resultEl.classList.add('error');
      return;
    }
    resultEl.textContent = Number.isInteger(res) ? res : parseFloat(res.toFixed(10));
    resultEl.classList.remove('error');
    resultEl.classList.remove('flash');
    void resultEl.offsetWidth;
    resultEl.classList.add('flash');
    expression     = String(res);
    justCalculated = true;
  } catch (e) {
    resultEl.textContent = 'Erro';
    resultEl.classList.add('error');
  }
}

document.addEventListener('keydown', e => {
  if (!document.getElementById('calcModal').classList.contains('active')) return;
  if (e.key >= '0' && e.key <= '9') appendChar(e.key);
  else if (e.key === '+') appendChar('+');
  else if (e.key === '-') appendChar('-');
  else if (e.key === '*') appendChar('*');
  else if (e.key === '/') { e.preventDefault(); appendChar('/'); }
  else if (e.key === '.') appendChar('.');
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace') backspace();
  else if (e.key === 'Escape') closeCalc();
});