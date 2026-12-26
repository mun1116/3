// アイテムマスターデータ
// 新しいアイテムを追加したいときは、この配列に1行コピーして増やすだけでOKです！
// type の種類: 'weapon', 'shield', 'head', 'body', 'hands', 'legs', 'feet', 'acc', 'consumable'
//
// ★ PNG画像で表示したい場合：
//   assets/items/ フォルダに画像を置き、img: 'assets/items/ファイル名.png' を指定してください。
//   img が未設定、または画像が見つからない場合は自動で icon（絵文字）にフォールバックします。
window.ITEM_TEMPLATES = [
  { base: '錆びた長剣',     icon: '🗡️', img: '', type: 'weapon',     w: 1, h: 3, atk: 8 },
  { base: 'バトルアックス', icon: '🪓', img: '', type: 'weapon',     w: 2, h: 3, atk: 12 },
  { base: '短剣',           icon: '🔪', img: '', type: 'weapon',     w: 1, h: 2, atk: 6, spd: 8 },
  { base: '木製の盾',       icon: '🛡️', img: '', type: 'shield',     w: 2, h: 2, def: 4, hp: 10 },
  { base: '鉄の兜',         icon: '🪖', img: '', type: 'head',       w: 2, h: 2, def: 3, hp: 8 },
  { base: '鎖帷子の鎧',     icon: '🦺', img: '', type: 'body',       w: 2, h: 3, def: 6, hp: 20 },
  { base: '革の手袋',       icon: '🧤', img: '', type: 'hands',      w: 1, h: 1, def: 1, atk: 2 },
  { base: '鉄の脚甲',       icon: '👖', img: '', type: 'legs',       w: 2, h: 2, def: 4, hp: 10 },
  { base: '旅人の靴',       icon: '👢', img: '', type: 'feet',       w: 2, h: 1, def: 1, spd: 12 },
  { base: '古びた指輪',     icon: '💍', img: '', type: 'acc',        w: 1, h: 1, atk: 2, hp: 8 },
  { base: '回復薬',         icon: '🧪', img: '', type: 'consumable', w: 1, h: 1, heal: 45 },
];
