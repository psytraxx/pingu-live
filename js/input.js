// input.js — one place that merges keyboard, mouse and touch into simple flags.
// Game code only reads G.input.left / right / jumpPressed; it never cares where they came from.
window.G = window.G || {};
(function (G) {
  const held = { left: new Set(), right: new Set(), jump: new Set(), down: new Set(), use: new Set() }; // sources currently holding each action
  const input = {
    get left() { return held.left.size > 0; },
    get right() { return held.right.size > 0; },
    get jumpHeld() { return held.jump.size > 0; },
    get down() { return held.down.size > 0; },
    jumpQueued: false, useQueued: false,
    consumeUse() { const u = this.useQueued; this.useQueued = false; return u; },
    // returns true once per jump press (so holding the button doesn't spam jumps)
    consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; },
    // like consumeJump, but holding the key keeps hopping (up + left/right is easy on the mountain)
    consumeHop() { const j = this.jumpQueued || held.jump.size > 0; this.jumpQueued = false; return j; },
    onStart: null, // set by main.js: Enter/Space on the welcome screen
  };

  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'down', KeyS: 'down', KeyE: 'use',
  };
  function press(act, src) { if (act === 'use') input.useQueued = true; if (act === 'jump' && !held.jump.size) input.jumpQueued = true; held[act].add(src); }
  function release(act, src) { held[act].delete(src); }

  addEventListener('keydown', e => {
    if (e.repeat || (G.ui && G.ui.modal)) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;      // typing the name: letters and space must reach the text field
    if ((e.code === 'Enter' || e.code === 'Space') && input.onStart && input.onStart()) { e.preventDefault(); return; }
    const act = KEYS[e.code];
    if (act) { press(act, 'key:' + e.code); e.preventDefault(); }
  });
  addEventListener('keyup', e => { const act = KEYS[e.code]; if (act) release(act, 'key:' + e.code); });
  addEventListener('blur', () => Object.values(held).forEach(s => s.clear()));

  // On-screen buttons: pointer events cover touch AND mouse; each finger has its own pointerId.
  document.querySelectorAll('.ctl').forEach(btn => {
    const act = btn.dataset.act;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); btn.setPointerCapture(e.pointerId);
      press(act, 'p:' + e.pointerId); btn.classList.add('on');
    });
    const up = e => { release(act, 'p:' + e.pointerId); if (![...Object.values(held)].some(s => [...s].some(k => k.startsWith('p:')))) document.querySelectorAll('.ctl.on').forEach(b => b.classList.remove('on')); btn.classList.remove('on'); };
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  // Tapping / clicking the scene itself makes the hero hop.
  input.onScenePointer = null;
  G.input = input;
})(window.G);
