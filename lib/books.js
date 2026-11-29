'use strict';
// 本のデータを管理するファイル。
// データはメモリ上の配列 books に持ち、変更のたびに data/books.json に保存する。
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'books.json');

// 起動時に、保存済みのファイルがあれば読み込む
let books = [];
if (fs.existsSync(DATA_FILE)) {
  books = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// 配列の中身をファイルに書き出す
function save() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(books, null, 2));
}

// 一覧(新しく追加した本が先頭)
function list() {
  return [...books].reverse();
}

// id から1冊を探す(なければ undefined)
function find(id) {
  return books.find(book => book.id === id);
}

// 追加
function add({ title, author, status, memo }) {
  const id = books.length === 0 ? 1 : Math.max(...books.map(b => b.id)) + 1;
  books.push({ id, title, author, status, memo });
  save();
}

// 更新(見つからなければ false)
function update(id, { title, author, status, memo }) {
  const book = find(id);
  if (!book) return false;
  Object.assign(book, { title, author, status, memo });
  save();
  return true;
}

// 削除
function remove(id) {
  books = books.filter(book => book.id !== id);
  save();
}

module.exports = { list, find, add, update, remove };
