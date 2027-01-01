/* Change what the tool is made of. Metal in the top bar opens a tray of plates, dials and buttons: drag one
   onto a part (you see it while you hold it there), tap one and then the part, or double-click it to use
   it everywhere. Atlas, Kodec and Dead Air share this file; each says what its parts are in FINISH. */
(function () {
  'use strict';
  const F = window.FINISH;
  const LIT = { titanium: 1, silver: 1, white: 1 };
  const SETS = [
    ['metal', 'Metals', [['titanium', 'Titanium'], ['black', 'Black'], ['silver', 'Silver'], ['graphite', 'Graphite'], ['burnt', 'Burnt'], ['white', 'White']]],
    ['dial', F.dialsName || 'Dials', [['titanium', 'Titanium'], ['black', 'Black'], ['silver', 'Silver'], ['burnt', 'Burnt'], ['white', 'White'], ['titanium ridged', 'Ridged titanium'], ['black ridged', 'Ridged black'], ['silver ridged', 'Ridged silver'], ['burnt ridged', 'Ridged burnt'], ['white ridged', 'Ridged white']]],
    ['key', 'Buttons', [['titanium', 'Titanium'], ['black', 'Black'], ['silver', 'Silver'], ['graphite', 'Graphite'], ['burnt', 'Burnt']]],
  ];
  if (F.smooth) SETS[1][2] = SETS[1][2].filter((d) => !/ridged/.test(d[0]));
  const NAME = { metal: {}, dial: {}, key: {} };
  SETS.forEach(([t, , list]) => list.forEach(([id, n]) => { NAME[t][id] = n; }));
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  // ------------------------------------------------------------ what each part wears
  let mix = {};
  const parts = () => F.parts.flatMap((p) => [...document.querySelectorAll(p.el)].map((node) => [p, node]));
  function wear(m) {
    for (const [p, node] of parts()) {
      const w = { ...p.wears, ...(m[p.id] || {}) };
      node.dataset.part = p.id;
      if (w.metal) { node.dataset.metal = w.metal; node.classList.toggle('lit', !!LIT[w.metal]); }
      if (w.dial) { const [c, edge] = w.dial.split(' '); node.dataset.dial = c; node.dataset.edge = edge || 'smooth'; }
      if (w.key) node.dataset.key = w.key; else delete node.dataset.key;
    }
    if (F.onchange) F.onchange();
  }
  // only what this file knows about is ever put on the page
  function clean(m) {
    const out = {};
    for (const p of F.parts) for (const t of p.takes) { const v = m && m[p.id] && m[p.id][t]; if (typeof v === 'string' && Object.hasOwn(NAME[t], v)) (out[p.id] = out[p.id] || {})[t] = v; }
    return out;
  }
  const read = () => { try { return clean(JSON.parse(localStorage.getItem(F.store) || '{}')); } catch (e) { return {}; } };
  const listeners = [];
  const past = [];
  function set(next, from) {
    if (!from) { past.push(copy(mix)); if (past.length > 60) past.shift(); }
    mix = clean(next);
    wear(mix);
    try { localStorage.setItem(F.store, JSON.stringify(mix)); } catch (e) { /* private window: it lasts until you leave */ }
    if (from !== 'load') listeners.forEach((fn) => fn(copy(mix)));
    paint();
  }
  mix = read();
  wear(mix);

  // ------------------------------------------------------------ the tray
  const btn = document.querySelector(F.button), tray = el('section', 'fin-tray'), tip = el('p', 'fin-tip');
  tray.hidden = true;
  tray.setAttribute('aria-label', 'Metal');
  const head = el('div', 'fin-head');
  const mk = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; head.append(b); return b; };
  head.append(el('b', '', 'Metal'));
  const undoB = mk('Undo', () => { if (past.length) set(past.pop(), 'undo'); });
  const resetB = mk('Reset', () => set({}));
  mk('Done', () => open(false), 'fin-done');
  tray.append(head, tip);
  const face = (t, id) => {
    const [c, edge] = id.split(' ');
    if (t === 'metal') { const i = el('i', 'fin-plate' + (LIT[id] ? ' lit' : '')); i.dataset.metal = id; return i; }
    if (t === 'key') { const i = el('i', 'fin-pill'); i.dataset.key = id; return i; }
    if (F.smooth) { const i = el('i', 'fin-grip'); i.dataset.dial = c; return i; }
    const k = el('i', 'knob fin-dial'); k.dataset.dial = c;
    if (edge) { const w = el('span'); w.dataset.edge = edge; k.append(el('i', 'knob-cap')); w.append(k); return w; }
    k.append(el('i', 'knob-cap'));
    return k;
  };
  const chips = [];
  for (const [t, title, list] of SETS) {
    const row = el('div', 'fin-row'), set_ = el('div', 'fin-set');
    set_.style.setProperty('--n', list.length > 6 ? 5 : list.length);
    row.append(el('h3', '', title), set_);
    for (const [id, name] of list) {
      const b = el('button', 'fin-chip');
      b.type = 'button'; b.title = name;
      b.append(face(t, id), el('span', '', name));
      b._p = { t, id, name };
      chips.push(b);
      set_.append(b);
    }
    tray.append(row);
  }
  document.body.append(tray);

  let held = null, hit = null;
  const REST = 'Drag one onto any part. Double-click to use it everywhere.';
  const say = (a, b) => { tip.textContent = a; if (b) { const s = el('b', '', b); tip.prepend(s, ' '); } };
  function paint() {
    undoB.disabled = !past.length;
    resetB.disabled = !Object.keys(mix).length;
    chips.forEach((c) => c.setAttribute('aria-pressed', held === c._p));
    document.body.classList.toggle('fin-held', !!held);
  }
  function place() {
    const s = document.querySelector(F.stage).getBoundingClientRect(), small = innerWidth <= 900;
    const w = small ? innerWidth - 16 : Math.min(560, Math.max(430, s.width - 40));
    tray.style.width = w + 'px';
    const h = tray.offsetHeight;
    tray.style.left = (small ? 8 : Math.max(8, s.left + (s.width - w) / 2)) + 'px';
    tray.style.top = (small ? innerHeight - h - 8 : Math.max(8, Math.min(s.top + (s.height - h) / 2, innerHeight - h - 8))) + 'px';
  }
  function open(on) {
    held = null;
    tray.hidden = !on;
    document.body.classList.toggle('fin-on', on);
    btn.setAttribute('aria-pressed', on);
    if (on) { wear(mix); say(REST); place(); }
    paint();
  }
  btn.onclick = () => open(tray.hidden);
  addEventListener('resize', () => { if (!tray.hidden) place(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !tray.hidden) { e.stopPropagation(); if (held) { held = null; say(REST); paint(); } else open(false); } }, true);

  // ------------------------------------------------------------ putting one on a part
  function partAt(x, y, t) {
    for (let n = document.elementFromPoint(x, y); n; n = n.parentElement) {
      if (n === tray) return null;
      if (!n.dataset || !n.dataset.part) continue;
      const p = F.parts.find((q) => q.id === n.dataset.part);
      if (p.takes.includes(t)) return p;
    }
    return null;
  }
  const withPart = (m, p, pick) => { const n = copy(m); (n[p.id] = n[p.id] || {})[pick.t] = pick.id; return n; };
  function everywhere(pick) {
    const n = copy(mix);
    F.parts.forEach((p) => { if (p.takes.includes(pick.t)) (n[p.id] = n[p.id] || {})[pick.t] = pick.id; });
    set(n);
    say('is on every part now.', pick.name);
  }
  function over(p, pick) {
    if (p === hit) return;
    hit = p;
    document.querySelectorAll('.fin-hit').forEach((n) => n.classList.remove('fin-hit'));
    wear(p ? withPart(mix, p, pick) : mix);
    if (p) document.querySelectorAll(p.el).forEach((n) => n.classList.add('fin-hit'));
    say(p ? 'on ' + p.name + '. Let go to keep it.' : REST, p ? pick.name : '');
  }
  function put(p, pick) { hit = null; document.querySelectorAll('.fin-hit').forEach((n) => n.classList.remove('fin-hit')); set(withPart(mix, p, pick)); say('on ' + p.name + '.', pick.name); }

  let lastTap = 0, lastChip = null;
  chips.forEach((c) => {
    c.onpointerdown = (e) => {
      if (e.button) return;
      e.preventDefault();
      c.focus({ preventScroll: true });
      const pick = c._p, x0 = e.clientX, y0 = e.clientY;
      let ghost = null;
      const move = (m) => {
        if (!ghost) {
          if (Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return;
          held = null; paint();
          ghost = el('div', 'fin-ghost'); ghost.append(face(pick.t, pick.id)); document.body.append(ghost);
          document.body.classList.add('fin-drag');
        }
        ghost.style.transform = `translate(${m.clientX}px, ${m.clientY}px)`;
        over(partAt(m.clientX, m.clientY, pick.t), pick);
      };
      const end = (u) => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
        if (ghost) {
          ghost.remove(); document.body.classList.remove('fin-drag');
          const p = u.type === 'pointerup' ? hit : null;
          if (p) put(p, pick); else { hit = pick; over(null, pick); }
          return;
        }
        if (u.type !== 'pointerup') return;
        const twice = lastChip === c && performance.now() - lastTap < 420;
        lastTap = twice ? 0 : performance.now(); lastChip = c;
        if (twice) { held = null; everywhere(pick); return; }
        held = held === pick ? null : pick;
        say(held ? 'picked. Now press the part you want it on.' : REST, held ? pick.name : '');
        paint();
      };
      addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    };
    // from the keyboard, Enter uses it everywhere
    c.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); everywhere(c._p); } };
  });
  // with one picked, the next press on a part puts it there instead of working the tool
  ['pointerdown', 'mousedown', 'click', 'dblclick'].forEach((type) => addEventListener(type, (e) => {
    if (!held || tray.hidden || tray.contains(e.target)) return;
    const p = partAt(e.clientX, e.clientY, held.t);
    if (!p) return;
    e.preventDefault(); e.stopPropagation();
    if (type === 'click') put(p, held);
  }, true));
  // the tray moves by its title
  head.onpointerdown = (e) => {
    if (e.button || e.target.closest('button')) return;
    const r = tray.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const move = (m) => { tray.style.left = Math.max(-r.width + 90, Math.min(innerWidth - 90, m.clientX - dx)) + 'px'; tray.style.top = Math.max(0, Math.min(innerHeight - 50, m.clientY - dy)) + 'px'; };
    const end = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', end); };
    addEventListener('pointermove', move); addEventListener('pointerup', end);
  };
  paint();
  // redraw: for a tool that draws its panels again
  window.Finish = { get: () => copy(mix), load: (m) => set(m, 'load'), on: (fn) => listeners.push(fn), redraw: () => wear(mix), open };
})();
