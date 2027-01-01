// Atlas CRT app core: engine, the timeline, effective parameters (automation and macros), media
// loading, render loop, transport and preview sizing. The controls are in rack.js, the automation
// lanes in timeline.js and the interface settings in settings.js.
(function () {
  const { MACROS, GROUPS, DEFAULTS, BY_KEY } = window.AtlasParams;
  const Auto = window.AtlasAuto;
  const $ = (id) => document.getElementById(id);
  const canvas = $('out');
  const K = (window.Atlas = {});

  let engine;
  try {
    engine = new window.AtlasEngine(canvas);
  } catch (err) {
    // the browser knows WebGL2 but won't start it: usually the GPU crashed earlier and it's been shut off
    const off = 'WebGL2RenderingContext' in window;
    $('app').innerHTML = '<div class="fatal"><h2></h2><p></p><p class="fineprint"></p></div>';
    const [head, body, detail] = $('app').querySelectorAll('.fatal > *');
    head.textContent = off ? 'Your browser’s graphics are off' : 'Atlas CRT needs WebGL2';
    body.textContent = off
      ? 'Atlas draws with the graphics card, and this browser isn’t letting it. ' + window.AtlasBoot.QUIT
      : 'This browser could not start the GPU renderer. Open the page in a current Chrome, Edge, Safari or Firefox.';
    detail.textContent = String(err.message || err).slice(0, 400);
    window.AtlasBoot.done();
    return;
  }
  K.engine = engine;
  engine.tape.onfail = () => toast('The VHS tape stage could not start in this browser.');
  engine.onraster = () => updateBadge();
  const notice = window.AtlasBoot;
  engine.onfail = (err) => {
    notice.done();
    notice.say('Atlas couldn’t start its effects', 'This browser’s graphics turned one down. Try updating the browser, or open Atlas in another one. (' +
      String(err.message || err).slice(0, 160) + ')', { label: 'Reload Atlas', run: () => location.reload() });
  };

  // The browser can take the GPU away: another app used it up, the driver crashed, or the Mac switched
  // cards. It usually gives it back within a second and the engine rebuilds itself. If that keeps
  // happening, or it never comes back, say so instead of leaving a dead picture.
  let losses = [], held = false;
  engine.onlost = () => {
    const now = performance.now();
    losses = [...losses.filter((t) => now - t < 60000), now];
    held = losses.length > 2;
    notice.done();
    clipNotice = false; // this one matters more
    notice.say('Your graphics stopped', 'Waiting for the browser to start them again. Your look is safe.');
    clearTimeout(engine.onlost.t);
    engine.onlost.t = setTimeout(() => {
      notice.say('Your graphics are still off', notice.QUIT + ' Your look is saved.', { label: 'Reload Atlas', run: () => location.reload() });
    }, 8000);
    K.emit('gpulost');
  };
  engine.onrestored = () => {
    clearTimeout(engine.onlost.t);
    K.redraw();
    if (!held) { notice.hide(); return; }
    notice.say('Your graphics keep stopping', 'This may be more than they can do right now. Close other graphics apps, or pick a smaller Output under Render, then try again.',
      { label: 'Try Again', run: () => { held = false; losses = []; notice.hide(); K.redraw(); } });
  };
  engine.colorKeys = Object.values(BY_KEY).filter((c) => c.color).map((c) => c.k);

  const state = (K.state = {
    params: { ...DEFAULTS },
    enabled: window.AtlasFx.enabledOf(null), // effect -> false when it's switched off in the chain
    chain: {}, // effects that stay in the chain even while they do nothing
    look: null,
    quality: 'SD',
    out: '1080',
    split: 0.5,
    compare: false,
    playing: true,
    auto: {}, // key -> { mode: 'keys' or 'lfo', off, keys, lfo }, see automation.js
    micro: {}, // key -> stutter, jitter, spike and drift settings, see automation.js
    length: 10, // seconds of timeline for photos and the test card
    ratio: 0,   // picture shape, width over height; 0 keeps the source's
    fit: 'fill',
  });
  let clock = 0, frame = 0, last = performance.now();

  // ------------------------------------------------------------ helpers
  // action: { label, run } adds a button, such as Undo, and gives it longer on screen
  function toast(msg, action) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    if (action) {
      const b = K.el('button', 'toast-act', action.label);
      b.type = 'button';
      b.onclick = () => { t.hidden = true; action.run(); };
      t.append(b);
    }
    toast.timer = setTimeout(() => { t.hidden = true; }, action ? 7000 : 3200);
  }
  K.toast = toast;

  const fmtTime = (s) => {
    s = Math.max(0, s || 0);
    return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  };
  // with hundredths, for the running time
  K.fmtClock = (s) => {
    s = Math.max(0, s || 0);
    return fmtTime(s) + '.' + String(Math.floor((s % 1) * 100)).padStart(2, '0');
  };

  K.store = store;
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  // small interface helpers, shared by the panels
  K.el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  K.icon = (name, cls) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i' + (cls ? ' ' + cls : ''));
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#' + name);
    s.append(u);
    return s;
  };
  // a segmented control: items are [value, label]; returns set(value) to move it from outside
  K.segmented = (host, items, value, onChange, cls) => {
    const seg = K.el('div', 'segmented' + (cls ? ' ' + cls : ''));
    seg.setAttribute('role', 'tablist');
    seg.style.setProperty('--n', items.length);
    const thumb = K.el('span', 'segment-thumb');
    const buttons = items.map(([v, label]) => {
      const b = K.el('button', 'segment', label);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.onclick = () => { set(v); onChange(v); };
      seg.append(b);
      return b;
    });
    seg.append(thumb);
    function set(v) {
      const i = items.findIndex(([x]) => x === v);
      seg.style.setProperty('--i', Math.max(0, i));
      buttons.forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
    }
    set(value);
    host.replaceChildren(seg);
    return set;
  };

  const listeners = {};
  K.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
  K.emit = (ev, arg) => (listeners[ev] || []).forEach((fn) => fn(arg));

  // how this person has arranged the interface
  K.ui = Object.assign({
    theme: 'dark', accent: '', textSize: 1, rackSide: 'right', rackW: 356, browserW: 244, tlPos: 'bottom', tlH: 236,
    snap: 'frame', laneH: {}, laneSize: 'm',
  }, store('atlas.ui') || {});
  K.saveUi = () => store('atlas.ui', K.ui);

  // ------------------------------------------------------------ the timeline
  // Keyframes and LFOs run on one timeline: the video's own time, or for photos and the test card a
  // loop as long as state.length. Exports play the same timeline, so they repeat the preview.
  let tl = 0; // the timeline for photos and the test card, in seconds
  K.timelineLength = () => (src.kind === 'video' ? src.el.duration || 1 : state.length);
  K.timeNow = () => (src.kind === 'video' ? src.el.currentTime : tl);
  K.seek = (t) => {
    t = Math.max(0, Math.min(t, K.timelineLength()));
    // setting currentTime starts a new seek even to the same time, and the frame is unreadable until it ends
    if (src.kind === 'video') { if (Math.abs(src.el.currentTime - t) > 1e-6) src.el.currentTime = t; }
    else tl = t;
  };
  K.live = {};

  K.effective = function () {
    const p = { ...state.params };
    const clamp = (c, v) => Math.min(c.max, Math.max(c.min, v));
    const t = K.timeNow();
    for (const k in state.auto) {
      const a = state.auto[k], c = BY_KEY[k];
      if (!c || c.opts || c.color || a.off) { delete K.live[k]; continue; }
      p[k] = K.live[k] = Auto.valueOf(a, p[k], c, t);
    }
    for (const k in state.micro) {
      const c = BY_KEY[k];
      if (c && Auto.microOn(state.micro[k])) p[k] = K.live[k] = Auto.microAt(state.micro[k], p[k], c, t);
    }
    for (const m of MACROS) {
      const f = p[m.k];
      delete p[m.k];
      if (Math.abs(f - 1) < 1e-4) continue;
      for (const k of m.keys) {
        const c = BY_KEY[k], n = c.n !== undefined ? c.n : c.min;
        p[k] = clamp(c, n + (p[k] - n) * f);
      }
    }
    const dirt = 1 - p.clean;
    for (const g of GROUPS) for (const c of g.controls) if (c.dirt) p[c.k] *= dirt;
    for (const f of window.AtlasFx.LIST) {
      if (state.enabled[f.id] === false) for (const k of f.keys) if (BY_KEY[k].n !== undefined) p[k] = BY_KEY[k].n;
    }
    delete p.clean;
    return p;
  };

  // ------------------------------------------------------------ sources
  const src = (K.src = { kind: null, el: null, name: 'atlas', w: 0, h: 0, url: null, audio: null });
  let actx = null;

  function testCard() {
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 720;
    const g = c.getContext('2d');
    const bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
    const rev = ['#0000c0', '#131313', '#c000c0', '#131313', '#00c0c0', '#131313', '#c0c0c0'];
    c.draw = (t) => {
      const W = 1280, H = 720, bw = W / 7;
      bars.forEach((b, i) => { g.fillStyle = b; g.fillRect(i * bw, 0, bw + 1, H * 0.62); });
      rev.forEach((b, i) => { g.fillStyle = b; g.fillRect(i * bw, H * 0.62, bw + 1, H * 0.08); });
      const ramp = g.createLinearGradient(0, 0, W, 0);
      ramp.addColorStop(0, '#000'); ramp.addColorStop(1, '#fff');
      g.fillStyle = ramp; g.fillRect(0, H * 0.7, W * 0.62, H * 0.3);
      g.fillStyle = '#ffffff'; g.fillRect(W * 0.62, H * 0.7, W * 0.13, H * 0.3);
      g.fillStyle = '#000'; g.fillRect(W * 0.75, H * 0.7, W * 0.25, H * 0.3);
      // fine verticals to show bleed and the mask
      g.fillStyle = '#fff';
      for (let x = 0; x < 80; x += 4) g.fillRect(W * 0.8 + x * 2, H * 0.74, 2, H * 0.12);
      // moving ball for persistence and shake
      const bx = W / 2 + Math.sin(t * 1.3) * W * 0.34, by = H * 0.34 + Math.cos(t * 2.1) * H * 0.12;
      g.beginPath(); g.arc(bx, by, 34, 0, Math.PI * 2);
      g.fillStyle = '#fff6e0'; g.fill();
      // title plate
      g.fillStyle = 'rgba(0,0,0,0.78)'; g.fillRect(W * 0.28, H * 0.42, W * 0.44, H * 0.17);
      g.fillStyle = '#ffffff';
      g.font = '96px "VT323", "Courier New", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('ATLAS CRT', W / 2, H * 0.48);
      g.font = '34px "VT323", "Courier New", monospace';
      const f = Math.floor(t * 30);
      const tc = [Math.floor(f / 108000), Math.floor(f / 1800) % 60, Math.floor(f / 30) % 60, f % 30].map((n) => String(n).padStart(2, '0')).join(':');
      g.fillStyle = '#3dff72'; g.fillText(tc, W / 2, H * 0.555);
    };
    c.draw(0);
    return c;
  }

  function releaseSource() {
    if (src.kind === 'video') { src.el.pause(); src.el.removeAttribute('src'); src.el.load(); }
    if (src.url) URL.revokeObjectURL(src.url);
    src.url = null; src.audio = null; src.file = null;
  }

  function useSource(kind, el, w, h, name) {
    if (clipNotice) { clipNotice = false; window.AtlasBoot.hide(); }
    Object.assign(src, { kind, el, w, h, name });
    engine.setSource(el, w, h, kind !== 'image');
    applyOutput();
    state.playing = true;
    syncTransport();
    updateBadge();
    K.emit('source');
  }

  function loadSample() {
    releaseSource();
    useSource('sample', testCard(), 1280, 720, 'test-card');
  }

  function loadImage(file) {
    const turn = ++opening;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (turn !== opening) { URL.revokeObjectURL(url); return; }
      releaseSource();
      src.url = url;
      let el = img, w = img.naturalWidth, h = img.naturalHeight;
      const cap = Math.min(4096, engine.maxTex);
      if (Math.max(w, h) > cap) {
        const s = cap / Math.max(w, h);
        el = document.createElement('canvas');
        el.width = Math.round(w * s); el.height = Math.round(h * s);
        el.getContext('2d').drawImage(img, 0, 0, el.width, el.height);
        w = el.width; h = el.height;
      }
      useSource('image', el, w, h, baseName(file.name));
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('That image could not be opened. Try a JPG, PNG or WebP.'); };
    img.src = url;
  }

  // The picture's codec, read from an MP4 or MOV file's own index: 'avc1', 'apcn'... or '' if it isn't there.
  async function codecOf(file) {
    const view = async (at, n) => new DataView(await file.slice(at, at + n).arrayBuffer());
    const word = (d, at) => String.fromCharCode(...[0, 1, 2, 3].map((i) => d.getUint8(at + i)));
    // the boxes inside from..to, as [name, where its contents start, where it ends]
    const boxes = (d, from, to) => {
      const out = [];
      for (let at = from; at + 8 <= to;) {
        const n = d.getUint32(at) || to - at;
        if (n < 8) break;
        out.push([word(d, at + 4), at + 8, Math.min(to, at + n)]);
        at += n;
      }
      return out;
    };
    const inside = (d, box, name) => box && boxes(d, box[1], box[2]).find((b) => b[0] === name);
    try {
      for (let at = 0; at + 8 <= file.size;) {
        const head = await view(at, 16);
        let n = head.getUint32(0);
        if (n === 1) n = Number(head.getBigUint64(8)); // a long file's footage has a 64-bit size
        else if (n === 0) n = file.size - at;
        if (n < 8) return '';
        if (word(head, 4) !== 'moov') { at += n; continue; }
        const d = await view(at, Math.min(n, 64 << 20));
        for (const trak of boxes(d, 8, d.byteLength).filter((b) => b[0] === 'trak')) {
          const mdia = inside(d, trak, 'mdia'), hdlr = inside(d, mdia, 'hdlr');
          if (!hdlr || word(d, hdlr[1] + 8) !== 'vide') continue;
          const stsd = inside(d, inside(d, inside(d, mdia, 'minf'), 'stbl'), 'stsd');
          return stsd ? word(d, stsd[1] + 12) : '';
        }
        return '';
      }
    } catch (e) { /* not a file we can read; the browser will say if it can play it */ }
    return '';
  }
  const WEB_CODECS = /^(avc[1-4]|hvc1|hev1|dvh1|dvhe|av01|vp0[89]|mp4v|jpeg|mjp[ab])$/;
  const isProRes = (codec) => /^(apc[hnso]|ap4[hx]|aprn|aprh)$/.test(codec);

  // Some browsers open a clip they can't decode as if all were well: the sound plays, the length is
  // right, and there's never a picture. Drawing it is the only way to tell.
  function hasPicture(v) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d', { willReadFrequently: true });
    try {
      g.drawImage(v, 0, 0, 16, 16);
      return g.getImageData(0, 0, 16, 16).data.some((x, i) => i % 4 === 3 && x > 0);
    } catch (e) { return false; }
  }

  let clipNotice = false; // a notice about a clip is up
  function refuseClip(name, codec) {
    clipNotice = true;
    window.AtlasBoot.say(
      isProRes(codec) ? 'This clip is ProRes' : 'This clip won’t play here',
      '“' + name + '” is ' + (isProRes(codec) ? 'in ProRes, a format' : 'in a format') + ' this browser can’t show, so your last picture is still here. ' +
        'Export it again as H.264, then open that one. In Final Cut, that’s in Share, Export File, Settings.',
      { label: 'OK', run: () => { clipNotice = false; window.AtlasBoot.hide(); } });
  }

  // The Mac app (mac/) can have macOS make a copy of a ProRes clip that plays here. Gives back the copy,
  // or null if there isn't one. Everywhere else AtlasMac doesn't exist and this is never reached.
  async function macCopy(file, wanted) {
    clipNotice = true;
    window.AtlasBoot.say('Opening your ProRes clip', 'Your Mac is making a copy of “' + file.name + '” that Atlas can play. A long clip takes a while. Your original isn’t touched.',
      { label: 'Cancel', run: () => { opening++; window.AtlasMac.stopProres(); clipNotice = false; window.AtlasBoot.hide(); } });
    try {
      const at = await window.AtlasMac.prores(file);
      if (!at || !wanted()) return null;
      const copy = new File([await (await fetch(at)).blob()], file.name, { type: 'video/mp4' });
      if (wanted()) { clipNotice = false; window.AtlasBoot.hide(); }
      return copy;
    } catch (e) { return null; }
  }

  let opening = 0; // only the last file picked gets to open
  async function loadVideo(file) {
    const turn = ++opening;
    if (window.AtlasMac) {
      const codec = await codecOf(file);
      if (isProRes(codec)) {
        const copy = await macCopy(file, () => turn === opening);
        if (turn !== opening) return;
        if (!copy) { refuseClip(file.name, codec); return; }
        file = copy;
      }
      if (turn !== opening) return;
    }
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    const codec = codecOf(file);
    v.playsInline = true; v.loop = true; v.preload = 'auto';
    let settled = false;
    const close = () => {
      settled = true;
      v.onerror = null;
      v.removeAttribute('src'); v.load();
      URL.revokeObjectURL(url);
    };
    const refuse = async () => {
      if (settled) return;
      close();
      const c = await codec;
      if (turn === opening) refuseClip(file.name, c);
    };
    const open = () => {
      if (settled) return;
      if (turn !== opening || K.recording) { close(); return; }
      settled = true;
      releaseSource();
      src.url = url;
      src.file = file;
      src.audio = audioFor(v);
      useSource('video', v, v.videoWidth, v.videoHeight, baseName(file.name));
      v.play().catch(() => { state.playing = false; syncTransport(); });
    };
    v.onloadedmetadata = async () => {
      if (!v.videoWidth || !v.videoHeight) { refuse(); return; }
      const c = await codec;
      // the formats every browser knows open straight away, and report their own errors
      if (!c || WEB_CODECS.test(c)) { open(); return; }
      const began = performance.now();
      const look = () => {
        if (settled) return;
        if (v.readyState >= 2 && hasPicture(v)) open();
        else if (performance.now() - began > 2500) refuse();
        else setTimeout(look, 100);
      };
      look();
    };
    v.onerror = () => {
      if (!settled) { refuse(); return; }
      if (src.el === v) toast('This clip stopped playing partway. Try opening it again.');
    };
    v.src = url;
  }

  function audioFor(video) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const node = actx.createMediaElementSource(video);
      const gain = actx.createGain();
      const dest = actx.createMediaStreamDestination();
      node.connect(gain).connect(actx.destination);
      node.connect(dest);
      gain.gain.value = $('muteBtn').getAttribute('aria-pressed') === 'true' ? 0 : 1;
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return { gain, dest };
    } catch (e) {
      return null;
    }
  }

  const baseName = (n) => (n.replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim() || 'atlas').slice(0, 60);

  function loadFile(file) {
    if (!file) return;
    if (K.recording) { toast('Finish or cancel the export first.'); return; }
    if (file.type.startsWith('video/')) loadVideo(file);
    else if (file.type.startsWith('image/')) loadImage(file);
    else toast('Atlas opens images and videos. "' + file.name + '" is neither.');
  }

  $('openBtn').onclick = () => $('file').click();
  $('file').onchange = (e) => { loadFile(e.target.files[0]); e.target.value = ''; };

  // drop a file anywhere on the page
  const vp = $('viewport'), drop = $('drop');
  let dragDepth = 0;
  document.addEventListener('dragenter', (e) => { e.preventDefault(); dragDepth++; drop.classList.add('show'); });
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; drop.classList.remove('show'); } });
  document.addEventListener('drop', (e) => {
    e.preventDefault(); dragDepth = 0; drop.classList.remove('show');
    loadFile(e.dataTransfer.files[0]);
  });
  document.addEventListener('pointerdown', () => { if (actx && actx.state === 'suspended') actx.resume().catch(() => {}); });

  // ------------------------------------------------------------ output + raster
  function applyOutput() {
    if (!src.w) return;
    const aspect = state.ratio || src.w / src.h;
    let w, h;
    if (state.out === 'source') {
      const cap = Math.min(4096, engine.maxTex);
      // the source's long side, in the shape the picture now has
      const long = Math.min(cap, Math.max(src.w, src.h));
      w = aspect >= 1 ? long : long * aspect;
      h = aspect >= 1 ? long / aspect : long;
    } else {
      const short = +state.out;
      if (aspect >= 1) { h = short; w = short * aspect; } else { w = short; h = short / aspect; }
    }
    engine.setOutput(w, h);
    fitView();
    updateBadge();
  }

  // title bar: program and source on the left, raster state on the right
  function updateBadge() {
    const r = engine.raster;
    if (!r) return;
    $('srcName').textContent = src.kind === 'sample' ? 'Test card' : src.name;
    $('badge').textContent = `${state.quality} ${r.w}×${r.h} → ${engine.expW}×${engine.expH}`;
  }

  K.setQuality = (q) => { state.quality = q; engine.setQuality(q); updateBadge(); };
  K.setOut = (o) => { state.out = o; applyOutput(); };
  K.setRatio = (ratio, fit) => {
    state.ratio = ratio;
    state.fit = fit;
    engine.setFrame(ratio, fit === 'fill');
    applyOutput();
  };

  // ------------------------------------------------------------ render loop
  K.clockNow = () => clock;
  K.hooks = [];

  // While paused, the picture only changes when something feeds it: a control, the view, a seek, a
  // new source. Each frame sums those up, and once they hold still the GPU rests instead of drawing
  // the same frame again. It keeps drawing a moment longer first, so phosphor trails fade out.
  const SETTLE_FRAMES = 90;
  let idleKey = '', settle = 0;
  function idleSignature(params, split) {
    const v = src.kind === 'video' ? src.el : null;
    return JSON.stringify(params) + '|' + [
      split, K.timeNow(), canvas.width, canvas.height, engine.outW, engine.outH, engine.expW, engine.viewW,
      engine.quality, engine.ratio, engine.fill, engine.srcDirty, engine.tape.ready,
      v ? v.readyState : '', v ? v.seeking : '', src.name, src.w, src.h,
    ].join();
  }
  K.redraw = () => { idleKey = ''; };

  // The preview draws at most 60 times a second. On a faster screen, such as a 120 Hz MacBook Pro's,
  // drawing every refresh doubles the heat. STEP is a hair under a 60th so a 60 Hz screen never misses
  // one, and a late frame isn't made up for by rushing the next. Exports are never held back.
  const STEP = 16.1, EARLY = 4;
  let due = 0;

  function tick(now) {
    requestAnimationFrame(tick);
    if (!K.recording && now < due - 1) return;
    due = Math.max(Math.min(due, now + 1) + STEP, now + STEP - EARLY); // min: a recording doesn't wait, so it can't push the next one away
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!src.el) return;
    engine.warm();
    if (held) return; // the GPU keeps stopping: nothing runs until Try Again
    if (K.offline) return; // an export is rendering frame by frame, at its own pace
    const running = state.playing || K.recording;
    if (running) {
      clock += dt; frame++;
      if (src.kind !== 'video') tl = (tl + dt) % K.timelineLength();
    }
    if (src.kind === 'sample' && running) src.el.draw(clock);
    const split = state.compare && !K.recording ? state.split : -1;
    const params = K.effective();
    const key = running ? '' : idleSignature(params, split);
    if (running || key !== idleKey) { idleKey = key; settle = SETTLE_FRAMES; }
    if (settle > 0) {
      // nothing's drawn while a program is still being built, so those frames don't count
      if (engine.render(params, clock, frame, { uSplit: split, uTl: K.timeNow() })) { settle--; notice.done(); }
    }
    K.hooks.forEach((fn) => fn(now));
    updateTime();
  }
  requestAnimationFrame(tick);

  // ------------------------------------------------------------ transport
  function syncTransport() {
    $('playBtn').replaceChildren(K.icon(state.playing ? 'i-pause' : 'i-play'));
    $('playBtn').setAttribute('aria-label', state.playing ? 'Pause' : 'Play');
    $('scrub').disabled = !src.el;
    $('muteBtn').disabled = src.kind !== 'video';
  }
  K.syncTransport = syncTransport;

  function togglePlay() {
    if (K.recording) return;
    state.playing = !state.playing;
    if (src.kind === 'video') {
      if (state.playing) src.el.play().catch(() => { state.playing = false; syncTransport(); });
      else src.el.pause();
    }
    syncTransport();
  }
  $('playBtn').onclick = togglePlay;
  K.togglePlay = togglePlay;

  let scrubbing = false;
  $('scrub').addEventListener('input', (e) => {
    if (!src.el) return;
    scrubbing = true;
    K.seek((e.target.value / 1000) * K.timelineLength());
    paintScrub();
  });
  $('scrub').addEventListener('change', () => { scrubbing = false; });

  function paintScrub() {
    const s = $('scrub');
    s.style.setProperty('--pct', (s.value / 10) + '%');
  }
  function updateTime() {
    const len = K.timelineLength(), t = K.timeNow();
    if (!scrubbing) $('scrub').value = Math.round((t / len) * 1000);
    $('time').textContent = K.fmtClock(t) + ' / ' + fmtTime(len);
    paintScrub();
  }

  $('muteBtn').replaceChildren(K.icon('i-sound'));
  $('muteBtn').onclick = () => {
    const b = $('muteBtn');
    const muted = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(muted));
    b.replaceChildren(K.icon(muted ? 'i-muted' : 'i-sound'));
    if (src.audio) src.audio.gain.gain.value = muted ? 0 : 1;
    else if (src.kind === 'video') src.el.muted = muted;
  };

  // compare split
  function placeSplit() {
    const line = $('split');
    line.hidden = !state.compare;
    if (!state.compare) return;
    const c = canvas.getBoundingClientRect(), v = vp.getBoundingClientRect();
    line.style.left = (c.left - v.left + vp.scrollLeft + c.width * state.split) + 'px';
    line.style.top = (c.top - v.top + vp.scrollTop) + 'px';
    line.style.height = c.height + 'px';
    line.style.bottom = 'auto';
  }
  K.hooks.push(placeSplit);
  function setCompare(on) {
    state.compare = on;
    $('compareBtn').setAttribute('aria-pressed', String(on));
    placeSplit();
  }
  $('compareBtn').onclick = () => setCompare(!state.compare);
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.compare) return;
    canvas.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const r = canvas.getBoundingClientRect();
      state.split = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
    };
    move(e);
    canvas.onpointermove = move;
    canvas.onpointerup = () => { canvas.onpointermove = null; };
  });

  // the transport floats over the picture, and steps back while the clip plays untouched
  const stage = vp.parentElement;
  function wake() {
    stage.classList.remove('resting');
    clearTimeout(wake.t);
    wake.t = setTimeout(() => {
      const busy = !state.playing || K.recording || stage.querySelector('#transport:hover, #transport:focus-within');
      if (busy) wake(); else stage.classList.add('resting');
    }, 2600);
  }
  ['pointermove', 'pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));
  wake();

  // Preview sizing. Fitted to the window, the canvas renders at screen resolution
  // so the mask never aliases; at 100% and while exporting it renders at full size.
  function fitView() {
    if (!engine.expW) return;
    const zoomed = vp.classList.contains('zoomed');
    const dpr = window.devicePixelRatio || 1;
    let cw, ch;
    if (zoomed) {
      cw = engine.expW / dpr; ch = engine.expH / dpr;
    } else {
      // stacked phone layout: the preview sizes itself, so fit to the screen instead
      const stacked = matchMedia('(max-width: 900px)').matches;
      const aw = Math.max(60, vp.clientWidth - (stacked ? 0 : 24));
      const ah = Math.max(60, stacked ? window.innerHeight * 0.4 : vp.clientHeight - 24);
      const s = Math.min(aw / engine.expW, ah / engine.expH);
      cw = engine.expW * s; ch = engine.expH * s;
    }
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    if (!K.recording) engine.setView(zoomed ? null : Math.ceil(cw * dpr));
    placeSplit();
  }
  K.fitView = fitView;
  new ResizeObserver(() => fitView()).observe(vp);

  $('zoomBtn').onclick = () => {
    const on = !vp.classList.contains('zoomed');
    vp.classList.toggle('zoomed', on);
    $('zoomBtn').setAttribute('aria-pressed', String(on));
    fitView();
  };
  $('fsBtn').onclick = () => {
    const req = vp.requestFullscreen || vp.webkitRequestFullscreen;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (req) Promise.resolve(req.call(vp)).catch(() => toast('Fullscreen is not available here.'));
    else toast('Fullscreen is not available here.');
  };

  // Space plays and pauses whatever was pressed last, and Enter presses the button that has the focus.
  // Only a field that takes text or a number keeps it.
  const playKey = (e) => e.code === 'Space' && !e.metaKey && !e.ctrlKey && !e.altKey
    && !e.target.closest('input:not([type=range]), textarea');
  addEventListener('keydown', (e) => {
    if (!playKey(e)) return;
    e.preventDefault();
    if (!e.repeat) togglePlay();
  }, true);
  addEventListener('keyup', (e) => { if (playKey(e)) e.preventDefault(); }, true); // a button is pressed as Space comes up

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input:not([type=range]), select, textarea') || e.metaKey || e.ctrlKey) return;
    if (e.key === 'c' || e.key === 'C') setCompare(!state.compare);
    else if (e.key === 'z' || e.key === 'Z') $('zoomBtn').click();
  });

  syncTransport();
  loadSample();
  window.addEventListener('resize', fitView);
})();
