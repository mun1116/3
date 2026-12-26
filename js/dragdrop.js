// タップ＆ホールド（200ms長押し / PCは即時ドラッグ）のPointer Events D&D
(() => {
  const CFG = window.GAME_CONFIG;
  const S = window.GameState;
  const ghost = document.getElementById('dragGhost');
  let drag = null;

  function clearHighlights() {
    document.querySelectorAll('.hl-ok,.hl-bad').forEach(e => e.classList.remove('hl-ok', 'hl-bad'));
  }

  window.cancelDrag = () => {
    if (drag && drag.timer) clearTimeout(drag.timer);
    if (drag && drag.el) drag.el.classList.remove('dragging-src');
    drag = null;
    ghost.style.display = 'none';
    clearHighlights();
  };

  function startDrag(d, clientX, clientY) {
    d.active = true;
    d.el.classList.add('dragging-src');
    ghost.querySelector('.g-icon').innerHTML = window.renderItemIcon(d.item, 'g-img');
    ghost.querySelector('.g-name').textContent = d.item.name;
    ghost.style.width = Math.max(54, d.item.w * CFG.CELL * 0.85) + 'px';
    ghost.style.height = Math.max(54, d.item.h * CFG.CELL * 0.85) + 'px';
    ghost.style.borderColor = d.item.rarityColor;
    ghost.style.display = 'flex';
    ghost.style.left = clientX + 'px';
    ghost.style.top = clientY + 'px';
    if (navigator.vibrate) try { navigator.vibrate(20); } catch {}
  }

  function updateDropPreview(cx, cy) {
    clearHighlights();
    drag.dropTarget = null;
    const hit = document.elementFromPoint(cx, cy);
    if (!hit) return;
    const slotEl = hit.closest('.equip-slot');
    if (slotEl) {
      const sk = slotEl.dataset.slot;
      const sl = CFG.EQUIP_SLOTS.find(s => s.key === sk);
      const valid = sl && sl.accept.includes(drag.item.type);
      slotEl.classList.add(valid ? 'hl-ok' : 'hl-bad');
      drag.dropTarget = { type: 'equip', key: sk, valid };
      return;
    }
    const gridEl = hit.closest('.inv-grid');
    if (gridEl) {
      const src = gridEl.dataset.grid;
      const rect = gridEl.getBoundingClientRect();
      const gx = Math.floor((cx - rect.left) / CFG.CELL - (drag.item.w - 1) * 0.5);
      const gy = Math.floor((cy - rect.top) / CFG.CELL - (drag.item.h - 1) * 0.5);
      const cols = src === 'player' ? CFG.PLAYER_INV_COLS : CFG.CORPSE_INV_COLS;
      const rows = src === 'player' ? CFG.PLAYER_INV_ROWS : CFG.CORPSE_INV_ROWS;
      const list = src === 'player' ? S.player.inv : (S.activeCorpse ? S.activeCorpse.items : []);
      const valid = window.canPlace(list, cols, rows, drag.item, gx, gy, drag.item.id);
      for (let y = gy; y < gy + drag.item.h; y++) {
        for (let x = gx; x < gx + drag.item.w; x++) {
          const cell = gridEl.querySelector(`.grid-cell[data-gx="${x}"][data-gy="${y}"]`);
          if (cell) cell.classList.add(valid ? 'hl-ok' : 'hl-bad');
        }
      }
      drag.dropTarget = { type: 'grid', src, gx, gy, valid };
    }
  }

  function executeDrop(d, t) {
    const it = d.item;
    if (t.type === 'equip') {
      const prev = S.player.equip[t.key];
      if (d.src === 'equip' && d.key === t.key) return;
      window.removeFromSrc(d.src, d.key, it);
      S.player.equip[t.key] = it;
      if (prev) {
        if (d.src === 'equip') S.player.equip[d.key] = prev;
        else window.addToFirstFree(S.player.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, prev);
      }
    } else if (t.type === 'grid') {
      window.removeFromSrc(d.src, d.key, it);
      it.x = t.gx; it.y = t.gy;
      if (t.src === 'player') S.player.inv.push(it);
      else if (t.src === 'corpse' && S.activeCorpse) S.activeCorpse.items.push(it);
    }
  }

  window.bindItemPointer = (el, info) => {
    el.addEventListener('pointerdown', e => {
      e.stopPropagation();
      window.cancelDrag();
      const d = { ...info, el, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, active: false, timer: null, dropTarget: null };
      drag = d;
      const delay = e.pointerType === 'mouse' ? 180 : 200;
      d.timer = setTimeout(() => { if (drag === d && !d.active) startDrag(d, e.clientX, e.clientY); }, delay);
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!drag || drag.pointerId !== e.pointerId) return;
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (!drag.active) {
        if (e.pointerType === 'mouse' && dist > 6) { clearTimeout(drag.timer); startDrag(drag, e.clientX, e.clientY); }
        else if (dist > 14) { clearTimeout(drag.timer); }
        return;
      }
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = e.clientY + 'px';
      updateDropPreview(e.clientX, e.clientY);
    });
    const finish = e => {
      if (!drag || drag.pointerId !== e.pointerId) return;
      clearTimeout(drag.timer);
      if (!drag.active) {
        S.selected = { src: drag.src, key: drag.key, item: drag.item };
        window.cancelDrag();
        window.renderAllUI();
        return;
      }
      if (drag.dropTarget && drag.dropTarget.valid) executeDrop(drag, drag.dropTarget);
      window.cancelDrag();
      window.renderAllUI();
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', window.cancelDrag);
  };
})();
