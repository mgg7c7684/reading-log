'use strict';
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
// books.js を読み込む前に、テスト用のデータファイルを指定する
const DATA_FILE = path.join(os.tmpdir(), `books-test-${process.pid}.json`);
process.env.DATA_FILE = DATA_FILE;

const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const router = require('./lib/router');
const books = require('./lib/books');

let server;
let base;

test.before(async () => {
  server = http.createServer((req, res) => router.route(req, res));
  await new Promise(resolve => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => {
  server.close();
  fs.rmSync(DATA_FILE, { force: true });
});

// フォームを送信する(リダイレクトは追いかけない)
function post(pathname, form) {
  return fetch(base + pathname, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(form).toString(),
    redirect: 'manual'
  });
}

test('本を追加すると一覧に出る', async () => {
  const res = await post('/add', { title: '吾輩は猫である', author: '夏目漱石', status: 'done', memo: '面白い' });
  assert.strictEqual(res.status, 303);
  assert.strictEqual(books.list().length, 1);
  assert.strictEqual(books.list()[0].title, '吾輩は猫である');

  const page = await fetch(base + '/');
  assert.strictEqual(page.status, 200);
  assert.ok((await page.text()).includes('吾輩は猫である'));
});

test('タイトルが空なら追加されない', async () => {
  const before = books.list().length;
  await post('/add', { title: '   ' });
  assert.strictEqual(books.list().length, before);
});

test('本を編集できる', async () => {
  const { id } = books.list()[0];
  const res = await post('/update', { id, title: '坊っちゃん', author: '夏目漱石', status: 'reading', memo: '' });
  assert.strictEqual(res.status, 303);
  assert.strictEqual(books.find(id).title, '坊っちゃん');
  assert.strictEqual(books.find(id).status, 'reading');
});

test('本を削除できる', async () => {
  const { id } = books.list()[0];
  await post('/delete', { id });
  assert.strictEqual(books.find(id), undefined);
});

test('存在しないページと存在しない本は404', async () => {
  assert.strictEqual((await fetch(base + '/nothing')).status, 404);
  assert.strictEqual((await fetch(base + '/edit?id=999')).status, 404);
});
