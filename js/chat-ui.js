// chat-ui.js — "Chat" for two players: short text messages over the direct line (net.js). Every message shows who wrote it.
// Only while connected; nothing is saved. Whatever arrives is cut to length and only ever shown as text.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id), chip = $('chatBtn'), input = $('chatInput'), list = $('chatList'), peek = $('chatPeek');
  const MAX = 80, KEEP = 40, PAUSE_MS = 400;
  let open = false, unread = 0, sentAt = 0, got = 0, peekT = 0;
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, MAX);
  function line(who, text, own) {
    const p = document.createElement('p'), b = document.createElement('b');
    b.textContent = who + ': '; p.append(b, document.createTextNode(text)); if (own) p.className = 'own';
    return p;
  }
  function add(who, text, own) {
    $('chatEmpty').hidden = true; list.appendChild(line(who, text, own));
    while (list.children.length > KEEP) list.firstChild.remove();
    list.scrollTop = list.scrollHeight;
  }
  function render() {
    const on = G.net.status === 'on';
    chip.hidden = !on && !open;
    $('chatText').textContent = unread ? 'Chat (' + unread + ')' : 'Chat';
    chip.classList.toggle('new', unread > 0);
    input.disabled = $('chatSend').disabled = !on;
    $('chatGone').hidden = on;
  }
  function hidePeek() { clearTimeout(peekT); peek.hidden = true; }
  function show() {
    if (open || G.ui.modal || G.net.status !== 'on') return;
    open = true; unread = 0; G.ui.modal = true; G.scenes.prompt(''); hidePeek(); $('chat').hidden = false; render();
    list.scrollTop = list.scrollHeight; input.focus({ preventScroll: true });
  }
  function hide() { if (!open) return; open = false; G.ui.modal = false; input.blur(); $('chat').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; render(); }
  function send() {
    const t = clean(input.value), now = performance.now();
    if (!t || G.net.status !== 'on' || now - sentAt < PAUSE_MS) return;
    sentAt = now; G.net.send({ k: 'chat', t }); add(G.state.name || 'Ich', t, true); input.value = ''; input.focus({ preventScroll: true });
  }
  function receive(d) {
    const t = clean(d.t), now = performance.now(), who = G.mateName || 'Pinguin';
    if (!t || now - got < PAUSE_MS / 2) return;                  // a flood of messages is dropped
    got = now; add(who, t, false);
    if (open) return;
    unread++; render();
    peek.replaceChildren(line(who, t)); peek.hidden = false; clearTimeout(peekT); peekT = setTimeout(hidePeek, 6000);      // readable without opening
  }
  G.net.on((type, d) => {
    if (type === 'data' && d.k === 'chat') receive(d);
    else if (type === 'status') {
      if (G.net.status === 'off') { unread = 0; list.replaceChildren(); input.value = ''; $('chatEmpty').hidden = false; hidePeek(); hide(); }
      render();
    }
  });
  chip.addEventListener('click', () => { chip.blur(); show(); });
  peek.addEventListener('click', () => { if (G.scenes.current && G.scenes.current.hud) show(); });
  $('chatForm').addEventListener('submit', e => { e.preventDefault(); send(); });
  $('chatClose').addEventListener('click', hide);
  input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); hide(); } });
  addEventListener('keydown', e => {
    if (e.repeat || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (open && e.code === 'Escape') { e.preventDefault(); hide(); }
    else if (!open && e.code === 'KeyT' && !G.ui.modal && G.scenes.current && G.scenes.current.hud) { e.preventDefault(); show(); }
  });
  render();
  G.chat = { open: show, close: hide };
})(window.G);
