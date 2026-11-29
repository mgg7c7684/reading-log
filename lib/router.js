'use strict';
// リクエストのURLとメソッドを見て、やる処理を振り分けるファイル。
const path = require('node:path');
const pug = require('pug');
const books = require('./books');

// 状態の種類(キー: 画面に出す名前)
const STATUSES = { want: '読みたい', reading: '読書中', done: '読了' };

// pugのテンプレートからHTMLを作って返す
function render(res, view, data = {}, status = 200) {
  const file = path.join(__dirname, '..', 'views', `${view}.pug`);
  const html = pug.renderFile(file, { statuses: STATUSES, ...data });
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

// 別のページに移動させる
function redirect(res, location) {
  res.writeHead(303, { Location: location });
  res.end();
}

function notFound(res) {
  render(res, 'message', { message: 'ページが見つかりません。' }, 404);
}

// POSTで送られてきたフォームの中身を読み取る
async function readForm(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }
  return new URLSearchParams(body);
}

// フォームの値を、本のデータの形に整える
function toBookData(form) {
  const status = form.get('status');
  return {
    title: (form.get('title') || '').trim(),
    author: (form.get('author') || '').trim(),
    status: status in STATUSES ? status : 'want',
    memo: (form.get('memo') || '').trim()
  };
}

async function route(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;

    // 一覧ページ
    if (req.method === 'GET' && pathname === '/') {
      return render(res, 'index', { books: books.list() });
    }

    // 本を追加
    if (req.method === 'POST' && pathname === '/add') {
      const data = toBookData(await readForm(req));
      if (data.title) books.add(data); // タイトルが空なら何もしない
      return redirect(res, '/');
    }

    // 編集ページ
    if (req.method === 'GET' && pathname === '/edit') {
      const book = books.find(Number(url.searchParams.get('id')));
      if (!book) return notFound(res);
      return render(res, 'edit', { book });
    }

    // 編集した内容を保存
    if (req.method === 'POST' && pathname === '/update') {
      const form = await readForm(req);
      const data = toBookData(form);
      if (!data.title || !books.update(Number(form.get('id')), data)) return notFound(res);
      return redirect(res, '/');
    }

    // 本を削除
    if (req.method === 'POST' && pathname === '/delete') {
      const form = await readForm(req);
      books.remove(Number(form.get('id')));
      return redirect(res, '/');
    }

    notFound(res);
  } catch (e) {
    console.error('Error', e);
    render(res, 'message', { message: 'サーバーでエラーが発生しました。' }, 500);
  }
}

module.exports = { route };
