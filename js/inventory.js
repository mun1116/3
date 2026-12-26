// アイテム生成・グリッド配置判定・ステータス計算
(() => {
  const CFG = window.GAME_CONFIG;
  const S = window.GameState;

  window.pickRarity = () => {
    const total = window.RARITIES.reduce((s, r) => s + r.w, 0);
    let r = Math.random() * total;
    for (const rar of window.RARITIES) {
      r -= rar.w;
      if (r <= 0) return rar;
    }
    return window.RARITIES[0];
  };

  window.createItem = (forcedTemplate, forcedRarity) => {
    const list = window.ITEM_TEMPLATES;
    const tpl = forcedTemplate || list[window.randInt(0, list.length - 1)];
    const rar = forcedRarity || (tpl.type === 'consumable' ? window.RARITIES[0] : window.pickRarity());
    return {
      id: S.nextItemId++,
      name: (tpl.type === 'consumable' || rar.id === 'common') ? tpl.base : `${rar.name}の${tpl.base}`,
      icon: tpl.icon,
      img: tpl.img || '',
      type: tpl.type,
      rarity: rar.id,
      rarityName: rar.name,
      rarityColor: rar.color,
      w: tpl.w, h: tpl.h,
      atk: tpl.atk ? Math.round(tpl.atk * rar.mult) : 0,
      def: tpl.def ? Math.round(tpl.def * rar.mult) : 0,
      hp: tpl.hp ? Math.round(tpl.hp * rar.mult) : 0,
      spd: tpl.spd ? Math.round(tpl.spd * (0.8 + rar.mult * 0.2)) : 0,
      heal: tpl.heal || 0,
      x: 0, y: 0,
    };
  };

  window.canPlace = (grid, cols, rows, item, gx, gy, ignoreId = null) => {
    if (gx < 0 || gy < 0 || gx + item.w > cols || gy + item.h > rows) return false;
    for (const other of grid) {
      if (other.id === ignoreId) continue;
      if (gx < other.x + other.w && gx + item.w > other.x &&
          gy < other.y + other.h && gy + item.h > other.y) {
        return false;
      }
    }
    return true;
  };

  window.addToFirstFree = (grid, cols, rows, item) => {
    for (let y = 0; y <= rows - item.h; y++) {
      for (let x = 0; x <= cols - item.w; x++) {
        if (window.canPlace(grid, cols, rows, item, x, y)) {
          item.x = x; item.y = y; grid.push(item); return true;
        }
      }
    }
    return false;
  };

  window.calcStats = () => {
    const p = S.player;
    let atk = 8, def = 0, hpBonus = 0, spdPct = 100;
    for (const k of Object.keys(p.equip)) {
      const it = p.equip[k];
      if (!it) continue;
      atk += it.atk || 0;
      def += it.def || 0;
      hpBonus += it.hp || 0;
      spdPct += it.spd || 0;
    }
    p.atk = atk;
    p.def = def;
    p.maxHp = 100 + hpBonus;
    p.speed = 165 * (spdPct / 100);
    if (p.hp > p.maxHp) p.hp = p.maxHp;

    document.getElementById('hpText').textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    document.getElementById('hpFill').style.width = `${Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100))}%`;
    document.getElementById('stAtk').textContent = atk;
    document.getElementById('stDef').textContent = def;
    document.getElementById('stSpd').textContent = `${spdPct}%`;
    document.getElementById('stKill').textContent = S.kills;
    document.getElementById('modalStatsText').textContent = `攻${atk} / 防${def} / HP${p.maxHp} / 速${spdPct}%`;
  };

  window.removeFromSrc = (src, key, item) => {
    if (src === 'equip') S.player.equip[key] = null;
    else if (src === 'player') S.player.inv = S.player.inv.filter(x => x.id !== item.id);
    else if (src === 'corpse' && S.activeCorpse) S.activeCorpse.items = S.activeCorpse.items.filter(x => x.id !== item.id);
  };

  window.equipFromInv = (item, slotKey) => {
    const prev = S.player.equip[slotKey];
    S.player.inv = S.player.inv.filter(x => x.id !== item.id);
    S.player.equip[slotKey] = item;
    if (prev) window.addToFirstFree(S.player.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, prev);
  };
})();
