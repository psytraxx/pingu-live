// net.js — two devices talk directly to each other (WebRTC). No server of our own: a free public matchmaking service (PeerJS cloud)
// only helps the two devices to find each other with the game code; the game data then goes from device to device.
// Nothing here runs (and nothing is loaded or contacted) until somebody opens or joins a game: playing alone never needs it.
// G.net: open() = create a game, join(code), leave(), send(message), on(event => …). Events: 'status', 'hello', 'gone', 'data'.
window.G = window.G || {};
(function (G) {
  const PREFIX = 'pingu-life-1-', LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LEN = 5;   // no I / O / 0 / 1: easy to mix up
  const CONNECT_MS = 15000, RETRY_MS = 3000, RETRIES = 10, SILENT_MS = 5000;
  const TEXT = {
    preview: 'In der Vorschau geht Zu zweit nicht. Auf der richtigen Webseite klappt es.',
    old: 'Dieser Browser kann leider nicht zu zweit spielen.',
    service: 'Keine Verbindung. Prüfe das Internet und versuch es noch mal.',
    code: 'Diesen Code gibt es nicht. Schau noch mal genau hin.',
    short: 'Der Code hat ' + LEN + ' Zeichen.',
    blocked: 'Die Geräte finden sich in diesem Netz nicht. Versuch es im selben WLAN.',
    full: 'In diesem Spiel sind schon zwei.',
    lost: 'Die Verbindung ist weg.',
  };
  // status: 'off' | 'opening' (getting a code) | 'waiting' (code shown, nobody there) | 'joining' | 'on' | 'retry' (guest: connection lost, trying again)
  const net = { status: 'off', role: null, code: '', error: '', LEN };
  const listeners = [];
  let peer = null, conn = null, run = 0, timer = 0, tries = 0, heard = 0, loading = null;
  const emit = (type, data) => listeners.forEach(f => f(type, data));
  function set(status, error = '') { net.status = status; net.error = error; emit('status'); }

  const inPreview = () => !!window.claude || /(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(location.hostname);
  function load() {                                     // the library is only fetched when it is needed
    if (window.Peer) return Promise.resolve();
    return loading || (loading = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js';
      s.onload = ok; s.onerror = () => { loading = null; s.remove(); no(new Error('load')); };
      document.head.appendChild(s);
    }));
  }
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(LEN)), n => LETTERS[n % LETTERS.length]).join('');
  net.clean = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LEN);

  function shutdown() {                                 // drop everything; events of the old connection are ignored from now on (run changes)
    run++; clearTimeout(timer);
    const p = peer; peer = conn = null; net.role = null; net.code = '';
    if (p) try { p.destroy(); } catch (e) { /* already gone */ }
  }
  function fail(text) { const had = !!conn; shutdown(); if (had) emit('gone'); set('off', text); }

  async function begin(role, status) {
    shutdown(); const me = run; net.role = role; set(status);
    if (inPreview()) { fail(TEXT.preview); return 0; }
    if (!window.RTCPeerConnection) { fail(TEXT.old); return 0; }
    try { await load(); } catch (e) { if (me === run) fail(TEXT.service); return 0; }
    return me === run ? me : 0;
  }
  const options = () => Object.assign({ debug: 0 }, G.CONFIG.PEER_SERVER || {});

  // the service only matters for finding each other; if that line drops, pick it up again so that the code stays valid
  function keepService(p, me) {
    p.on('disconnected', () => { if (me !== run) return; setTimeout(() => { if (me === run && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { /* next event */ } }, 2000); });
  }

  function use(c, me) {                                 // c is open: this is the other player now
    conn = c; heard = performance.now(); tries = 0; clearTimeout(timer);
    set('on'); emit('hello');
  }
  function listen(c, me) {
    c.on('data', d => {
      if (me !== run || c !== conn || !d || typeof d !== 'object') return;
      heard = performance.now();
      if (d.k === 'full') { fail(TEXT.full); return; }
      if (d.k === 'bye') { if (net.role === 'guest') { fail(''); } else drop(c, me); return; }
      emit('data', d);
    });
    c.on('close', () => drop(c, me));
    c.on('error', () => drop(c, me));
  }
  function drop(c, me) {                                // the other device is gone
    if (me !== run || c !== conn) return;
    conn = null; try { c.close(); } catch (e) { /* closed */ }
    emit('gone');
    if (net.role === 'host') set('waiting');            // the code stays valid: they can come back
    else { tries = 0; set('retry'); again(me); }
  }

  // ---------- host ----------
  net.open = async () => { const me = await begin('host', 'opening'); if (me) host(me, 4); };
  function host(me, left) {
    const code = newCode(), p = peer = new Peer(PREFIX + code, options());
    timer = setTimeout(() => { if (me === run && net.status === 'opening') fail(TEXT.service); }, CONNECT_MS);
    keepService(p, me);
    p.on('open', () => { if (me !== run || net.status !== 'opening') return; clearTimeout(timer); net.code = code; set('waiting'); });
    p.on('error', e => {
      if (me !== run || net.status !== 'opening') return;             // later errors: keepService reconnects, a running game goes on
      clearTimeout(timer);
      if (e.type === 'unavailable-id' && left > 0) { p.destroy(); host(me, left - 1); } else fail(e.type === 'browser-incompatible' ? TEXT.old : TEXT.service);
    });
    p.on('connection', c => {
      if (me !== run) { c.close(); return; }
      listen(c, me);
      c.on('open', () => {
        if (me !== run) { c.close(); return; }
        const back = conn && ((c.metadata && c.metadata.id) === (conn.metadata && conn.metadata.id) || performance.now() - heard > SILENT_MS);
        if (conn && !back) { c.send({ k: 'full' }); setTimeout(() => { try { c.close(); } catch (e) { /* already closed */ } }, 1000); return; }
        const old = conn; use(c, me); if (old) old.close();           // the same player came back before the old line was noticed as dead
      });
    });
  }

  // ---------- guest ----------
  const myId = Math.random().toString(36).slice(2);
  net.join = async text => {
    const code = net.clean(text);
    if (code.length !== LEN) { set('off', TEXT.short); return; }
    const me = await begin('guest', 'joining'); if (!me) return;
    net.code = code; dial(me);
  };
  function dial(me) {
    if (peer) { const o = peer; peer = null; o.destroy(); }
    const p = peer = new Peer(options()); let done = false;
    const bad = text => { if (done || me !== run || p !== peer) return; done = true; clearTimeout(timer); if (net.status === 'retry') again(me); else fail(text); };
    timer = setTimeout(() => bad(p.open ? TEXT.blocked : TEXT.service), CONNECT_MS);
    p.on('error', e => bad(e.type === 'peer-unavailable' ? TEXT.code : e.type === 'browser-incompatible' ? TEXT.old : e.type === 'webrtc' ? TEXT.blocked : TEXT.service));
    p.on('open', () => {
      if (me !== run || p !== peer || done) return;
      const c = p.connect(PREFIX + net.code, { reliable: true, serialization: 'json', metadata: { id: myId } });
      listen(c, me);
      c.on('open', () => { if (done || me !== run || p !== peer) { c.close(); return; } done = true; use(c, me); });
      c.on('close', () => bad(TEXT.blocked)); c.on('error', () => bad(TEXT.blocked));
    });
  }
  function again(me) {
    if (++tries > RETRIES) { fail(TEXT.lost); return; }
    clearTimeout(timer); timer = setTimeout(() => { if (me === run) dial(me); }, RETRY_MS);
  }

  net.leave = () => {
    const p = peer, had = !!conn;
    if (had) net.send({ k: 'bye' });
    peer = null; shutdown(); if (p) setTimeout(() => p.destroy(), 300);      // give the goodbye a moment to get through
    if (had) emit('gone'); set('off');
  };
  net.send = msg => { if (conn && conn.open) try { conn.send(msg); } catch (e) { /* the close event follows */ } };
  net.on = f => listeners.push(f);
  Object.defineProperty(net, 'silent', { get: () => performance.now() - heard > SILENT_MS });
  addEventListener('pagehide', () => { if (net.status !== 'off') net.leave(); });      // also covers coming back with the browser's back button
  G.net = net;
})(window.G);
