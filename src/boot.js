// Atlas CRT start-up. Anything that asks a stuck GPU for something waits with it, and a page that waits
// is frozen, intro and all. So a worker asks first (gpu-check.js), and the app's scripts only load once
// it has an answer. Meanwhile the page stays alive, and says what it's waiting for if it takes long.
(function () {
  const VERSION = '3.3.0'; // on every file's address, so an update never mixes with older cached files
  const FILES = ['shaders', 'screen-shader', 'glitch-shader', 'vhs', 'engine', 'params', 'effects', 'automation',
    'app', 'history', 'rack', 'timeline', 'settings', 'finish-parts', 'finish', 'mp4', 'export'];
  const path = (name) => 'src/' + name + '.js?v=' + VERSION;
  const SLOW = 5000, STUCK = 15000;
  const mac = /Mac/.test(navigator.platform) && !navigator.maxTouchPoints;
  const QUIT = 'Close other graphics apps, quit this browser completely' + (mac ? ' (⌘Q)' : '') + ', then open Atlas again.';

  const box = document.getElementById('notice');
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  // action: { label, run } adds a button
  function say(title, text, action) {
    box.replaceChildren(el('h2', title), el('p', text));
    if (action) {
      const b = el('button', action.label, 'btn btn-primary btn-sm');
      b.type = 'button';
      b.onclick = action.run;
      box.append(b);
    }
    box.hidden = false;
  }
  const hide = () => { box.hidden = true; };

  const timers = [
    setTimeout(() => say('Still starting', 'Your graphics are taking longer than usual to answer.'), SLOW),
    setTimeout(() => say('Your graphics look stuck', 'Atlas is fine, but the browser’s graphics aren’t answering. ' + QUIT,
      { label: 'Reload Atlas', run: () => location.reload() }), STUCK),
  ];
  let started = false, drawn = false;
  // the first picture is up, or there's a better message than these
  function done() {
    if (drawn) return;
    drawn = true;
    timers.forEach(clearTimeout);
    hide();
  }

  function start() {
    if (started) return;
    started = true;
    FILES.forEach((name) => {
      const s = document.createElement('script');
      s.async = false; // in this order
      s.src = path(name);
      document.body.append(s);
    });
  }

  window.AtlasBoot = { say, hide, done, QUIT };

  // fetched while the check runs, so it costs no time
  FILES.forEach((name) => {
    const l = document.createElement('link');
    l.rel = 'preload'; l.as = 'script'; l.href = path(name);
    document.head.append(l);
  });
  if (!window.Worker || !window.OffscreenCanvas) { start(); return; }
  try {
    const check = new Worker(path('gpu-check'));
    check.onmessage = check.onerror = () => { check.terminate(); start(); };
  } catch (e) { start(); }
})();
