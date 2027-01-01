// The browser inside the app can't show ProRes, but macOS can read it. So the Mac's own converter,
// avconvert, makes an H.264 copy for Atlas to play. The original is only ever read.
const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Readable } = require('node:stream');

const TOOL = process.env.ATLAS_AVCONVERT || '/usr/bin/avconvert'; // the other one is for tests off a Mac
let folder = null, running = null;

// resolves to { id } for the finished copy, or { error }
function convert(file) {
  stop();
  if (typeof file !== 'string' || !path.isAbsolute(file)) return { error: 'no file' };
  folder = folder || fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-prores-'));
  const id = crypto.randomUUID(), copy = path.join(folder, id + '.mov');
  return new Promise((done) => {
    let said = '';
    const job = running = spawn(TOOL, ['--source', file, '--output', copy, '--preset', 'PresetHighestQuality'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const listen = (bytes) => { said = (said + bytes).slice(-400); };
    job.stdout.on('data', listen);
    job.stderr.on('data', listen);
    const end = (error) => {
      if (running === job) running = null;
      if (error) fs.rmSync(copy, { force: true });
      done(error ? { error } : { id });
    };
    job.on('error', (e) => end(e.message));
    job.on('close', (code) => end(code === 0 && fs.existsSync(copy) ? null : said.trim() || 'stopped'));
  });
}

function stop() { if (running) running.kill(); }

// gives the page its copy, then clears it away: the page keeps its own
function hand(id) {
  const copy = folder && /^[\w-]+$/.test(id) ? path.join(folder, id + '.mov') : '';
  if (!copy || !fs.existsSync(copy)) return new Response('', { status: 404 });
  const size = fs.statSync(copy).size, stream = fs.createReadStream(copy);
  stream.on('close', () => fs.rmSync(copy, { force: true }));
  return new Response(Readable.toWeb(stream), { headers: { 'content-type': 'video/mp4', 'content-length': String(size) } });
}

function cleanUp() {
  stop();
  if (folder) fs.rmSync(folder, { recursive: true, force: true });
}

module.exports = { convert, stop, hand, cleanUp };
