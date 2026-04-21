/* ============================================================
   K-VRC · script.js — single-file bundle
   ------------------------------------------------------------
   이 파일은 다음 섹션들을 IIFE로 분리 관리한다.
     S0  · motion gate & environment
     S1  · Lenis smooth scroll · GSAP ticker 연동
     S2  · Nav scroll state · TOC spy · 3줄 요약 토글
     S3  · Cursor follower · Magnetic buttons
     S4  · Reveal · Number counters · Text typing · Card tilt
     S5  · Bridge line reveal + scrub bind
     S6  · Hero 3-beat timeline (kicker → mask → hold)
     S7  · Background WebGL shader (Three.js) + particles
     S8  · Why Now horizontal pin · warm hue shift · live D-day
     S9  · Gap Venn morph · priority bubbles · accordion
     S10 · Tracks hue morph · Layer stack reveal · RQ type
     S11 · Roadmap Gantt fill · TRL polyline · external deps
     S12 · Consortium d3-force graph · filter tabs · panel
     S13 · KPI tabs · radial gauges · ROI area draw
     S14 · CTA particle burst · persona indicator glow
   ============================================================ */

/* THREE.js는 index.html의 <script src="three.min.js">로 로드되어 window.THREE 노출. file:// 단독 실행 지원을 위해 classic script (ES module import 미사용). */

/* ============================================================
   S0 · motion gate
   ============================================================ */
const MQ_MOBILE = window.matchMedia('(max-width: 768px)');
const MQ_REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
const SHOULD_DISABLE_WEBGL = MQ_MOBILE.matches || MQ_REDUCE.matches;
const SHOULD_DISABLE_LENIS = MQ_REDUCE.matches;

if (SHOULD_DISABLE_WEBGL) {
  document.body.classList.add('bg-fallback');
  // Destroy the bg canvas element early — avoid idle WebGL context/GPU memory on mobile or reduced-motion.
  const _bg = document.querySelector('#bg');
  if (_bg) _bg.remove();
}
if (MQ_REDUCE.matches) {
  window.gsap && gsap.globalTimeline.timeScale(0.01);
}

/* ============================================================
   S1 · Lenis + GSAP ticker
   ============================================================ */
(() => {
  if (SHOULD_DISABLE_LENIS || typeof Lenis === 'undefined') return;
  const lenis = new Lenis({
    duration: 1.1,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    // Lenis 1.3.x — syncTouch replaces smoothTouch. false = native touch scroll.
    syncTouch: false,
  });
  window.__lenis = lenis;
  lenis.on('scroll', () => window.ScrollTrigger && ScrollTrigger.update());
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length <= 1) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -72, duration: 1.3 });
    });
  });
})();

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   S2 · Nav · TOC scrollspy · 3줄 요약 토글
   ============================================================ */
(() => {
  const nav = document.querySelector('#nav');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const sections = document.querySelectorAll('.section[data-section]');
  const tocLinks = document.querySelectorAll('.toc a, .nav-link');
  const setActive = id => {
    tocLinks.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'));
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) setActive(e.target.getAttribute('data-section'));
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
  sections.forEach(s => io.observe(s));

  // 3줄 요약 토글
  const toggle = document.querySelector('#toc-summary-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const active = toggle.getAttribute('aria-pressed') === 'true';
      toggle.setAttribute('aria-pressed', String(!active));
      document.body.classList.toggle('show-summary', !active);
    });
  }
})();

/* ============================================================
   S3 · Cursor follower · Magnetic
   ============================================================ */
(() => {
  if (MQ_MOBILE.matches) {
    const c = document.querySelector('#cursor');
    if (c) c.style.display = 'none';
    return;
  }
  const cursor = document.querySelector('#cursor');
  if (!cursor) return;
  let mx = -100, my = -100, cx = -100, cy = -100;
  window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  const loop = () => {
    cx += (mx - cx) * 0.22;
    cy += (my - cy) * 0.22;
    cursor.style.transform = `translate(${cx - 12}px, ${cy - 12}px)`;
    requestAnimationFrame(loop);
  };
  loop();
  document.querySelectorAll('a, button, [data-magnetic], [data-tilt]').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
  });

  // Magnetic buttons
  document.querySelectorAll('[data-magnetic]').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(btn, { x: x * 0.25, y: y * 0.25, duration: 0.3, ease: 'power3.out' });
    });
    btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.4)' }));
  });
})();

/* ============================================================
   S4 · Reveal · Number counters · RQ typing · Card tilt
   ============================================================ */
(() => {
  // [data-reveal]
  gsap.utils.toArray('[data-reveal]').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
      y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
    });
  });

  // Number counters
  const fmt = n => n.toLocaleString('ko-KR');
  gsap.utils.toArray('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (MQ_REDUCE.matches) { el.textContent = fmt(target); return; }
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 85%',
      onEnter: () => {
        gsap.to(obj, {
          v: target, duration: 1.4, ease: 'power2.out',
          onUpdate: () => el.textContent = decimals ? obj.v.toFixed(decimals) : fmt(Math.round(obj.v)),
        });
      },
    });
  });

  // RQ text typing
  gsap.utils.toArray('.rq-text').forEach(el => {
    const text = el.dataset.type || '';
    el.textContent = '';
    ScrollTrigger.create({
      trigger: el, start: 'top 80%', once: true,
      onEnter: () => {
        let i = 0;
        const step = () => {
          el.textContent = text.slice(0, i++);
          if (i <= text.length) setTimeout(step, 28);
        };
        step();
      },
    });
  });

  // Card tilt
  if (!MQ_MOBILE.matches && !MQ_REDUCE.matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      let rafId = 0;
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const y = ((e.clientY - r.top) / r.height - 0.5) * -10;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${y}deg)`;
        });
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }
})();

/* ============================================================
   S5 · Bridge reveal + scrub bind
   ============================================================ */
(() => {
  gsap.utils.toArray('.bridge').forEach(b => {
    gsap.fromTo(b, { y: 24, opacity: 0 }, {
      y: 0, opacity: 0.85, duration: 0.56, ease: 'power3.out',
      scrollTrigger: { trigger: b, start: 'top 78%', toggleActions: 'play none none reverse' },
    });
    // next-section scrub bind → bridge opacity 0.85 → 0.3
    const next = b.nextElementSibling;
    if (next && next.classList.contains('section')) {
      ScrollTrigger.create({
        trigger: next, start: 'top 70%', end: 'top 20%',
        onUpdate: self => {
          const o = 0.85 - self.progress * 0.55;
          gsap.set(b, { opacity: o });
        },
      });
    }
  });
})();

/* ============================================================
   S6 · Hero 3-beat timeline (kicker → mask reveal → hold)
   ============================================================ */
const HERO_UNIFORMS = {
  u_beat_pulse: 0,
  u_morph_factor: 0,
  u_noise_scale: 1.4,
  u_accent_strength: 0.6,
};
(() => {
  const kicker = document.querySelector('.t-kicker');
  const lines  = gsap.utils.toArray('.t-hero .line > span, .t-hero .line');
  const hold   = document.querySelector('.t-hold');
  const uline  = document.querySelector('.t-hold .underline');
  if (!kicker || !hold) return;

  gsap.set(kicker, { y: 60, autoAlpha: 0 });
  gsap.set(hold,   { y: 40, autoAlpha: 0 });
  if (uline) gsap.set(uline, { scaleX: 0, transformOrigin: '0 50%' });
  document.querySelectorAll('.t-hero .line').forEach(ln => {
    gsap.set(ln, { clipPath: 'inset(0 0 100% 0)' });
    ln.style.willChange = 'clip-path';
  });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.25 });
  tl
    // Beat A — kicker
    .to(kicker, { y: 0, autoAlpha: 1, duration: 0.3 })
    .to(HERO_UNIFORMS, { u_beat_pulse: 1, duration: 0.14 }, 0.15)
    .to(HERO_UNIFORMS, { u_beat_pulse: 0, duration: 0.14 }, 0.3)
    .to(HERO_UNIFORMS, { u_morph_factor: 0.3, duration: 0.45 }, 0)
    // Beat B — mask reveal 3 lines
    .to('.t-hero .line', {
      clipPath: 'inset(0 0 0% 0)',
      duration: 0.72,
      stagger: 0.18,
      ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
    }, '+=0.15')
    .to(HERO_UNIFORMS, { u_noise_scale: 1.8, duration: 2.0 }, '<')
    // Beat C — hold + underline
    .to(hold, { y: 0, autoAlpha: 1, duration: 0.6 }, '-=0.3')
    .to(HERO_UNIFORMS, { u_accent_strength: 0.9, duration: 0.3 }, '<')
    .to(HERO_UNIFORMS, { u_accent_strength: 0.6, duration: 0.3 })
    .to(uline, { scaleX: 1, duration: 0.6, ease: 'power2.out' }, '-=0.6')
    .to(HERO_UNIFORMS, { u_morph_factor: 0.5, duration: 0.6 }, '<');
})();

/* ============================================================
   S7 · Background WebGL shader + particles
   ============================================================ */
const BG = {
  uniforms: null,
  renderer: null,
  scene: null,
  camera: null,
  particlePoints: null,
  morphTargets: null,
};
(async () => {
  if (SHOULD_DISABLE_WEBGL) return;

  const canvas = document.querySelector('#bg');
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (e) {
    document.body.classList.add('bg-fallback'); return;
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Inlined shaders (see index.html <script id="shader-*">) — enables `file://` single-file execution.
  const fragSrc = (document.getElementById('shader-frag')?.textContent || '').trim();
  const vertSrc = (document.getElementById('shader-vert')?.textContent || '').trim();
  if (!fragSrc || !vertSrc) { console.error('[S7] inline shaders missing'); return; }

  const uniforms = {
    u_time:             { value: 0 },
    u_resolution:       { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    u_mouse:            { value: new THREE.Vector2(0.5, 0.5) },
    u_color_a:          { value: new THREE.Color('#0B0D12') },
    u_color_b:          { value: new THREE.Color('#6EE7FF') },
    u_color_c:          { value: new THREE.Color('#FF6B6B') },
    u_accent_strength:  { value: 0.6 },
    u_beat_pulse:       { value: 0.0 },
    u_noise_scale:      { value: 1.4 },
    u_grain:            { value: 0.05 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: vertSrc, fragmentShader: fragSrc,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  scene.add(quad);

  // Particles — 400 points morphing between three silhouettes (tooth / arm / char)
  const N = 400;
  const positions = new Float32Array(N * 3);
  const tooth     = new Float32Array(N * 3);
  const arm       = new Float32Array(N * 3);
  const game      = new Float32Array(N * 3);

  // Procedural targets (parametric). Normalized to ±0.9 NDC.
  for (let i = 0; i < N; i++) {
    const t = i / N;
    // Tooth — blob silhouette: two stacked radial bulges (crown + root)
    const ang = t * Math.PI * 2;
    const crownR = 0.35 + 0.08 * Math.sin(ang * 3);
    tooth[i*3+0] =  0.0 + Math.cos(ang) * crownR * 1.1;
    tooth[i*3+1] =  0.15 + Math.sin(ang) * crownR - 0.35 * (t > 0.5 ? 1 : 0);
    tooth[i*3+2] =  0;
    // Arm — vertical jointed line with elbow bend
    const s = t * 2 - 1;
    const bend = 0.2 * Math.sin(t * Math.PI * 2);
    arm[i*3+0] = 0.3 * s + bend;
    arm[i*3+1] = 0.7 * s;
    arm[i*3+2] = 0;
    // Game char — heart-like lissajous
    const a2 = t * Math.PI * 2;
    game[i*3+0] = 0.42 * Math.sin(a2 * 2) * Math.cos(a2);
    game[i*3+1] = 0.42 * Math.sin(a2 * 3);
    game[i*3+2] = 0;
    // Initial fluid floating
    positions[i*3+0] = (Math.random() - 0.5) * 1.6;
    positions[i*3+1] = (Math.random() - 0.5) * 1.0;
    positions[i*3+2] = 0;
  }
  BG.morphTargets = { tooth, arm, game };

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x6EE7FF, size: 0.025, transparent: true, opacity: 0.7,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geom, particleMat);
  scene.add(points);

  BG.uniforms = uniforms; BG.renderer = renderer; BG.scene = scene; BG.camera = camera; BG.particlePoints = points;

  const clock = new THREE.Clock();
  let heroProgress = 0;
  ScrollTrigger.create({
    trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.5,
    onUpdate: self => { heroProgress = self.progress; },
  });

  const tick = () => {
    const t = clock.getElapsedTime();
    uniforms.u_time.value = t;
    uniforms.u_beat_pulse.value = HERO_UNIFORMS.u_beat_pulse;
    uniforms.u_noise_scale.value = HERO_UNIFORMS.u_noise_scale;
    uniforms.u_accent_strength.value = HERO_UNIFORMS.u_accent_strength;

    // particle float + morph
    const pos = geom.attributes.position.array;
    const morph = HERO_UNIFORMS.u_morph_factor;
    // pick target based on heroProgress (0-0.33 tooth, 0.33-0.66 arm, 0.66-1 game)
    let A, B, mix;
    if (heroProgress < 0.33) { A = BG.morphTargets.tooth; B = BG.morphTargets.arm; mix = heroProgress / 0.33; }
    else if (heroProgress < 0.66) { A = BG.morphTargets.arm; B = BG.morphTargets.game; mix = (heroProgress - 0.33) / 0.33; }
    else { A = BG.morphTargets.game; B = BG.morphTargets.tooth; mix = (heroProgress - 0.66) / 0.34; }

    for (let i = 0; i < N; i++) {
      const idx = i * 3;
      const tx = A[idx] * (1 - mix) + B[idx] * mix;
      const ty = A[idx+1] * (1 - mix) + B[idx+1] * mix;
      // blend between free-float and target via morph factor
      const fx = Math.sin(t * 0.6 + i * 0.13) * 0.25;
      const fy = Math.cos(t * 0.5 + i * 0.11) * 0.15;
      pos[idx]   = fx * (1 - morph) + tx * morph;
      pos[idx+1] = fy * (1 - morph) + ty * morph;
    }
    geom.attributes.position.needsUpdate = true;
    points.rotation.z = Math.sin(t * 0.05) * 0.04;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();

  // pointer → u_mouse
  window.addEventListener('pointermove', e => {
    uniforms.u_mouse.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
  });
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
  });
})();

/* ============================================================
   S8 · Why Now — horizontal pin + warm hue shift + live D-day
   ============================================================ */
(() => {
  // horizontal pin
  const pin = document.querySelector('#timelinePin');
  const track = document.querySelector('#timelineTrack');
  const rail = document.querySelector('.timeline-rail');
  if (pin && rail && !MQ_MOBILE.matches) {
    const getDistance = () => Math.max(0, rail.scrollWidth - window.innerWidth + 120);
    gsap.to(rail, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin, pin: true, start: 'top top',
        end: () => `+=${getDistance() + 200}`, scrub: 0.8, invalidateOnRefresh: true,
      },
    });
  }

  // Warm hue shift on shader u_color_b
  if (BG.uniforms || !SHOULD_DISABLE_WEBGL) {
    const lerpColor = (from, to, p) => {
      const a = new THREE.Color(from), b = new THREE.Color(to);
      return a.lerp(b, p);
    };
    ScrollTrigger.create({
      trigger: '#why', start: 'top center', end: 'bottom center', scrub: 0.5,
      onUpdate: self => {
        if (!BG.uniforms) return;
        const p = self.progress;
        const c = p < 0.6
          ? lerpColor('#6EE7FF', '#FFD166', p / 0.6)
          : lerpColor('#FFD166', '#7a2e2e', (p - 0.6) / 0.4);
        BG.uniforms.u_color_b.value.copy(c);
      },
      onLeaveBack: () => BG.uniforms && BG.uniforms.u_color_b.value.set('#6EE7FF'),
    });
  }

  // Live D-day & Q-close badge. 기준 — 2026-04-21 KST (과제 기획 게재일), D-day = 시작일까지 남은 전체 일수(ceil).
  const startDate = new Date('2026-09-01T00:00:00+09:00');
  const windowClose = new Date('2027-11-01T00:00:00+09:00');
  const now = new Date();
  const days = Math.max(0, Math.ceil((startDate - now) / 86400000));
  const quartersLeft = Math.max(0, Math.ceil((windowClose - now) / (86400000 * 90)));
  document.querySelectorAll('#d-day, #d-day-timeline, #live-dday').forEach(el => el.textContent = `D-${days}`);
  const q = document.querySelector('#live-qclose');
  if (q) q.textContent = `Q-${quartersLeft}`;

  // live-badge visible only in why section
  const badge = document.querySelector('.live-badge');
  if (badge) {
    ScrollTrigger.create({
      trigger: '#why', start: 'top 70%', end: 'bottom 20%',
      onEnter: () => badge.classList.add('is-visible'),
      onLeave: () => badge.classList.remove('is-visible'),
      onEnterBack: () => badge.classList.add('is-visible'),
      onLeaveBack: () => badge.classList.remove('is-visible'),
    });
  }
})();

/* ============================================================
   S9 · Gap Venn morph + priority bubbles
   ============================================================ */
(() => {
  const a = document.querySelector('.venn__c--a');
  const b = document.querySelector('.venn__c--b');
  const c = document.querySelector('.venn__c--c');
  if (!a || !b || !c) return;
  gsap.fromTo(a, { attr: { cx: 120 }, opacity: 0 }, {
    attr: { cx: 180 }, opacity: 1, duration: 1.2,
    scrollTrigger: { trigger: '.venn', start: 'top 70%' },
  });
  gsap.fromTo(b, { attr: { cx: 360 }, opacity: 0 }, {
    attr: { cx: 300 }, opacity: 1, duration: 1.2, delay: 0.1,
    scrollTrigger: { trigger: '.venn', start: 'top 70%' },
  });
  gsap.fromTo(c, { attr: { cy: 300 }, opacity: 0 }, {
    attr: { cy: 220 }, opacity: 1, duration: 1.2, delay: 0.2,
    scrollTrigger: { trigger: '.venn', start: 'top 70%' },
  });

  gsap.fromTo('.priority-radar .b',
    { scale: 0, transformOrigin: '50% 50%' },
    {
      scale: 1, duration: 0.9, stagger: 0.15, ease: 'elastic.out(1, 0.5)',
      scrollTrigger: { trigger: '.priority-radar', start: 'top 75%' },
    });
})();

/* ============================================================
   S10 · Tracks — hue morph + layer stack reveal
   ============================================================ */
(() => {
  const TRACK_COLORS = {
    o1: { b: '#E64966', c: '#F5EEE6', a: 0.70 },
    o2: { b: '#4ADEDE', c: '#2B2D36', a: 0.55 },
    o3: { b: '#B16CEA', c: '#FF5CAA', a: 0.75 },
  };
  document.querySelectorAll('.track-panel').forEach(panel => {
    const tr = panel.getAttribute('data-track');
    ScrollTrigger.create({
      trigger: panel, start: 'top 60%', end: 'bottom 40%',
      onEnter:     () => applyTrack(tr),
      onEnterBack: () => applyTrack(tr),
    });
    // layer stack reveal
    const layers = panel.querySelectorAll('.layer');
    ScrollTrigger.create({
      trigger: panel, start: 'top 70%',
      onEnter: () => {
        layers.forEach((l, i) => setTimeout(() => l.classList.add('is-visible'), i * 120));
      },
    });
  });

  function applyTrack(tr) {
    document.body.setAttribute('data-active-track', tr);
    if (!BG.uniforms || !TRACK_COLORS[tr]) return;
    const t = TRACK_COLORS[tr];
    gsap.to(BG.uniforms.u_color_b.value, { r: hex(t.b,0), g: hex(t.b,1), b: hex(t.b,2), duration: 1.4, ease: 'power2.inOut' });
    gsap.to(BG.uniforms.u_color_c.value, { r: hex(t.c,0), g: hex(t.c,1), b: hex(t.c,2), duration: 1.4, ease: 'power2.inOut' });
    gsap.to(BG.uniforms.u_accent_strength, { value: t.a, duration: 1.2 });
  }

  // Leave tracks — restore cyan baseline
  ScrollTrigger.create({
    trigger: '#tracks', start: 'bottom 50%',
    onLeave: () => {
      document.body.removeAttribute('data-active-track');
      if (!BG.uniforms) return;
      gsap.to(BG.uniforms.u_color_b.value, { r: 0.431, g: 0.906, b: 1.0,  duration: 1.2 });
      gsap.to(BG.uniforms.u_color_c.value, { r: 1.0,   g: 0.42,  b: 0.42, duration: 1.2 });
      gsap.to(BG.uniforms.u_accent_strength, { value: 0.6, duration: 1.0 });
    },
  });
})();

function hex(s, idx) {
  const h = s.replace('#','');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c+c).join('') : h, 16);
  return ((n >> (16 - idx*8)) & 0xff) / 255;
}

/* ============================================================
   S11 · Roadmap — Gantt fill + TRL draw
   ============================================================ */
(() => {
  const bars = gsap.utils.toArray('.gantt .bar');
  if (bars.length) {
    ScrollTrigger.create({
      trigger: '.gantt', start: 'top 72%',
      onEnter: () => {
        bars.forEach((b, i) => setTimeout(() => b.classList.add('is-filled'), i * 130));
      },
    });
  }
  const trl = document.querySelector('#trlLine');
  if (trl) {
    ScrollTrigger.create({
      trigger: '.trl-steps', start: 'top 78%',
      onEnter: () => trl.classList.add('is-drawn'),
    });
  }
})();

/* ============================================================
   S12 · Consortium — d3-force graph + filter tabs
   ============================================================ */
(() => {
  const svg = document.querySelector('#network');
  if (!svg) return;
  const W = 800, H = 520;
  // Inlined JSON (see index.html <script id="consortium-data">) — enables `file://` single-file execution.
  try {
    const el = document.getElementById('consortium-data');
    const data = JSON.parse(el ? el.textContent : '{"nodes":[],"links":[]}');
    renderGraph(data, svg, W, H);
    fillRRTable(data);
  } catch (e) {
    console.error('[S12] inline consortium JSON parse failed', e);
  }

  function renderGraph(data, svgEl, W, H) {
    const d3sel = (typeof d3 !== 'undefined') ? d3 : null;
    if (!d3sel || !d3sel.forceSimulation) return;

    const nodes = data.nodes.map(n => ({ ...n }));
    const links = data.links.map(l => ({ ...l }));

    const sim = d3sel.forceSimulation(nodes)
      .force('link', d3sel.forceLink(links).id(d => d.id).distance(l => (l.source.hub || l.target.hub) ? 150 : 180).strength(0.6))
      .force('charge', d3sel.forceManyBody().strength(-320))
      .force('center', d3sel.forceCenter(W/2, H/2))
      .force('collide', d3sel.forceCollide(32));

    const s = d3sel.select(svgEl);
    s.selectAll('*').remove();

    const linkG = s.append('g').attr('class', 'links');
    const nodeG = s.append('g').attr('class', 'nodes');

    const linkSel = linkG.selectAll('line').data(links).join('line').attr('class', 'link');

    const nodeSel = nodeG.selectAll('g').data(nodes).join('g')
      .attr('class', d => 'node' + (d.hub ? ' is-hub' : ''))
      .attr('data-tracks', d => (d.tracks || []).join(','))
      .attr('data-id', d => d.id)
      .call(d3sel.drag()
        .on('start', (e,d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag',  (e,d) => { d.fx = e.x; d.fy = e.y; })
        .on('end',   (e,d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));

    nodeSel.each(function(d) {
      const g = d3sel.select(this);
      const r = d.hub ? 26 : 18;
      if (d.type === 'univ') {
        g.append('circle').attr('r', r).attr('fill', '#141821').attr('stroke', d.hub ? '#6EE7FF' : '#8A94A6').attr('stroke-width', d.hub ? 2 : 1);
      } else if (d.type === 'clinic') {
        g.append('rect').attr('x', -r).attr('y', -r).attr('width', r*2).attr('height', r*2).attr('rx', 4).attr('fill', '#141821').attr('stroke', '#FF6B6B').attr('stroke-width', 1);
        g.append('path').attr('d', `M${-r/2} 0 H${r/2} M0 ${-r/2} V${r/2}`).attr('stroke', '#FF6B6B').attr('stroke-width', 2);
      } else if (d.type === 'industry') {
        g.append('rect').attr('x', -r).attr('y', -r).attr('width', r*2).attr('height', r*2).attr('rx', 8).attr('fill', '#141821').attr('stroke', '#FFD166').attr('stroke-width', 1);
      } else if (d.type === 'standard') {
        g.append('polygon').attr('points', `0,${-r} ${r},${r} ${-r},${r}`).attr('fill', '#141821').attr('stroke', '#4ADEDE').attr('stroke-width', 1);
      }
      g.append('text').attr('text-anchor', 'middle').attr('dy', r + 14).text(d.short);
    });

    nodeSel.on('mouseenter', (e, d) => showPanel(d));
    nodeSel.on('click',       (e, d) => showPanel(d));

    sim.on('tick', () => {
      linkSel
        .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
      nodeSel.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // filter tabs
    document.querySelectorAll('.filter').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        const f = btn.dataset.filter;
        if (f === 'all') {
          svgEl.classList.remove('is-filtered');
          nodeSel.classed('dim', false);
          linkSel.classed('dim', false);
        } else {
          svgEl.classList.add('is-filtered');
          nodeSel.classed('dim', d => !(d.tracks || []).includes(f));
          linkSel.classed('dim', d => {
            const a = d.source.tracks || d.source; const b = d.target.tracks || d.target;
            const aA = Array.isArray(a) ? a : (d.source.tracks||[]);
            const bA = Array.isArray(b) ? b : (d.target.tracks||[]);
            return !(aA.includes(f) || bA.includes(f));
          });
        }
      });
    });
  }

  function showPanel(d) {
    const panel = document.querySelector('#node-panel');
    if (!panel) return;
    panel.innerHTML = `
      <p class="t-caption">${d.type.toUpperCase()} · ${(d.tracks||[]).join(' · ')}</p>
      <h4>${d.name}</h4>
      <dl class="kv">
        <dt>역할</dt><dd>${d.role || '-'}</dd>
        <dt>MM/년</dt><dd>${d.mm || '-'}</dd>
        <dt>ID</dt><dd>${d.id}</dd>
      </dl>`;
  }

  function fillRRTable(data) {
    const tb = document.querySelector('#rr-body');
    if (!tb) return;
    tb.innerHTML = data.nodes.map(n => `
      <tr>
        <td>${n.name}</td>
        <td>${(n.tracks||[]).join(' · ')}</td>
        <td>${n.role || ''}</td>
        <td>${n.mm || ''}</td>
      </tr>`).join('');
  }
})();

/* ============================================================
   S13 · KPI tabs + radial gauges + ROI draw
   ============================================================ */
(() => {
  // Tabs
  document.querySelectorAll('.kpi-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.tab;
      document.querySelectorAll('.kpi-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
      document.querySelectorAll('.kpi-pane').forEach(p => p.classList.toggle('active', p.dataset.tab === key));
      // re-trigger gauges in the visible pane
      fillGauges();
    });
  });

  // Gauges
  function fillGauges() {
    const CIRC = 326.7; // 2·π·52
    document.querySelectorAll('.kpi-pane.active .gauge').forEach(g => {
      const v = parseFloat(g.dataset.gauge || '0');
      const off = CIRC * (1 - Math.min(1, Math.max(0, v/100)));
      g.style.setProperty('--target', off + 'px');
      requestAnimationFrame(() => g.classList.add('is-filled'));
    });
  }

  ScrollTrigger.create({
    trigger: '#kpi .kpi-dashboard', start: 'top 75%',
    onEnter: () => fillGauges(),
  });

  // ROI draw
  ScrollTrigger.create({
    trigger: '.roi-chart', start: 'top 75%',
    onEnter: () => document.querySelector('.roi-chart')?.classList.add('is-drawn'),
  });
})();

/* ============================================================
   S14 · CTA — particle burst on "Get in touch"
   ============================================================ */
(() => {
  const btn = document.querySelector('#ctaBurst');
  if (!btn) return;
  btn.addEventListener('click', e => {
    if (MQ_REDUCE.matches) return;
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed; left:0; top:0; width:100vw; height:100vh; pointer-events:none; z-index:80;`;
    c.width = window.innerWidth; c.height = window.innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const parts = Array.from({length: 140}, () => {
      const a = Math.random() * Math.PI * 2;
      const s = 2 + Math.random() * 5;
      return { x: cx, y: cy, vx: Math.cos(a)*s, vy: Math.sin(a)*s, life: 1, col: ['#6EE7FF','#FF6B6B','#FFD166','#7BEF9C'][Math.floor(Math.random()*4)] };
    });
    let raf;
    const step = () => {
      ctx.fillStyle = 'rgba(11,13,18,0.12)'; ctx.fillRect(0,0,c.width,c.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= 0.018;
        if (p.life <= 0) return;
        ctx.fillStyle = p.col; ctx.globalAlpha = p.life;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI*2); ctx.fill();
      });
      if (parts.some(p => p.life > 0)) raf = requestAnimationFrame(step);
      else { cancelAnimationFrame(raf); c.remove(); }
    };
    step();
  });
})();

/* ============================================================
   refresh ScrollTrigger after layout stabilizes
   ============================================================ */
window.addEventListener('load', () => {
  setTimeout(() => ScrollTrigger.refresh(), 200);
});

