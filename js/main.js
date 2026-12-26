// 入力イベントのバインドとゲーム起動
(() => {
  const S = window.GameState;
  const canvas = document.getElementById('gameCanvas');

  window.addEventListener('keydown', e => {
    S.keys[e.code] = true;
    if (e.code === 'KeyI' || e.code === 'Tab') { e.preventDefault(); window.toggleInvModal(); }
    if (e.code === 'Escape' && S.modalOpen) window.closeModal();
    if (e.code === 'Space' && !S.modalOpen) { e.preventDefault(); window.doAttack(); }
    if (e.code === 'KeyE' && !S.modalOpen) window.tryLootNearby();
  });
  window.addEventListener('keyup', e => { S.keys[e.code] = false; });

  // Virtual stick
  const stickBase = document.getElementById('stickBase');
  const stickKnob = document.getElementById('stickKnob');
  let stickId = null;
  function updateStick(e) {
    const rect = stickBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const maxR = rect.width * 0.38;
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    S.stickVec = { x: dx / maxR, y: dy / maxR };
    if (Math.hypot(S.stickVec.x, S.stickVec.y) > 0.15) {
      S.player.angle = Math.atan2(S.stickVec.y, S.stickVec.x);
    }
  }
  stickBase.addEventListener('pointerdown', e => {
    stickId = e.pointerId; stickBase.setPointerCapture(e.pointerId); updateStick(e);
  });
  stickBase.addEventListener('pointermove', e => { if (e.pointerId === stickId) updateStick(e); });
  const endStick = e => {
    if (e.pointerId !== stickId) return;
    stickId = null; S.stickVec = { x: 0, y: 0 };
    stickKnob.style.transform = 'translate(0px, 0px)';
  };
  stickBase.addEventListener('pointerup', endStick);
  stickBase.addEventListener('pointercancel', endStick);

  canvas.addEventListener('pointermove', e => {
    if (S.modalOpen || e.pointerType === 'touch') return;
    const wx = e.clientX + S.camX, wy = e.clientY + S.camY;
    S.player.angle = Math.atan2(wy - S.player.y, wx - S.player.x);
  });
  canvas.addEventListener('pointerdown', e => {
    if (S.modalOpen) return;
    const wx = e.clientX + S.camX, wy = e.clientY + S.camY;
    const target = [...S.corpses, ...S.chests].find(
      o => Math.hypot(o.x - wx, o.y - wy) < 34 && Math.hypot(o.x - S.player.x, o.y - S.player.y) < 110
    );
    if (target) { window.openLootModal(target); return; }
    if (e.pointerType === 'mouse' && e.button === 0) window.doAttack();
  });

  document.getElementById('attackBtn').addEventListener('pointerdown', e => { e.preventDefault(); window.doAttack(); });
  document.getElementById('lootBtn').addEventListener('click', window.tryLootNearby);
  document.getElementById('openInvBtn').addEventListener('click', window.toggleInvModal);
  document.getElementById('closeInvBtn').addEventListener('click', window.closeModal);
  document.getElementById('resetBtn').addEventListener('click', () => {
    window.buildDungeon();
    window.showToast('再出撃しました');
  });

  window.buildDungeon();
  window.startLoop();
})();
