# Dark Dungeon 2D（ハクスラ・プロトタイプ v3）

これからアイテム・装備・レアリティ・PNG画像を自分でどんどん追加しやすいように、**データ（`data/`）・画像（`assets/`）・見た目（`css/`）・ロジック（`js/`）**を細かく分割した構成です。ビルド不要でそのまま GitHub Pages に置けます。

## フォルダ構成
```text
dark-dungeon-2d/
├── index.html          # 画面の骨組み
├── assets/
│   └── items/          # ★ アイテムのPNG画像を置くフォルダ
├── css/
│   └── style.css       # UI・モーダル・レアリティ枠色・画像サイズ調整
├── data/               # ★ ここを編集してアイテムや設定を追加
│   ├── config.js       # グリッドサイズ・マップサイズ・装備スロット定義
│   ├── rarities.js     # レアリティ（倍率・ドロップ率・色）
│   └── items.js        # アイテムマスターデータ（img パス指定可）
└── js/                 # ゲーム本体のロジック
    ├── state.js        # プレイヤー・敵・死骸などの状態管理
    ├── inventory.js    # アイテム生成・グリッド配置判定・ステータス計算
    ├── ui.js           # 装備画面・インベントリ・詳細バー・画像フォールバック描画
    ├── dragdrop.js     # 200ms長押しドラッグ＆ドロップ（ゴースト画像対応）
    ├── game.js         # ダンジョン生成・戦闘・Canvas描画ループ
    └── main.js         # キーボード/タッチ入力とゲーム起動
```

## アイテム画像をPNGに置き換える方法
1. `assets/items/` フォルダに透過PNG画像を入れます（例: `sword.png`）。
2. `data/items.js` の該当アイテムの `img` にパスを指定します。
   ```js
   { base: '錆びた長剣', icon: '🗡️', img: 'assets/items/sword.png', type: 'weapon', w: 1, h: 3, atk: 8 },
   ```
3. 画像がまだ無いアイテムは `img: ''` のままにしておけば、自動で `icon`（絵文字）が表示されます。

※ ドット絵を滑らかに表示したい場合は、`css/style.css` の `.it-img` 内にある `image-rendering: pixelated;` を削除してください。

## GitHub Pages で公開する手順
1. ZIP を解凍し、`index.html` や `assets/`, `css/`, `data/`, `js/` フォルダをそのままリポジトリにアップロード（push）します。
2. **Settings** → **Pages** で、`main` ブランチの `/ (root)` を選択して **Save** します。
