// Atlas CRT effects: what you can add to the signal chain. Each one is a set of the controls in
// params.js. The chain runs them in this order, which is the order the engine draws them in.
// id, name, cat (its place in the browser), hint, keys (its controls, main one first), and kick: the
// values it starts with when you add it, where the usual default would leave it doing nothing.
(function () {
  const { GROUPS, DEFAULTS, BY_KEY } = window.AtlasParams;
  const of = (id) => GROUPS.find((g) => g.id === id).controls.map((c) => c.k);
  // a control and everything that belongs to it
  const withDetails = (...ks) => ks.flatMap((k) => [k, ...Object.values(BY_KEY).filter((c) => c.of === k).map((c) => c.k)]);
  const fx = (id, name, cat, hint, keys, kick = {}) => ({ id, name, cat, hint, keys, kick });

  const LIST = [
    fx('pregrade', 'Pre Grade', 'Color', 'Exposure, contrast and color before anything else touches the picture.', of('pregrade')),
    fx('mosh', 'Datamosh', 'Corrupt', 'Old frames drag along with the movement, like a broken video file.', withDetails('mosh'), { mosh: 0.6 }),
    fx('vhs', 'VHS Tape', 'Tape', 'Records the picture to a real simulated tape and plays it back.', of('vhs'), { vhs: 1 }),
    fx('ntsc', 'NTSC Signal', 'Tape', 'The fine print of the tape signal: lines, filters, snow and noise. Runs with VHS Tape.', of('ntsc')),
    fx('warp', 'Warp', 'Bend', 'Bends the whole picture.', withDetails('warp'), { warp: 0.4 }),
    fx('tv', 'TV Signal', 'TV', 'Color bleed, sharpening and the cable the picture comes in on.', ['composite', 'lumaBW', 'gain', 'chroma', 'hueDrift', 'bleed', 'sharpen'], { composite: 2 }),
    fx('rgbSplit', 'RGB Split', 'TV', 'Pulls red and blue apart.', ['rgbSplit'], { rgbSplit: 0.3 }),
    fx('shake', 'Shake', 'Bend', 'The picture jitters from line to line.', ['shake'], { shake: 0.3 }),
    fx('tear', 'Tear', 'Bend', 'A torn band slides through the picture.', withDetails('tear'), { tear: 0.5 }),
    fx('roll', 'Vertical Roll', 'Bend', 'The picture loses its hold and rolls.', ['roll'], { roll: 0.3 }),
    fx('blocks', 'Macroblocks', 'Corrupt', 'Squares of the picture land in the wrong place.', ['blockGlitch'], { blockGlitch: 0.4 }),
    fx('slices', 'Slice Shift', 'Corrupt', 'Strips of the picture jump sideways.', ['slices'], { slices: 0.4 }),
    fx('smear', 'Pixel Smear', 'Corrupt', 'Bright pixels drag across the picture.', withDetails('smear'), { smear: 0.5 }),
    fx('compress', 'Compression', 'Corrupt', 'A video squeezed far too small.', ['compress'], { compress: 0.5 }),
    fx('bend', 'Circuit Bend', 'Bend', 'Rings after every edge and folds over itself.', withDetails('bend'), { bend: 0.5 }),
    fx('waves', 'Waves', 'Bend', 'Bands rolling through the picture.', withDetails('waves'), { waves: 0.5 }),
    fx('dropout', 'Dropouts', 'Tape', 'Lines go missing, like worn tape.', ['dropout', 'dropStyle'], { dropout: 0.4 }),
    fx('hum', 'Hum Band', 'TV', 'A soft dark bar drifting up the screen.', ['hum'], { hum: 0.4 }),
    fx('echo', 'Signal Echo', 'TV', 'A ghost of the picture beside itself.', ['echo'], { echo: 0.4 }),
    fx('headSwitch', 'Head-Switch Band', 'Tape', 'The bent, noisy strip along the bottom of a tape.', withDetails('headSwitch'), { headSwitch: 0.6 }),
    fx('topLine', 'Top-Line Tear', 'Tape', 'The top of the picture bends and shimmers.', withDetails('topLine'), { topLine: 0.5 }),
    fx('flash', 'Exposure Flash', 'Film', 'The exposure jumps now and then.', ['flash'], { flash: 0.3 }),
    fx('grain', 'Tape Grain', 'Film', 'Fine noise in the signal.', ['grain'], { grain: 0.2 }),
    fx('rf', 'RF Specks', 'TV', 'Bright specks from a weak aerial.', withDetails('rf'), { rf: 0.4 }),
    ...[1, 2, 3, 4].map((i) => fx('glitch' + i, 'Glitch ' + i, 'Glitch', 'Breaks the picture in bursts.', of('glitch' + i), { ['g' + i + 'Amt']: 1 })),
    fx('screen', 'TV Screen', 'TV', 'The tube itself: phosphor dots, scanlines and beam.', ['phosphor', 'scanlines', 'maskScale', 'drive', 'softness', 'persistence', 'overscan', 'maskType', 'tint', 'gamut', 'refresh']),
    fx('flicker', 'Flicker', 'TV', 'The screen pulses in brightness.', ['flicker'], { flicker: 0.2 }),
    fx('sync', 'Sync Slip', 'Bend', 'The picture slips up or down now and then.', ['sync'], { sync: 0.7 }),
    fx('ripple', 'Supply Ripple', 'Bend', 'A slow bow from a tired power supply.', ['ripple'], { ripple: 0.3 }),
    fx('beams', 'Beam Split', 'TV', 'Red, green and blue land out of line.', ['conv', 'convAngle', 'pconv'], { conv: 0.35 }),
    fx('glow', 'Glow', 'Light', 'Bright areas bloom through the glass.', ['glow', 'spectral', 'pbloom'], { glow: 0.4 }),
    fx('halation', 'Halation', 'Light', 'A warm halo around the highlights.', ['halation', 'postGlow'], { halation: 0.4, postGlow: 0.2 }),
    fx('glass', 'Curved Glass', 'TV', 'The curve of the tube, fisheye and what shows past the edge.', ['curve', 'fisheye', 'stretch', 'outside', 'extend']),
    fx('vignette', 'Vignette', 'Light', 'Darker corners.', ['vignette'], { vignette: 0.4 }),
    fx('moire', 'Moiré', 'Camera', 'The rainbow ripples you get filming a screen.', ['moire', 'rainbow', ...of('capture').filter((k) => /^moire./.test(k))], { moire: 0.5, rainbow: 0.3 }),
    fx('pulse', 'Screen Pulse', 'Camera', 'The dark bar that rolls when a camera films a tube.', withDetails('capture'), { capture: 0.5 }),
    fx('grade', 'Post Grade', 'Color', 'Exposure, contrast and color on the finished picture.', ['postExp', 'bright', 'contrast', 'sat', 'temp', 'tintGM', 'hue', 'lift', 'gamma']),
    fx('split', 'Split Tone', 'Color', 'One color in the shadows, another in the highlights.', ['shAmt', 'shHue', 'hiAmt', 'hiHue'], { shAmt: 0.4, hiAmt: 0.35 }),
    fx('gmap', 'Gradient Map', 'Color', 'Swaps every shade for a color of yours.', withDetails('gmap'), { gmap: 0.85 }),
    fx('cross', 'Cross Process', 'Color', 'Film developed in the wrong chemicals.', ['cross'], { cross: 0.6 }),
    fx('solar', 'Solarize', 'Color', 'Highlights flip over to dark.', ['solar'], { solar: 0.6 }),
    fx('poster', 'Posterize', 'Print', 'Flattens the picture to a few shades.', ['poster'], { poster: 0.5 }),
    fx('invert', 'Invert', 'Color', 'A negative.', ['invert'], { invert: 1 }),
    fx('swap', 'Channel Swap', 'Color', 'Trades red, green and blue.', ['chanSwap'], { chanSwap: 1 }),
    fx('mixer', 'Channel Mixer', 'Color', 'How much of each color goes into each channel.', of('mixer')),
    fx('grunge', 'Grunge', 'Print', 'Dirty, crushed and high contrast.', ['grunge'], { grunge: 0.5 }),
    fx('burn', 'Burn', 'Light', 'Scorches the highlights.', ['burn'], { burn: 0.5 }),
    fx('irid', 'Iridescence', 'Light', 'Oil-slick color sliding over the picture.', withDetails('irid'), { irid: 0.6 }),
    fx('cycle', 'Hue Cycle', 'Color', 'The colors keep turning.', ['hueSpeed', 'hueLuma', 'huePos'], { hueSpeed: 0.2 }),
    fx('leak', 'Light Leak', 'Light', 'Light spilling in from the side.', withDetails('leak'), { leak: 0.6 }),
    fx('stipple', 'Stipple', 'Print', 'Two colors, made of grainy dots.', withDetails('thr'), { thr: 1 }),
    fx('halftone', 'Halftone', 'Print', 'Printed dots, like a newspaper.', withDetails('ht'), { ht: 1 }),
    fx('film', 'Film Grain', 'Film', 'Grain that clumps and breathes.', withDetails('film'), { film: 0.35 }),
    fx('dust', 'Dust', 'Film', 'Specks and hairs on the film.', withDetails('dust'), { dust: 0.4 }),
    fx('scratch', 'Scratches', 'Film', 'Thin lines running down the film.', ['scratch'], { scratch: 0.7 }),
    fx('weave', 'Gate Weave', 'Film', 'The frame sways a little in the projector.', ['weave'], { weave: 0.3 }),
    fx('crush', 'Bit Crush', 'Corrupt', 'Fewer and fewer colors.', ['crush'], { crush: 0.5 }),
  ];
  const BY_ID = Object.fromEntries(LIST.map((f) => [f.id, f]));
  const OWNER = {}; // control -> the effect it's part of
  LIST.forEach((f) => {
    f.keys.forEach((k) => { OWNER[k] = f.id; });
    // the controls that do nothing at their neutral value: the effect is in use when one has moved
    f.gates = f.keys.filter((k) => BY_KEY[k].n !== undefined);
  });
  BY_ID.vhs.gates = ['vhs']; // the rest of the tape's settings wait for it
  BY_ID.ntsc.gates = [];

  // the browser: the effects by kind, with one entry for each way a glitch slot can break the picture
  const CATS = ['TV', 'Tape', 'Glitch', 'Corrupt', 'Bend', 'Color', 'Light', 'Print', 'Film', 'Camera'];
  const GLITCHES = [['Slices', 'Strips jump out of place in bursts.'], ['Blocks', 'Squares jump out of place in bursts.'], ['Line Hold', 'One line stretches over the ones below.'],
    ['Mosaic', 'Patches turn to big pixels.'], ['Pixel Sort', 'Pixels line up by brightness.'], ['Sparkle Dashes', 'Short bright dashes.'], ['Streaks', 'Long smears of color.'],
    ['RGB Tear', 'The colors tear apart.'], ['Freeze', 'Patches stop while the rest moves on.'], ['Negative', 'Patches flip to a negative.']];
  const BROWSER = [
    ...LIST.filter((f) => f.cat !== 'Glitch').map((f) => ({ id: f.id, name: f.name, cat: f.cat, hint: f.hint })),
    ...GLITCHES.map(([name, hint], type) => ({ id: 'glitch:' + type, name, cat: 'Glitch', hint, type })),
  ].sort((a, b) => a.name.localeCompare(b.name));

  const near = (a, b) => Math.abs(a - b) < 1e-6;
  // is this effect doing something to the picture?
  const inUse = (f, p) => (f.id === 'ntsc' ? p.vhs > 0.001 && f.keys.some((k) => !near(p[k], DEFAULTS[k])) : f.gates.some((k) => !near(p[k], BY_KEY[k].n)));
  // on and off, effect by effect. Looks saved before the chain switched whole modules instead.
  function enabledOf(raw) {
    const out = { fx: true };
    LIST.forEach((f) => {
      if (raw && raw.fx) out[f.id] = raw[f.id] !== false;
      else {
        const g = GROUPS.find((x) => x.controls.some((c) => c.k === f.keys[0]));
        out[f.id] = !(raw && raw[g.id] === false);
      }
    });
    return out;
  }

  window.AtlasFx = { LIST, BY_ID, OWNER, CATS, BROWSER, GLITCHES: GLITCHES.map((g) => g[0]), inUse, enabledOf };
})();
