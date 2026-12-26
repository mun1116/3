// ゲーム全体の共有状態とユーティリティ
window.GameState = {
  map: [],
  enemies: [],
  corpses: [],
  chests: [],
  slashes: [],
  floatTexts: [],
  kills: 0,
  nextItemId: 1,
  modalOpen: false,
  activeCorpse: null,
  selected: null, // { src: 'equip'|'player'|'corpse', key?, item }
  camX: 0,
  camY: 0,
  keys: {},
  stickVec: { x: 0, y: 0 },
  player: {
    x: 0, y: 0, r: 15, angle: 0,
    hp: 100, maxHp: 100, atk: 12, def: 2, speed: 165,
    atkCd: 0, invuln: 0,
    equip: { head: null, body: null, hands: null, acc: null, main: null, off: null, legs: null, feet: null },
    inv: [],
  },
};

window.randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

let toastTimer = null;
window.showToast = (msg) => {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
};
