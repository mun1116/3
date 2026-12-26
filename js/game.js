// ダンジョン生成・戦闘・描画ループ
(() => {
  const CFG = window.GAME_CONFIG;
  const S = window.GameState;
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let vw = window.innerWidth, vh = window.innerHeight;

  window.resizeCanvas = () => {
    vw = window.innerWidth; vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener('resize', window.resizeCanvas);
  window.resizeCanvas();

  window.buildDungeon = () => {
    const T = CFG.TILE;
    S.map = Array.from({ length: CFG.MAP_H }, (_, y) =>
      Array.from({ length: CFG.MAP_W }, (_, x) => (x === 0 || y === 0 || x === CFG.MAP_W - 1 || y === CFG.MAP_H - 1 ? 1 : 0))
    );
    const pillars = [[6,4],[17,4],[6,11],[17,11],[11,7],[12,8]];
    for (const [px, py] of pillars) S.map[py][px] = 1;

    const p = S.player;
    p.x = 3.5 * T; p.y = 8 * T;
    p.inv = [];
    p.equip = {
      head: null, body: null, hands: null, acc: null,
      main: window.createItem(window.ITEM_TEMPLATES[0], window.RARITIES[0]),
      off: null, legs: null, feet: null
    };
    window.addToFirstFree(p.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, window.createItem(window.ITEM_TEMPLATES[10]));
    window.addToFirstFree(p.inv, CFG.PLAYER_INV_COLS, CFG.PLAYER_INV_ROWS, window.createItem(window.ITEM_TEMPLATES[3]));

    S.enemies = [
      { x: 10 * T, y: 4 * T, r: 15, hp: 42, maxHp: 42, spd: 68, hitCd: 0, atkCd: 0 },
      { x: 14 * T, y: 12 * T, r: 15, hp: 48, maxHp: 48, spd: 72, hitCd: 0, atkCd: 0 },
      { x: 19 * T, y: 6 * T, r: 16, hp: 56, maxHp: 56, spd: 74, hitCd: 0, atkCd: 0 },
      { x: 19 * T, y: 11 * T, r: 16, hp: 56, maxHp: 56, spd: 70, hitCd: 0, atkCd: 0 },
    ];
    S.corpses = [];
    S.chests = [
      { x: 8 * T, y: 13 * T, name: '古い宝箱', items: [window.createItem(), window.createItem()] },
      { x: 20 * T, y: 3 * T, name: '豪奢な宝箱', items: [window.createItem(null, window.RARITIES[1]), window.createItem()] },
    ];
    S.chests.forEach(c => {
      const placed = [];
      for (const it of c.items) window.addToFirstFree(placed, CFG.CORPSE_INV_COLS, CFG.CORPSE_INV_ROWS, it);
      c.items = placed;
    });
    S.slashes = []; S.floatTexts = []; S.kills = 0;
    window.calcStats();
    p.hp = p.maxHp;
    window.calcStats();
  };

  function isWall(wx, wy) {
    const tx = Math.floor(wx / CFG.TILE), ty = Math.floor(wy / CFG.TILE);
    if (tx < 0 || ty < 0 || tx >= CFG.MAP_W || ty >= CFG.MAP_H) return true;
    return S.map[ty][tx] === 1;
  }

  function moveWithWall(ent, dx, dy) {
    const r = ent.r;
    const nx = ent.x + dx;
    if (!isWall(nx - r, ent.y - r) && !isWall(nx + r, ent.y - r) &&
        !isWall(nx - r, ent.y + r) && !isWall(nx + r, ent.y + r)) ent.x = nx;
    const ny = ent.y + dy;
    if (!isWall(ent.x - r, ny - r) && !isWall(ent.x + r, ny - r) &&
        !isWall(ent.x - r, ny + r) && !isWall(ent.x + r, ny + r)) ent.y = ny;
  }

  window.getNearestLootable = () => {
    let best = null, bestD = 76;
    for (const o of [...S.corpses, ...S.chests]) {
      const d = Math.hypot(o.x - S.player.x, o.y - S.player.y);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  };

  window.tryLootNearby = () => {
    const t = window.getNearestLootable();
    if (t) window.openLootModal(t);
  };

  window.doAttack = () => {
    const p = S.player;
    if (S.modalOpen || p.atkCd > 0) return;
    p.atkCd = 0.34;
    S.slashes.push({ x: p.x, y: p.y, angle: p.angle, life: 0.16 });
    const range = 66;
    for (let i = S.enemies.length - 1; i >= 0; i--) {
      const en = S.enemies[i];
      const dx = en.x - p.x, dy = en.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= range + en.r) {
        let diff = Math.atan2(dy, dx) - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < 1.15) {
          const dmg = Math.max(1, Math.round(p.atk * (0.9 + Math.random() * 0.2)));
          en.hp -= dmg; en.hitCd = 0.18;
          moveWithWall(en, (dx / (d || 1)) * 18, (dy / (d || 1)) * 18);
          S.floatTexts.push({ x: en.x, y: en.y - 20, text: `-${dmg}`, color: '#ffe27a', life: 0.55 });
          if (en.hp <= 0) {
            S.kills++;
            const loot = [];
            const cnt = window.randInt(1, 3);
            for (let k = 0; k < cnt; k++) {
              window.addToFirstFree(loot, CFG.CORPSE_INV_COLS, CFG.CORPSE_INV_ROWS, window.createItem());
            }
            S.corpses.push({ x: en.x, y: en.y, name: 'スケルトンの死骸', items: loot, isCorpse: true });
            S.enemies.splice(i, 1);
            window.calcStats();
            window.showToast('死骸から戦利品を漁れます');
          }
        }
      }
    }
  };

  let last = performance.now();
  window.startLoop = () => requestAnimationFrame(loop);

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!S.modalOpen) update(dt);
    draw(now * 0.001);
    requestAnimationFrame(loop);
  }

  function update(dt) {
    const p = S.player;
    let mx = S.stickVec.x, my = S.stickVec.y;
    if (S.keys.KeyW || S.keys.ArrowUp) my -= 1;
    if (S.keys.KeyS || S.keys.ArrowDown) my += 1;
    if (S.keys.KeyA || S.keys.ArrowLeft) mx -= 1;
    if (S.keys.KeyD || S.keys.ArrowRight) mx += 1;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    if (len > 0.05) moveWithWall(p, mx * p.speed * dt, my * p.speed * dt);

    if (p.atkCd > 0) p.atkCd -= dt;
    if (p.invuln > 0) p.invuln -= dt;

    for (const en of S.enemies) {
      if (en.hitCd > 0) en.hitCd -= dt;
      if (en.atkCd > 0) en.atkCd -= dt;
      const dx = p.x - en.x, dy = p.y - en.y;
      const d = Math.hypot(dx, dy);
      if (d < 340 && d > en.r + p.r + 4) {
        moveWithWall(en, (dx / d) * en.spd * dt, (dy / d) * en.spd * dt);
      } else if (d <= en.r + p.r + 12 && en.atkCd <= 0 && p.invuln <= 0) {
        en.atkCd = 1.0; p.invuln = 0.45;
        const dmg = Math.max(1, 11 - p.def);
        p.hp = Math.max(0, p.hp - dmg);
        S.floatTexts.push({ x: p.x, y: p.y - 22, text: `-${dmg}`, color: '#ff6b6b', life: 0.6 });
        window.calcStats();
        if (p.hp <= 0) { window.showToast('倒れた… 再出撃します'); window.buildDungeon(); }
      }
    }

    S.slashes.forEach(s => s.life -= dt);
    S.slashes = S.slashes.filter(s => s.life > 0);
    S.floatTexts.forEach(f => { f.y -= 28 * dt; f.life -= dt; });
    S.floatTexts = S.floatTexts.filter(f => f.life > 0);

    const near = window.getNearestLootable();
    const lb = document.getElementById('lootBtn');
    if (near) {
      lb.classList.add('show');
      lb.textContent = near.items.length ? `🔍 漁る (${near.items.length})` : '空';
    } else lb.classList.remove('show');
  }

  function draw(t) {
    const p = S.player;
    const T = CFG.TILE;
    S.camX = p.x - vw / 2;
    S.camY = p.y - vh / 2;
    ctx.fillStyle = '#0c0a12';
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(-S.camX, -S.camY);

    for (let y = 0; y < CFG.MAP_H; y++) {
      for (let x = 0; x < CFG.MAP_W; x++) {
        const px = x * T, py = y * T;
        if (S.map[y][x] === 1) {
          ctx.fillStyle = '#252131';
          ctx.fillRect(px, py, T, T);
          ctx.strokeStyle = '#38324a';
          ctx.strokeRect(px + 1, py + 1, T - 2, T - 2);
        } else {
          ctx.fillStyle = ((x + y) % 2 === 0) ? '#1c1824' : '#181520';
          ctx.fillRect(px, py, T, T);
        }
      }
    }

    for (const c of S.chests) {
      ctx.fillStyle = c.items.length ? '#8a6229' : '#42382c';
      ctx.fillRect(c.x - 16, c.y - 12, 32, 24);
      ctx.strokeStyle = c.items.length ? '#f0c85a' : '#695c4e';
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x - 16, c.y - 12, 32, 24);
    }

    for (const c of S.corpses) {
      ctx.save();
      ctx.globalAlpha = c.items.length ? 1 : 0.42;
      ctx.fillStyle = '#bfb6c9';
      ctx.beginPath(); ctx.ellipse(c.x, c.y, 16, 9, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8e0f0';
      ctx.beginPath(); ctx.arc(c.x - 8, c.y - 3, 6, 0, Math.PI * 2); ctx.fill();
      if (c.items.length) {
        ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 20, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    for (const en of S.enemies) {
      ctx.fillStyle = en.hitCd > 0 ? '#ffffff' : '#d8d0e3';
      ctx.beginPath(); ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#211c2b';
      ctx.beginPath(); ctx.arc(en.x - 5, en.y - 3, 3, 0, Math.PI * 2); ctx.arc(en.x + 5, en.y - 3, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2236';
      ctx.fillRect(en.x - 16, en.y - 24, 32, 4);
      ctx.fillStyle = '#e35656';
      ctx.fillRect(en.x - 16, en.y - 24, 32 * Math.max(0, en.hp / en.maxHp), 4);
    }

    for (const s of S.slashes) {
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      ctx.strokeStyle = `rgba(255, 224, 130, ${s.life / 0.16})`;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(0, 0, 48, -0.85, 0.85); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.invuln > 0 ? '#ff9d9d' : '#6ea8ff';
    ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.arc(16, 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';
    for (const f of S.floatTexts) {
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }

    ctx.restore();

    const flicker = Math.sin(t * 9) * 10;
    const grad = ctx.createRadialGradient(vw / 2, vh / 2, 45, vw / 2, vh / 2, Math.max(vw, vh) * 0.56 + flicker);
    grad.addColorStop(0, 'rgba(255, 195, 110, 0.08)');
    grad.addColorStop(0.35, 'rgba(15, 10, 22, 0.12)');
    grad.addColorStop(1, 'rgba(5, 3, 10, 0.72)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);
  }
})();
