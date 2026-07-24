import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const gameSource = readFileSync("scripts/game.js", "utf8");
const css = readFileSync("styles/main.css", "utf8");
const readme = readFileSync("README.md", "utf8");
const startGameBody = gameSource.slice(
  gameSource.indexOf("function startGame"),
  gameSource.indexOf("function showScreen"),
);

test("현재 패는 포인터 드래그 배치 입력을 연결한다", () => {
  assert.match(gameSource, /let dragState = null/);
  assert.match(gameSource, /function bindCurrentCardDrag\(\)/);
  assert.match(gameSource, /els\.currentCard\.addEventListener\("pointerdown", handleCurrentCardPointerDown\)/);
  assert.match(gameSource, /bindCurrentCardDrag\(\)/);
});

test("드래그 종료 시 라인 위에서만 기존 배치 함수를 호출한다", () => {
  assert.match(gameSource, /function findLineIndexFromPoint\(x, y\)/);
  assert.match(gameSource, /document\.elementFromPoint\(x, y\)/);
  assert.match(gameSource, /function handleCurrentCardPointerUp\(event\)/);
  assert.match(gameSource, /if \(dropLineIndex !== null\) placeCard\(dropLineIndex\)/);
  assert.match(gameSource, /function resetDragState\(\)/);
});

test("라인 클릭 배치는 현재 패 이동 모션을 거친 뒤 처리된다", () => {
  assert.match(gameSource, /isAnimatingPlacement: false/);
  assert.match(gameSource, /const PLACE_ANIMATION_MS = 260/);
  assert.match(gameSource, /function animateCurrentCardToLine\(lineIndex\)/);
  assert.match(gameSource, /button\.addEventListener\("click", \(\) => animateCurrentCardToLine\(lineIndex\)\)/);
  assert.match(gameSource, /state\.isAnimatingPlacement = true/);
  assert.match(startGameBody, /state\.isResolving = false;\s+state\.isAnimatingPlacement = false;\s+state\.lastDialogues = \[\];/);
  assert.match(gameSource, /placeCard\(lineIndex\)/);
  assert.match(gameSource, /state\.isAnimatingPlacement/);
});

test("CSS와 문서는 모바일 드래그 조작감을 제공한다", () => {
  assert.match(css, /\.current-card-draggable/);
  assert.match(css, /\.current-card-dragging/);
  assert.match(css, /\.drag-targets-active \.line-button\.can-place/);
  assert.match(css, /\.line-button\.drag-over/);
  assert.match(css, /\.current-card-return/);
  assert.match(readme, /현재 패 드래그\/터치 배치/);
});

test("CSS는 현재 패가 라인으로 날아가는 이동 모션을 제공한다", () => {
  assert.match(css, /\.current-card-flying/);
  assert.match(css, /animation: cardFlyToLine 260ms/);
  assert.match(css, /@keyframes cardFlyToLine/);
  assert.match(css, /var\(--card-fly-x\)/);
  assert.match(css, /var\(--card-fly-y\)/);
});
