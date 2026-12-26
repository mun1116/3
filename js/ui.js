// 装備モーダル・グリッドインベントリ・詳細フッターの描画
(() => {
  const CFG = window.GAME_CONFIG;
  const S = window.GameState;

  // 画像（img）が設定されていれば <img> を描画、未設定・読込失敗時は自動で絵文字にフォールバック
  window.renderItemIcon = (item, cls = 'it-icon') => {
    if (item.img) {
      return `<img class="${cls} it-img" src="${item.img}" alt="${item.name}" draggable="false" onerror="this.outerHTML='<span class=\\'${cls}\\'>${item.icon}</span>'">`;
    }
    return `<span class="${cls}">${item.icon}</span>`;
  };

  window.toggleInvModal = () => {
    if (S.modalOpen) window.closeModal();
    else { S.activeCorpse = null; window.openModal(); }
  };

  window.openLootModal = (target) => {
    S.activeCorpse = target;
    window.openModal();
  };

  window.openModal = () => {
    S.modalOpen = true;
    S.selected = null;
    document.getElementById('invModal').classList.add('open');
    document.getElementById('invModalTitle').textContent = S.activeCorpse ? `${S.activeCorpse.name} を漁る` : '装備 & インベントリ';
    document.getElementById('corpseSection').style.display = S.activeCorpse ? 'block' : 'none';
    if (S.activeCorpse) {
      document.getElementById('corpseTitle').textContent = `${S.activeCorpse.name} (${CFG.CORPSE_INV_COLS}×${CFG.CORPSE_INV_ROWS})`;
    }
    window.renderAllUI();
  };

  window.closeModal = () => {
    S.modalOpen = false;
    S.activeCorpse = null;
    S.selected = null;
    if (window.cancelDrag) window.cancelDrag();
    document.getElementById('invModal').classList.remove('open');
  };

  window.renderAllUI = () => {
    window.calcStats();
    renderEquip();
    renderGrid('playerGrid', S.player.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, 'player');
    if (S.activeCorpse) {
      renderGrid('corpseGrid', S.activeCorpse.items, CFG.CORPSE_INV_COLS, CFG.CORPSE_INV_ROWS, 'corpse');
    }
    renderDetails();
  };

  function renderEquip() {
    const el = document.getElementById('equipGrid');
    el.innerHTML = '';
    for (const sl of CFG.EQUIP_SLOTS) {
      const it = S.player.equip[sl.key];
      const div = document.createElement('div');
      div.className = 'equip-slot' + (S.selected && S.selected.src === 'equip' && S.selected.key === sl.key ? ' selected' : '');
      div.dataset.slot = sl.key;
      if (it) {
        div.style.borderColor = it.rarityColor;
        div.innerHTML = `${window.renderItemIcon(it, 'slot-icon')}<div class="slot-name" style="color:${it.rarityColor}">${it.name}</div>`;
        window.bindItemPointer(div, { src: 'equip', key: sl.key, item: it });
      } else {
        div.innerHTML = `<div class="slot-label">${sl.label}</div>`;
      }
      el.appendChild(div);
    }
  }

  function renderGrid(elId, list, cols, rows, src) {
    const CELL = CFG.CELL;
    const el = document.getElementById(elId);
    el.innerHTML = '';
    el.style.width = (cols * CELL) + 'px';
    el.style.height = (rows * CELL) + 'px';
    el.dataset.grid = src;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const c = document.createElement('div');
        c.className = 'grid-cell';
        c.style.left = (x * CELL) + 'px';
        c.style.top = (y * CELL) + 'px';
        c.style.width = CELL + 'px';
        c.style.height = CELL + 'px';
        c.dataset.grid = src;
        c.dataset.gx = x;
        c.dataset.gy = y;
        el.appendChild(c);
      }
    }
    for (const it of list) {
      const div = document.createElement('div');
      div.className = `inv-item r-${it.rarity}` + (S.selected && S.selected.item.id === it.id ? ' selected' : '');
      div.style.left = (it.x * CELL + 2) + 'px';
      div.style.top = (it.y * CELL + 2) + 'px';
      div.style.width = (it.w * CELL - 4) + 'px';
      div.style.height = (it.h * CELL - 4) + 'px';
      div.dataset.itemId = it.id;
      div.innerHTML = `${window.renderItemIcon(it, 'it-icon')}<div class="it-name" style="color:${it.rarityColor}">${it.name}</div><div class="it-sz">${it.w}×${it.h}</div>`;
      window.bindItemPointer(div, { src, item: it });
      el.appendChild(div);
    }
  }

  function statLine(it) {
    const p = [];
    if (it.atk) p.push(`攻+${it.atk}`);
    if (it.def) p.push(`防+${it.def}`);
    if (it.hp) p.push(`HP+${it.hp}`);
    if (it.spd) p.push(`速+${it.spd}%`);
    if (it.heal) p.push(`HP回復+${it.heal}`);
    return p.join(' / ') || '効果なし';
  }

  function makeBtn(label, cls, fn) {
    const b = document.createElement('button');
    b.className = `btn ${cls}`; b.textContent = label; b.onclick = fn; return b;
  }

  function renderDetails() {
    const d = document.getElementById('itemDetail');
    const a = document.getElementById('itemActions');
    a.innerHTML = '';
    if (!S.selected) {
      d.innerHTML = 'アイテムをタップで詳細、<strong>200ms長押し（PCはドラッグ）</strong>で移動・装備・回収。';
      return;
    }
    const { src, key, item } = S.selected;
    d.innerHTML = `<div class="detail-name" style="color:${item.rarityColor}">${window.renderItemIcon(item, 'detail-icon')}<span>${item.name} (${item.rarityName} / ${item.w}×${item.h})</span></div><div>${statLine(item)}</div>`;
    if (src === 'corpse') {
      a.appendChild(makeBtn('回収', 'btn-gold', () => {
        if (window.addToFirstFree(S.player.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, item)) {
          S.activeCorpse.items = S.activeCorpse.items.filter(x => x.id !== item.id);
          S.selected = null; window.renderAllUI();
        } else window.showToast('鞄に空きがありません');
      }));
    } else {
      if (item.type === 'consumable') {
        a.appendChild(makeBtn('使う', 'btn-ok', () => {
          S.player.hp = Math.min(S.player.maxHp, S.player.hp + item.heal);
          window.removeFromSrc(src, key, item);
          S.selected = null; window.renderAllUI();
        }));
      } else if (src === 'equip') {
        a.appendChild(makeBtn('外す', 'btn', () => {
          if (window.addToFirstFree(S.player.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, item)) {
            S.player.equip[key] = null; S.selected = null; window.renderAllUI();
          } else window.showToast('鞄に空きがありません');
        }));
      } else {
        const targetSlot = CFG.EQUIP_SLOTS.find(s => s.accept.includes(item.type));
        if (targetSlot) {
          a.appendChild(makeBtn('装備する', 'btn-gold', () => {
            window.equipFromInv(item, targetSlot.key);
            S.selected = null; window.renderAllUI();
          }));
        }
      }
      a.appendChild(makeBtn('捨てる', 'btn-danger', () => {
        window.removeFromSrc(src, key, item);
        S.selected = null; window.renderAllUI();
      }));
    }
  }
})();
