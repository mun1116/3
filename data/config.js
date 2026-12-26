// ゲーム全体の設定値（サイズ・グリッド数・装備スロット定義）
window.GAME_CONFIG = {
  CELL: 42,
  PLAYER_INV_COLS: 8,
  PLAYER_INV_ROWS: 5,
  CORPSE_INV_COLS: 6,
  CORPSE_INV_ROWS: 4,
  TILE: 48,
  MAP_W: 24,
  MAP_H: 16,
  EQUIP_SLOTS: [
    { key: 'head',  label: '頭',   accept: ['head'] },
    { key: 'body',  label: '胴',   accept: ['body'] },
    { key: 'hands', label: '手',   accept: ['hands'] },
    { key: 'acc',   label: '装飾', accept: ['acc'] },
    { key: 'main',  label: '右手', accept: ['weapon'] },
    { key: 'off',   label: '左手', accept: ['shield', 'weapon'] },
    { key: 'legs',  label: '脚',   accept: ['legs'] },
    { key: 'feet',  label: '靴',   accept: ['feet'] },
  ],
};
