// @ts-nocheck
gsap.registerPlugin(ScrollTrigger);

// ── LENIS SMOOTH SCROLL ──
try {
  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);
} catch(e) { console.warn('Lenis unavailable:', e); }

// ── CURSOR ──
const ring = document.getElementById('cur-ring');
const dot  = document.getElementById('cur-dot');
document.addEventListener('mousemove', e => {
  gsap.to(dot,  { x: e.clientX, y: e.clientY, duration: .08, ease: 'none' });
  gsap.to(ring, { x: e.clientX, y: e.clientY, duration: .55, ease: 'power2.out' });
});
document.querySelectorAll('button,a,.filter-tab,.proto-row,.case-card,.sb-item,.nav-link,.report-type-card,.finding-row').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
});

// ── SCRAMBLE UTILITY ──
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_@#$';
function scramble(el, finalText, duration) {
  duration = duration || 1000;
  if (!el) return;
  const orig = finalText;
  let frame = 0;
  const totalFrames = duration / 30;
  el.textContent = orig.split('').map(() => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
  const iv = setInterval(() => {
    frame++;
    const progress = frame / totalFrames;
    el.textContent = orig.split('').map((c, i) => {
      if (c === ' ' || c === '_') return c;
      if (i / orig.length < progress) return c;
      return CHARS[Math.floor(Math.random() * CHARS.length)];
    }).join('');
    if (frame >= totalFrames) { el.textContent = orig; clearInterval(iv); }
  }, 30);
}

// ── SPLIT CHARS ──
function splitChars(text) {
  return text.split('').map(c =>
    `<span class="char" style="display:inline-block">${c === ' ' ? '&nbsp;' : c}</span>`
  ).join('');
}

// ── SIDEBAR TOGGLE (GSAP) ──
const sbToggle  = document.getElementById('sb-toggle');
const sbSidebar = document.getElementById('sidebar');
const sbMain    = document.getElementById('main');
const SB_W      = 256;
let sbOpen      = false; // default: collapsed

// Set initial collapsed state immediately (before paint)
if (sbSidebar) gsap.set(sbSidebar, { width: 0, overflow: 'hidden' });
if (sbMain)    gsap.set(sbMain,    { marginLeft: 0 });
if (sbToggle)  gsap.set(sbToggle,  { left: 0 });

function sbSetIcon() {
  const poly = sbToggle ? sbToggle.querySelector('polyline') : null;
  if (!poly) return;
  // open → point left (hide), closed → point right (show)
  poly.setAttribute('points', sbOpen ? '7,2 3,5 7,8' : '3,2 7,5 3,8');
}
sbSetIcon();

function isMobile() { return window.innerWidth <= 768; }

if (sbToggle) {
  sbToggle.addEventListener('click', () => {
    sbOpen = !sbOpen;
    const dur = 0.38;
    const ease = 'power2.inOut';
    gsap.to(sbSidebar, { width: sbOpen ? SB_W : 0, duration: dur, ease });
    gsap.to(sbToggle,  { left:  sbOpen ? SB_W : 0, duration: dur, ease });
    // Di mobile: sidebar overlay — main TIDAK bergerak
    if (!isMobile()) {
      gsap.to(sbMain, { marginLeft: sbOpen ? SB_W : 0, duration: dur, ease });
    }
    sbSetIcon();
  });
  sbToggle.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
  sbToggle.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
}

// Saat resize: reset margin main agar konsisten
window.addEventListener('resize', () => {
  if (!sbMain || !sbToggle) return;
  if (isMobile()) {
    gsap.set(sbMain, { marginLeft: 0 });
  } else if (sbOpen) {
    gsap.set(sbMain, { marginLeft: SB_W });
  }
});

// ── SYSTEM_LOGIN BUTTON ──
document.querySelectorAll('.nav-btn').forEach(btn => {
  if (btn.textContent.trim() === 'SYSTEM_LOGIN') {
    btn.addEventListener('click', () => {
      const curtainEl = document.getElementById('curtain');
      if (curtainEl) {
        gsap.to(curtainEl, {
          scaleX: 1, duration: .45, ease: 'expo.inOut',
          transformOrigin: 'left',
          onComplete: () => { window.location.href = 'login.html'; }
        });
      } else {
        window.location.href = 'login.html';
      }
    });
  }
});

// ── PAGE TRANSITION (cross-page navigation) ──
const curtain = document.getElementById('curtain');

document.querySelectorAll('[data-nav]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    // Check if same page
    const current = window.location.href.split('/').pop() || 'index.html';
    const target  = href.split('/').pop();
    if (target === current) return;
    e.preventDefault();
    gsap.to(curtain, {
      scaleX: 1,
      duration: .45,
      ease: 'expo.inOut',
      transformOrigin: 'left',
      onComplete: () => { window.location.href = href; }
    });
  });
});

// ── CURTAIN EXIT (runs on non-preloader pages) ──
// index.html has a preloader — skip. Other pages: curtain starts at scaleX(1)
if (!document.getElementById('preloader')) {
  gsap.set(curtain, { scaleX: 1, transformOrigin: 'right' });
  window.addEventListener('DOMContentLoaded', () => {
    gsap.to(curtain, {
      scaleX: 0,
      duration: .5,
      ease: 'expo.inOut',
      delay: .05,
      onComplete: () => { if (typeof window.initPage === 'function') window.initPage(); }
    });
  });
} else {
  // ── PRELOADER (index.html only) ──
  const preNum    = document.getElementById('pre-num');
  const preBar    = document.getElementById('pre-bar');
  const preStatus = document.getElementById('pre-status');
  const preLogo   = document.getElementById('pre-logo');
  const statusMsgs = [
    'INITIALIZING BIOMETRIC ARRAYS...',
    'CALIBRATING RETINAL SCANNER...',
    'LOADING PROTOCOL DATABASE...',
    'ESTABLISHING SECURE LINK...',
    'SYSTEM_READY'
  ];
  gsap.from('.pre-corner', { opacity: 0, scale: .5, stagger: .1, duration: .4, ease: 'power2.out', delay: .2 });
  scramble(preLogo, 'CLINICAL_SENTINEL_V.1.0', 800);
  let statusIdx = 0;
  const statusInterval = setInterval(() => {
    statusIdx = Math.min(statusIdx + 1, statusMsgs.length - 1);
    gsap.to(preStatus, { opacity: 0, y: -6, duration: .2, onComplete: () => {
      preStatus.textContent = statusMsgs[statusIdx];
      gsap.fromTo(preStatus, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .25 });
    }});
  }, 600);
  const proxy = { val: 0 };
  gsap.to(proxy, {
    val: 100, duration: 3, ease: 'power1.inOut', delay: .3,
    onUpdate() {
      const v = Math.floor(proxy.val);
      preNum.innerHTML = String(v).padStart(2,'0') + '<span style="font-size:48px;opacity:.6">%</span>';
      preBar.style.width = v + '%';
    },
    onComplete() {
      clearInterval(statusInterval);
      gsap.to('#preloader', { opacity: 0, duration: .08, yoyo: true, repeat: 3, onComplete: () => {
        gsap.to('#preloader', { yPercent: -100, duration: .9, ease: 'expo.inOut', onComplete: () => {
          document.getElementById('preloader').style.display = 'none';
          if (typeof window.initPage === 'function') window.initPage();
        }});
      }});
    }
  });
}

// ── BFCACHE FIX: reset GSAP states saat browser restore halaman dari back/forward cache ──
// Tanpa ini, elemen yang di-set opacity:0 oleh gsap.from() akan tetap tersembunyi
// karena ScrollTrigger (once:true) tidak fire ulang saat page di-restore.
window.addEventListener('pageshow', function(e) {
  if (!e.persisted) return; // hanya berlaku saat restore dari bfcache
  ScrollTrigger.getAll().forEach(st => st.kill());
  gsap.utils.toArray([
    '.data-table tbody tr',
    '.alert-card',
    '.proto-card',
    '.case-card',
    '.checklist-item',
    '.audit-row',
    '.metric-card',
    '.scan-node',
    '.finding-row',
    '#retina-box',
    '#hero-badge',
    '.hero-sub',
    '#hero-ctas > *',
    '#hero-line1 .char',
    '#hero-line2 .char'
  ].join(',')).forEach(el => gsap.set(el, { clearProps: 'all' }));
  if (typeof window.initPage === 'function') window.initPage();
});

// ── FILTER TABS (archive) ──
document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    document.querySelectorAll('.case-card').forEach(card => {
      const show = filter === 'ALL' || card.dataset.status === filter;
      gsap.to(card, { opacity: show ? 1 : .15, scale: show ? 1 : .97, duration: .3 });
    });
  });
});

// ── TREND BARS (compliance) ──
function renderTrendBars() {
  const row = document.getElementById('trend-row');
  if (!row) return;
  const vals = [97.2,98.1,99.0,98.8,99.4,99.7,99.9,100,99.8,99.5,98.7,99.2,99.6,100,99.9,98.4,99.1,99.8,100,99.7,99.3,98.9,99.6,99.8,100,99.9,98.6,99.4,99.7,100];
  row.innerHTML = vals.map(v => {
    const h   = ((v - 95) / 5) * 100;
    const col = v < 98 ? 'var(--red)' : v < 99.5 ? '#f5a623' : '#4caf7d';
    return `<div class="trend-col"><div class="trend-bar" style="height:80px;"><div class="fill trend-fill" style="height:0%;background:${col};" data-h="${h}"></div></div></div>`;
  }).join('');
}
function animateTrendBars() {
  document.querySelectorAll('.trend-fill').forEach((el, i) => {
    gsap.to(el, { height: el.dataset.h + '%', duration: .8, ease: 'power2.out', delay: i * 0.03 });
  });
}
