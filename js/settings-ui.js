// settings-ui.js — the "Einstellungen" button: opens a small panel with sound on/off and restart (Neustart).
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, openedAt = 0;
  // at the very bottom of the panel: who is playing (the own name, and the friend while connected)
  function players() {
    const names = [(G.state.name || 'Pinguin') + ' (du)'];
    if (G.net && G.net.status === 'on') names.push(G.mateName || 'Pinguin');
    $('playerList').replaceChildren(...names.map(n => { const li = document.createElement('li'); li.textContent = n; return li; }));
  }
  setInterval(() => { if (open) players(); }, 500);        // somebody may join or leave while the panel is open
  function show() { players(); open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('settings').hidden = false; $('settings').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('settings').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  $('settingsBtn').addEventListener('click', () => { $('settingsBtn').blur(); show(); });
  $('settingsClose').addEventListener('click', hide);
  $('resetBtn').addEventListener('click', () => { if (open) { $('settings').hidden = true; open = false; } });   // the reset question opens next (reset-ui.js)
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || (e.code === 'KeyE' && performance.now() - openedAt > 400))) { e.preventDefault(); hide(); } });
  // pause: the whole game stops (scenes, heart clock, animals, snow, music) until "Weiter spielen"
  G.paused = false;
  function pause() { hide(); G.paused = true; G.ui.modal = true; $('pause').hidden = false; $('pauseResume').focus({ preventScroll: true }); if (G.music && G.music.pause) G.music.pause(); }
  function resume() { G.paused = false; G.ui.modal = false; $('pause').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; if (G.music && G.music.resume) G.music.resume(); }
  $('pauseBtn').addEventListener('click', pause);
  $('pauseResume').addEventListener('click', resume);
  // "Spiel beenden": back to the start screen. A two-player connection is closed; the saved game stays.
  $('quitBtn').addEventListener('click', () => { if (G.scenes.busy) return; $('quitBtn').blur(); hide(); if (G.net && G.net.status !== 'off') G.net.leave(); G.scenes.prompt(''); G.scenes.go('welcome'); });
  addEventListener('keydown', e => { if (G.paused && (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Enter')) { e.preventDefault(); resume(); } else if (!G.paused && e.code === 'KeyP' && !G.ui.modal && G.scenes.current && G.scenes.current.hud) pause(); });
  G.settings = { open: show, close: hide };
})(window.G);
