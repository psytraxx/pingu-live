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
  const gainNow = () => muted ? 0 : vol * (mode === 'bg' ? 0.3 : 0.5 * level);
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
  let styleIdx = 0; try { styleIdx = Math.max(0, Math.min(STYLES.length - 1, parseInt(localStorage.getItem('pingu-style') || '0', 10) || 0)); } catch (e) { /* ignore */ }
  const cur = () => mode === 'bg' ? BG : STYLES[styleIdx];
  function applyStyle() { BPM = cur().bpm; STEP = 60 / BPM / 4; }
  applyStyle();
  function schedule(i, t) { cur().play(i, t); }
  function tick() { while (next < ctx.currentTime + 0.25) { schedule(step++, next); next += STEP; } }
  const api = {
    get playing() { return isParty(); }, get muted() { return muted; }, get bgPlaying() { return running && mode === 'bg'; },
    begin(m) { if (!setup()) return; if (ctx.state === 'suspended') ctx.resume(); mode = m; applyStyle(); step = 0; next = ctx.currentTime + 0.08; t0 = next; if (master) master.gain.setTargetAtTime(gainNow(), ctx.currentTime, 0.05); if (!running) { running = true; timer = setInterval(tick, 50); } tick(); },
    start() { if (isParty()) return; api.begin('party'); },                                  // the beach party tune takes over
    stop() { if (!running || mode !== 'party') return; if (wantBg) api.begin('bg'); else { running = false; clearInterval(timer); } },   // back to the background tune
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
