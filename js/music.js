// music.js — the beach party music, synthesized live with Web Audio (no audio files, nothing external).
// A little 118 BPM house loop: kick, hi-hat, clap, bass line and a bright arpeggio. Starts only after a user action; a mute button (and key M) switches it off.
window.G = window.G || {};
(function (G) {
  let BPM = 118, STEP = 60 / BPM / 4;                            // 16th notes (BPM depends on the style)
  const BASS = [55, 55, 0, 55, 0, 55, 82.4, 0, 73.4, 73.4, 0, 73.4, 0, 65.4, 0, 82.4];      // A1 A1 . A1 . A1 E2 . D2 ...
  const ARP = [440, 523.3, 659.3, 523.3, 440, 523.3, 784, 659.3, 392, 493.9, 587.3, 493.9, 392, 493.9, 659.3, 587.3];
  let ctx = null, master = null, noise = null, timer = null, step = 0, next = 0, t0 = 0, running = false, mode = 'party', wantBg = false;
  const isParty = () => running && mode === 'party';
  let vol = 1; try { const v = localStorage.getItem('pingu-vol'); if (v !== null) vol = Math.max(0, Math.min(1, +v)); } catch (e) { /* ignore */ }
  const gainNow = () => muted ? 0 : vol * (mode === 'bg' ? 0.3 : mode === 'film' ? 0.26 : 0.5 * level);
  let level = 1, muted = false; try { muted = localStorage.getItem('pingu-muted') === '1'; } catch (e) { /* ignore */ }
  function setup() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = gainNow();
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    const len = ctx.sampleRate * 0.5, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; noise = buf;
    return true;
  }
  function env(g, t, a, peak, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + rel); }
  function tone(type, f, t, dur, vol, cutoff) {
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cutoff || 2000; env(g, t, 0.01, vol, dur);
    o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); env(g, t, 0.005, 0.9, 0.22); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3); }
  function hat(t, open) { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000; env(g, t, 0.002, open ? 0.22 : 0.14, open ? 0.12 : 0.04); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.2); }
  function clap(t) { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1500; env(g, t, 0.003, 0.35, 0.12); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.2); }
  // ---- four styles; each has a name, a tempo and a function that plays one 16th step ----
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  const STYLES = [
    { name: 'Strand-House', bpm: 118, play(i, t) {
      const k = i % 16;
      if (k % 4 === 0) kick(t);
      if (k % 4 === 2) hat(t, true); else if (k % 2 === 1) hat(t, false);
      if (k === 4 || k === 12) clap(t);
      if (BASS[k]) tone('sawtooth', BASS[k], t, STEP * 1.6, 0.32, 380);
      if (Math.floor(i / 16) % 2 === 1 || k % 2 === 0) tone('triangle', ARP[k], t, STEP * 1.4, 0.12, 3500);
    } },
    { name: 'Calypso', bpm: 100, play(i, t) {                  // relaxed island groove: offbeat bass, steel-drum-like plinks in C major
      const k = i % 16, bar = Math.floor(i / 16) % 2, PENTA = [72, 74, 76, 79, 81, 84];
      if (k === 0 || k === 8) kick(t);
      if (k % 4 === 2) hat(t, false); if (k === 4 || k === 12) clap(t);
      if (k % 4 === 2) tone('sine', NOTE(bar ? 43 : 48), t, STEP * 3, 0.5, 600);
      const mel = [0, 2, 3, 2, 4, 3, 2, 0, 1, 3, 4, 5, 4, 3, 2, 1];
      if (k % 2 === 0 || k === 3 || k === 11) { const n = NOTE(PENTA[mel[k] % PENTA.length]); tone('triangle', n, t, STEP * 2, 0.22, 2800); tone('sine', n * 2, t, STEP * 1.2, 0.06, 4000); }
    } },
    { name: 'Disco', bpm: 124, play(i, t) {                      // four on the floor, jumping octave bass, bright chord stabs
      const k = i % 16, root = [45, 45, 41, 43][Math.floor(i / 16) % 4];
      if (k % 4 === 0) kick(t); if (k % 4 === 2) hat(t, true); else hat(t, false); if (k === 4 || k === 12) clap(t);
      tone('sawtooth', NOTE(root + (k % 2 ? 12 : 0)), t, STEP * 0.9, 0.3, 700);
      if (k === 4 || k === 6 || k === 12 || k === 14) [0, 4, 7].forEach(o => tone('square', NOTE(root + 24 + o), t, STEP * 1.1, 0.06, 2600));
    } },
    { name: 'Chillout', bpm: 80, play(i, t) {                    // slow and soft: warm pads and a gentle beat
      const k = i % 16, ch = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]][Math.floor(i / 16) % 4];
      if (k === 0 || k === 10) kick(t);
      if (k % 4 === 2) hat(t, false); if (k === 8) clap(t);
      if (k === 0) ch.forEach(n => { tone('sine', NOTE(n), t, STEP * 14, 0.11, 1800); tone('triangle', NOTE(n - 12), t, STEP * 14, 0.05, 900); });
      if (k === 0 || k === 6 || k === 10) tone('sine', NOTE(ch[0] - 24), t, STEP * 4, 0.4, 500);
      if (k === 3 || k === 7 || k === 13) tone('triangle', NOTE(ch[(k >> 2) % 4] + 12), t, STEP * 2, 0.07, 3000);
    } },
  ];
  // ---- the cheerful background tune (all worlds except the party): bouncy C-major pop in 4-bar chord cycles, bell melody ----
  const BG = { name: 'Fröhlich', bpm: 108, play(i, t) {
    const k = i % 16, bar = Math.floor(i / 16) % 8, root = [48, 43, 45, 41][bar % 4], PENTA = [72, 74, 76, 79, 81, 84];
    const MOTIFS = [[0, -1, 2, -1, 4, -1, 2, -1, 3, -1, 1, -1, 2, -1, -1, -1], [4, -1, 3, -1, 2, -1, 1, 2, 3, -1, 4, -1, 5, -1, -1, -1], [2, -1, 2, 3, 4, -1, 3, -1, 2, -1, 0, -1, 1, -1, 2, -1], [5, -1, 4, -1, 3, 4, 5, -1, 4, -1, 2, -1, 0, -1, -1, -1]];
    const mel = MOTIFS[[0, 1, 0, 2, 0, 1, 3, 2][bar]];
    if (k === 0 || k === 8) kick(t);
    if (k % 4 === 2) hat(t, false);
    if (k === 4 || k === 12) clap(t);
    if ([0, 3, 6, 8, 11, 14].includes(k)) tone('triangle', NOTE(root + (k === 6 || k === 14 ? 7 : 0)), t, STEP * 2, 0.42, 700);
    if (k % 4 === 0) [0, 4, 7].forEach(o => tone('sine', NOTE(root + 12 + o + (bar % 4 === 2 ? -1 + (o === 4 ? 0 : 0) : 0)), t, STEP * 3, 0.05, 2000));
    if (mel[k] >= 0) { const n = NOTE(PENTA[mel[k]]); tone('triangle', n, t, STEP * 2.4, 0.2, 3200); tone('sine', n * 2, t, STEP * 1.4, 0.07, 4200); }
  } };
  // ---- film music (cinema): quiet, one tune per mood ----
  const FILM = {
    dream: { bpm: 72, play(i, t) { const k = i % 16, ch = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 55, 64, 67], [55, 59, 62, 69]][Math.floor(i / 16) % 4];      // slow music box
      if (k === 0) ch.forEach(n => tone('sine', NOTE(n), t, STEP * 15, 0.1, 1600)); if (k % 4 === 0 || k === 6 || k === 14) { const n = NOTE(ch[(k * 3 >> 2) % 4] + 24); tone('sine', n, t, STEP * 5, 0.13, 5000); tone('triangle', n / 2, t, STEP * 3, 0.05, 2500); } } },
    brave: { bpm: 104, play(i, t) { const k = i % 16, bar = Math.floor(i / 16) % 4, root = [45, 41, 48, 43][bar], MEL = [[69, 0, 0, 72, 76, 0, 74, 0], [72, 0, 69, 0, 65, 0, 69, 0], [67, 0, 0, 72, 76, 0, 79, 0], [74, 0, 71, 0, 67, 0, 71, 0]];      // sailing
      if (k === 0 || k === 6 || k === 8) kick(t); if (k === 4 || k === 12) hat(t, true); if (k % 4 === 0 || k % 4 === 3) tone('triangle', NOTE(root), t, STEP * 1.8, 0.4, 600); if (k % 2 === 0 && MEL[bar][k / 2]) { const n = NOTE(MEL[bar][k / 2]); tone('triangle', n, t, STEP * 3, 0.18, 2600); tone('sawtooth', n / 2, t, STEP * 3, 0.04, 1200); } } },
    funny: { bpm: 126, play(i, t) { const k = i % 16, bar = Math.floor(i / 16) % 4, root = [48, 48, 43, 48][bar], MEL = [[72, 0, 71, 72, 0, 76, 0, 0], [67, 0, 66, 67, 0, 72, 0, 0], [74, 73, 74, 0, 77, 0, 71, 0], [72, 0, 67, 0, 60, 0, 0, 0]];      // sneaky tuba and plucked notes
      if (k % 8 === 0) tone('triangle', NOTE(root - 12), t, STEP * 1.6, 0.55, 500); if (k % 8 === 4) { tone('triangle', NOTE(root - 5), t, STEP * 1.4, 0.4, 500); hat(t, false); } if (k % 2 === 0 && MEL[bar][k / 2]) tone('triangle', NOTE(MEL[bar][k / 2]), t, STEP * 1.1, 0.2, 2400); } },
  };
  // the magic school (scene-magic.js): our own dreamy tune in F lydian, four beats: harp arpeggios, a soft flute and little bells
  FILM.magic = { bpm: 92, play(i, t) {
    const k = i % 16, bar = Math.floor(i / 16) % 8, ch = [[53, 57, 60, 64], [55, 59, 62, 67], [50, 57, 60, 65], [48, 55, 59, 64]][bar >> 1], HARP = [0, 1, 2, 3, 2, 1, 2, 3];
    const MEL = [[72, 0, 0, 71, 0, 0, 67, 0], [69, 0, 0, 0, 0, 0, 64, 65], [67, 0, 0, 71, 0, 0, 74, 0], [71, 0, 0, 0, 0, 0, 0, 0], [77, 0, 0, 76, 0, 0, 72, 0], [69, 0, 0, 0, 72, 0, 74, 0], [71, 0, 0, 67, 0, 0, 64, 0], [67, 0, 0, 0, 0, 0, 0, 0]];
    if (k === 0 && bar % 2 === 0) { tone('sine', NOTE(ch[0] - 12), t, STEP * 24, 0.34, 500); ch.forEach(n => tone('sine', NOTE(n), t, STEP * 26, 0.045, 1200)); }
    if (k % 2 === 0) { const n = NOTE(ch[HARP[k / 2]] + 12); tone('triangle', n, t, STEP * 3, 0.1, 2200); if (MEL[bar][k / 2]) { const m = NOTE(MEL[bar][k / 2]); tone('sine', m, t, STEP * 6, 0.2, 2600); tone('triangle', m, t, STEP * 5, 0.05, 1800); } }
    if (bar % 2 === 1 && (k === 10 || k === 13)) tone('sine', NOTE(ch[k === 10 ? 2 : 3] + 24), t, STEP * 5, 0.07, 6000);
  } };
  let film = FILM.funny;
  // ---- short film noises ----
  function slide(type, f0, f1, t, dur, vol) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); env(g, t, 0.02, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.1); }
  function rush(t, dur, vol, freq, type = 'lowpass') { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; env(g, t, dur * .2, vol, dur * .8); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05); }
  const bells = (t, ns, gap, vol) => ns.forEach((n, i) => tone('sine', NOTE(n), t + i * gap, 0.5, vol, 6000));
  const FX = {
    fall: t => slide('sine', 1300, 260, t, 1, .3), rise: t => slide('sine', 260, 1300, t, .9, .3), slide: t => slide('triangle', 300, 1100, t, .35, .35), pop: t => slide('sine', 260, 900, t, .1, .7),
    twinkle: t => bells(t, [88, 91, 95, 100], .08, .22), magic: t => bells(t, [72, 76, 79, 84, 88, 91], .1, .28), ding: t => bells(t, [88], 0, .5), step: t => [0, .18, .36, .54].forEach((d, i) => tone('triangle', NOTE(60 + i % 2 * 3), t + d, .07, .3, 1500)),
    wind: t => rush(t, 3.4, .5, 500), thunder: t => { rush(t, 1.8, 1, 160); kick(t); }, splash: t => rush(t, .8, .6, 1800), splat: t => { rush(t, .22, 1, 900); slide('sine', 220, 60, t, .16, .8); }, sizzle: t => rush(t, 1.4, .12, 5000, 'highpass'),
    crack: t => [0, .09, .2].forEach(d => clap(t + d)), thud: t => kick(t), whale: t => { slide('sine', 180, 420, t, .9, .4); slide('sine', 420, 200, t + .9, .8, .3); }, gull: t => [0, .3].forEach(d => slide('triangle', 1500, 900, t + d, .2, .16)),
    drum: t => { kick(t); kick(t + .16); hat(t + .34, true); clap(t + .34); }, growl: t => slide('sawtooth', 90, 55, t, .7, .25), stretch: t => slide('triangle', 160, 520, t, 1.6, .22), sniff: t => [0, .5, 1].forEach(d => slide('sine', 300 + d * 200, 480 + d * 300, t + d, .3, .3)),
    sneeze: t => { rush(t, .5, 1.1, 2200); slide('sawtooth', 700, 160, t, .3, .25); }, scream: t => { slide('triangle', 700, 1250, t, .35, .3); slide('triangle', 1250, 900, t + .35, .7, .3); }, laugh: t => [0, .18, .36, .54, .8, .98, 1.16].forEach((d, i) => slide('triangle', 330 - i % 4 * 22, 220 - i % 4 * 14, t + d, .13, .4)),
    whistle: t => { slide('sine', 500, 1500, t, 1, .14); rush(t, 1, .16, 3000, 'highpass'); }, boom: t => { slide('sine', 130, 40, t, .5, .9); rush(t, .9, .7, 420); }, boomBig: t => { slide('sine', 110, 32, t, .8, 1); rush(t, 1.8, .9, 320); rush(t + .5, 1.8, .1, 5000, 'highpass'); },      // New Year's rockets
    crackle: t => { slide('sine', 160, 60, t, .25, .5); [.12, .2, .26, .35, .41, .52].forEach(d => rush(t + d, .05, .3, 3500, 'highpass')); },
    whoosh: t => rush(t, .7, .4, 900, 'bandpass'), bubble: t => [0, .12, .22, .36, .46].forEach((d, i) => slide('sine', 180 + i % 3 * 70, 420 + i % 3 * 90, t + d, .09, .4)), puff: t => rush(t, .5, .5, 700),
    slurp: t => slide('sine', 300, 1000, t, .4, .3), party: t => bells(t, [72, 72, 76, 79, 84], .14, .4),
  };
  let styleIdx = 0; try { styleIdx = Math.max(0, Math.min(STYLES.length - 1, parseInt(localStorage.getItem('pingu-style') || '0', 10) || 0)); } catch (e) { /* ignore */ }
  const cur = () => mode === 'bg' ? BG : mode === 'film' ? film : STYLES[styleIdx];
  function applyStyle() { BPM = cur().bpm; STEP = 60 / BPM / 4; }
  applyStyle();
  function schedule(i, t) { cur().play(i, t); }
  function tick() { while (next < ctx.currentTime + 0.25) { schedule(step++, next); next += STEP; } }
  const api = {
    get playing() { return isParty(); }, get muted() { return muted; }, get bgPlaying() { return running && mode === 'bg'; },
    begin(m) { if (!setup()) return; if (ctx.state === 'suspended') ctx.resume(); mode = m; applyStyle(); step = 0; next = ctx.currentTime + 0.08; t0 = next; if (master) master.gain.setTargetAtTime(gainNow(), ctx.currentTime, 0.05); if (!running) { running = true; timer = setInterval(tick, 50); } tick(); },
    start() { if (isParty()) return; api.begin('party'); },                                  // the beach party tune takes over
    stop() { if (!running || mode !== 'party') return; if (wantBg) api.begin('bg'); else { running = false; clearInterval(timer); } },   // back to the background tune
    film(name) { if (!wantBg || !FILM[name]) return; film = FILM[name]; api.begin('film'); },      // cinema: the film's own tune; filmEnd() = back to the background tune
    filmEnd() { if (running && mode === 'film') api.begin('bg'); },
    fx(name) { if (ctx && ctx.state === 'running' && !muted && FX[name]) FX[name](ctx.currentTime + 0.02); },
    pause() { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); },
    startBg() { wantBg = true; if (!running) api.begin('bg'); },                             // call after a user action (browsers block sound before)
    beats() { return ctx ? Math.max(0, (ctx.currentTime - t0) / (60 / BPM)) : 0; },
    get volume() { return vol; }, setVolume(v) { vol = Math.max(0, Math.min(1, v)); try { localStorage.setItem('pingu-vol', vol); } catch (e) { /* ignore */ } if (master) master.gain.setTargetAtTime(gainNow(), ctx.currentTime, 0.03); },
    setMuted(m) { muted = !!m; try { localStorage.setItem('pingu-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ } if (master) master.gain.setTargetAtTime(gainNow(), ctx.currentTime, 0.03); render(); },
    get styleName() { return STYLES[styleIdx].name; },
    nextStyle() {                                                      // switch to the next song (restarts the loop on the next bar)
      styleIdx = (styleIdx + 1) % STYLES.length; applyStyle(); try { localStorage.setItem('pingu-style', String(styleIdx)); } catch (e) { /* ignore */ }
      if (isParty() && ctx) { step = 0; next = ctx.currentTime + 0.08; t0 = next; }
      return STYLES[styleIdx].name;
    },
    setLevel(v) { level = Math.max(0, Math.min(1, v)); if (master) master.gain.setTargetAtTime(gainNow(), ctx.currentTime, 0.1); },      // louder near the party
  };
  const btn = document.getElementById('muteBtn');
  function render() { if (!btn) return; btn.classList.toggle('off', muted); btn.setAttribute('aria-pressed', muted ? 'true' : 'false'); btn.querySelector('span').textContent = muted ? 'Ton aus' : 'Ton an'; btn.querySelector('svg').classList.toggle('mute', muted); }
  const vs = document.getElementById('volSlider'); if (vs) { vs.value = Math.round(vol * 100); vs.addEventListener('input', () => api.setVolume(vs.value / 100)); vs.addEventListener('change', () => vs.blur()); }
  if (btn) btn.addEventListener('click', () => { btn.blur(); api.setMuted(!muted); });
  addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) api.setMuted(!muted); });
  render();
  G.music = api;
})(window.G);
