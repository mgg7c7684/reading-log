# 本棚ログ

## 起動方法
```bash
docker compose up -d
docker compose exec app bash
# コンテナ内で
yarn install
node index.js
```
ブラウザで http://localhost:8000 を開きます。テストは `yarn test` です。

## ファイルの役割
| ファイル | 役割 |
|---|---|
| `index.js` | サーバーを起動する |
| `lib/router.js` | URLごとに処理を振り分ける |
| `lib/books.js` | 本のデータを保存・取得する(`data/books.json`) |
| `views/*.pug` | 画面のHTML |
