/* ==========================================================
   simulation.js – shared simulation toolkit
   - App.icon      : line icons used across the interface
   - App.Sound     : short synthesised sound effects (no audio files)
   - App.Anim      : purposeful micro-animations (respects reduced motion)
   - App.Drag      : pointer drag-and-drop with tap / keyboard fallback
   - App.Avatar    : the characters as AI-generated pictures, one per mood
   - App.meter()   : animated meter markup + App.setMeter()
   ========================================================== */
(() => {
  'use strict';
  const App = window.App = window.App || {};

  /* ---------- icons (24px line icons) ---------- */
  const ICONS = {
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
    restart: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4 3.5v4.8h4.8"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    report: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    /* stage icons */
    deal: '<path d="M12 3v18M5 21h14"/><path d="M4 8h16"/><path d="M4 8l-2.5 6a3 3 0 0 0 5 0zM20 8l-2.5 6a3 3 0 0 0 5 0z"/>',
    ear: '<path d="M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.5"/><path d="M10 10a2 2 0 0 1 4 0"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    team: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M10.5 20a5.5 5.5 0 0 1 11 0"/>',
    script: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 14h7M9 17h4"/>',
    handshake: '<path d="M2 11l4-4 4 2 2-1 4 1 4 4-5 5-3-2-2 2-3-3z"/><path d="M10 9l3 3"/>',
    question: '<circle cx="12" cy="12" r="10"/><path d="M9.2 9.2a2.9 2.9 0 1 1 4.1 2.7c-.8.4-1.3 1-1.3 1.9v.6"/><path d="M12 17.6v.1"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/>',
    split: '<path d="M12 3v18"/><circle cx="12" cy="12" r="8"/>'
  };
  App.icon = (name, cls = '') =>
    `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

  /* ---------- small DOM helpers ---------- */
  App.el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  App.esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  App.wait = (ms) => new Promise((r) => setTimeout(r, App.Anim.reduced() ? Math.min(ms, 60) : ms));
  /* a seeded random number generator, so each learner gets their own (repeatable) variation */
  App.rng = (seed) => () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  /* ---------- sound effects (Web Audio, no files) ---------- */
  let actx = null;
  const SEQ = {
    tap: [[660, .05]], move: [[520, .05]], ok: [[660, .08], [880, .12]],
    bad: [[240, .12], [190, .16]], win: [[523, .09], [659, .09], [784, .09], [1046, .22]],
    open: [[440, .06], [560, .08]], pop: [[900, .04]], deal: [[392, .08], [523, .08], [659, .16]]
  };
  App.Sound = {
    play(kind) {
      if (App.State?.get().muted) return;
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
      } catch (e) { return; }
      let t = actx.currentTime;
      (SEQ[kind] || SEQ.tap).forEach(([f, d]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bad' ? 'triangle' : 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(.16, t + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .02);
        t += d * .9;
      });
    }
  };

  /* ---------- micro-animations ---------- */
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  App.Anim = {
    reduced: () => !!reduce?.matches,
    pop(el) {
      if (!el?.animate || this.reduced()) return;
      el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
    },
    shake(el) {
      if (!el?.animate || this.reduced()) return;
      el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 360 });
    },
    rise(el, delay = 0) {
      if (!el?.animate || this.reduced()) return;
      el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }
  };

  /* ---------- drag-and-drop (tap and keyboard still work as clicks) ---------- */
  App.Drag = {
    attach(el, opt) {
      el.addEventListener('pointerdown', (e) => {
        if (e.button > 0 || (opt.enabled && !opt.enabled())) return;
        const sx = e.clientX, sy = e.clientY, rect = el.getBoundingClientRect();
        const gx = sx - rect.left, gy = sy - rect.top;
        let dragging = false, ghost = null, over = null;
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        const move = (ev) => {
          if (!dragging && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) {
            dragging = true;
            ghost = el.cloneNode(true);
            ghost.removeAttribute('id');
            ghost.classList.add('drag-ghost');
            Object.assign(ghost.style, { width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, transform: `scale(${App.scale || 1})` });
            document.body.appendChild(ghost);
            el.classList.add('is-dragging');
            opt.onStart?.();
          }
          if (!dragging) return;
          ev.preventDefault();
          ghost.style.left = `${ev.clientX - gx}px`;
          ghost.style.top = `${ev.clientY - gy}px`;
          let t = document.elementFromPoint(ev.clientX, ev.clientY);
          t = t?.closest ? t.closest(opt.drop || '[data-drop]') : null;
          if (t !== over) { over?.classList.remove('is-over'); over = t; over?.classList.add('is-over'); }
        };
        const end = (ev, cancelled) => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', up);
          el.removeEventListener('pointercancel', cancel);
          over?.classList.remove('is-over');
          ghost?.remove();
          el.classList.remove('is-dragging');
          if (dragging) {
            el._suppressClick = true;
            setTimeout(() => { el._suppressClick = false; }, 0);
            if (!cancelled) opt.onDrop(over, ev);
          }
        };
        const up = (ev) => end(ev, false);
        const cancel = (ev) => end(ev, true);
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', cancel);
      });
      if (opt.onClick) el.addEventListener('click', (e) => { if (!el._suppressClick) opt.onClick(e); });
    }
  };

  /* ---------- meters ---------- */
  App.meter = (id, label, value = 0, cls = '') =>
    `<div class="meter ${cls}" data-meter="${id}"><span class="meter__label">${label}</span>` +
    `<span class="meter__track"><span class="meter__fill" style="width:${value}%"></span></span>` +
    `<b class="meter__val">${Math.round(value)}</b></div>`;
  App.setMeter = (root, id, value) => {
    const m = root.querySelector(`[data-meter="${id}"]`);
    if (!m) return;
    const v = Math.max(0, Math.min(100, value));
    m.querySelector('.meter__fill').style.width = `${v}%`;
    m.querySelector('.meter__val').textContent = Math.round(v);
    m.classList.toggle('is-high', v >= 80);
    m.classList.toggle('is-low', v < 35);
  };
  /* =====================================================================
     App.Avatar – the characters, as AI-generated pictures
     (Assets/Images/Characters/<id>-<mood>.webp).
       mood : happy | neutral | sad | upset | think      talk : true shows the talking picture
     ===================================================================== */
  /* PROJECT:BEGIN – this project's own settings; everything outside these marks is the shared shell and must not change */
  /* the characters of this project: id -> name. Pictures: Assets/Images/Characters/<id>-<mood>.webp (6 moods each) */
  const PEOPLE = {
    kabir: { name: 'Kabir' }
  };
  /* PROJECT:END */
  const MOODS = ['happy', 'neutral', 'sad', 'upset', 'think', 'talk'];
  App.Avatar = {
    PEOPLE,
    name: (id) => PEOPLE[id]?.name || id,
    src(id, mood = 'neutral') { return `Assets/Images/Characters/${id}-${MOODS.includes(mood) ? mood : 'neutral'}.webp`; },
    svg(id, o = {}) {
      const p = PEOPLE[id];
      if (!p) return '';
      let mood = o.talk ? 'talk' : (o.mood || 'neutral');
      if (mood === 'surprised') mood = 'happy';
      if (o.arms === 'crossed' && mood !== 'happy') mood = 'upset';
      return `<img class="avatar avatar--${id} is-${mood}" src="${App.Avatar.src(id, mood)}" alt="${p.name}, ${mood === 'talk' ? 'talking' : mood}" draggable="false">`;
    },
    /* warm the browser cache so mood changes swap instantly */
    preload(ids) { ids.forEach((id) => MOODS.forEach((m) => { const i = new Image(); i.src = App.Avatar.src(id, m); })); }
  };

  /* generated object and icon pictures */
  App.pic = (name, alt = '', cls = '') => `<img class="pic ${cls}" src="${name.includes('/') ? name : `Assets/Images/Objects/${name}.webp`}" alt="${alt}" draggable="false">`;
  App.ico = (name, alt = '', cls = '') => `<img class="picon ${cls}" src="Assets/Icons/${name}.webp" alt="${alt}" draggable="false">`;
})();
