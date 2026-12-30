# PC-98風UI

retro-pc98-ui - ブラウザで動作するWebアプリケーション

## 起動方法

```bash
open index.html
```

またはブラウザで `index.html` を直接開いてください。

## 技術スタック

- HTML / CSS / JavaScript（単一ファイル、外部依存なし）
- レスポンシブ対応（モバイル・デスクトップ）

## 機能

- ブラウザだけで完結するPC-98風UIアプリ
- ウィンドウのドラッグ移動（画面外へ見失わないようクランプ）、タスクバーで表示切替
- ファイル一覧からエディタでファイルを開く（キーボード操作対応）
- エディタの内容はlocalStorageに保存され、次回起動時に復元される
- 起動画面はクリック／キー入力でスキップ可能

## テスト

```bash
npm test   # node --test（依存関係なし、Node.js 18以降）
```

## デモ

https://toukanno.github.io/retro-pc98-ui/

## ライセンス

[MIT License](LICENSE)
