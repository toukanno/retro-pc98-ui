import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const geometrySrc = html.match(/\/\/ <window-geometry>([\s\S]*?)\/\/ <\/window-geometry>/)[1];
const { fitWindowRect, clampDragPosition, TASKBAR_HEIGHT } = new Function(
  geometrySrc + ';return { fitWindowRect, clampDragPosition, TASKBAR_HEIGHT };',
)();

test('初期配置が狭い画面でも画面内に収まる (#1)', () => {
  // エディタ初期配置 (320,30,300x280) を 375x667 のスマホ画面に置く
  const r = fitWindowRect(320, 30, 300, 280, 375, 667);
  assert.ok(r.x >= 0 && r.x + r.width <= 375, JSON.stringify(r));
  assert.ok(r.y >= 0 && r.y + r.height <= 667 - TASKBAR_HEIGHT, JSON.stringify(r));
  assert.equal(r.width, 300);
});

test('画面より大きいウィンドウは画面サイズまで縮む (#1)', () => {
  const r = fitWindowRect(20, 20, 280, 300, 240, 320);
  assert.equal(r.width, 240);
  assert.equal(r.x, 0);
  assert.ok(r.y + r.height <= 320 - TASKBAR_HEIGHT);
});

test('通常画面では初期配置がそのまま保たれる (#1)', () => {
  assert.deepEqual(fitWindowRect(20, 20, 280, 300, 1280, 800),
    { x: 20, y: 20, width: 280, height: 300 });
});

test('ドラッグで右・下へ見失えない (#1)', () => {
  const pos = clampDragPosition(5000, 5000, 300, 375, 667);
  assert.equal(pos.x, 75); // 375 - 300
  assert.ok(pos.y + 20 <= 667 - TASKBAR_HEIGHT, 'タイトルバーがタスクバーの上に残る');
  assert.deepEqual(clampDragPosition(-100, -100, 300, 375, 667), { x: 0, y: 0 });
});

test('閉じるボタン・メニュー・ファイル一覧がキーボード操作可能 (#2)', () => {
  assert.ok(!html.includes('<div class="close"'), 'div の閉じるボタンが残っている');
  assert.match(html, /<button type="button" class="close" aria-label=/);
  assert.match(html, /<button type="button" class="menu-item" onclick="clearEditor\(\)">/);
  assert.match(html, /<button type="button" aria-label="\$\{f\.name\}を開く"/);
  assert.ok(!html.includes('ondblclick'), 'ダブルクリック必須の操作が残っている');
});

test('ダイアログは単一化され Esc で閉じられる (#2)', () => {
  assert.match(html, /const existing=document\.getElementById\('aboutDlg'\);\s*\n\s*if\(existing\)/);
  assert.match(html, /e\.key==='Escape'/);
});

test('エディタ内容は確認なしに消えず localStorage に保存される (#3)', () => {
  assert.match(html, /confirmDiscardEditor\(\)/);
  assert.match(html, /localStorage\.setItem\(EDITOR_STORAGE_KEY/);
  assert.match(html, /localStorage\.getItem\(EDITOR_STORAGE_KEY\)/);
  assert.ok(!html.includes('editorContent'), '未使用の editorContent が残っている');
});

test('タスクバーの active / aria-pressed が同期される (#1)', () => {
  assert.match(html, /data-window="files" aria-pressed="false"/);
  assert.match(html, /btn\.classList\.toggle\('active',visible\)/);
  assert.match(html, /window\.addEventListener\('resize',refitWindows\)/);
});
