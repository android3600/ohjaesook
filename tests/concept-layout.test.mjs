import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("styles/main.css", "utf8");
const gameSource = readFileSync("scripts/game.js", "utf8");

test("게임 화면은 확대된 카드판과 현재 패만 제공한다", () => {
  assert.match(html, /class="[^"]*score-cabinet/);
  assert.match(html, /class="[^"]*board-frame/);
  assert.match(html, /class="current-card-panel"/);
  assert.doesNotMatch(html, /<div[^>]+class="deck-display"/);
  assert.doesNotMatch(html, /id="deck-count"/);
  assert.doesNotMatch(html, /class="deck-art"/);
  assert.doesNotMatch(html, /남은 카드/);
  assert.doesNotMatch(css, /\.deck-display/);
  assert.doesNotMatch(css, /\.deck-art/);
  assert.doesNotMatch(gameSource, /deckCount/);
  assert.doesNotMatch(gameSource, /남은 카드/);
  assert.doesNotMatch(html, /id="draw-button"/);
  assert.doesNotMatch(html, />\s*덱\s*</);
});

test("점수판은 단일 난이도 표시를 노출하지 않는다", () => {
  assert.doesNotMatch(html, /difficulty-metric/);
  assert.doesNotMatch(html, />\s*난이도\s*</);
  assert.doesNotMatch(html, />\s*노멀\s*</);
  assert.doesNotMatch(css, /\.difficulty-metric/);
  assert.doesNotMatch(css, /\.pill/);
});

test("사용하지 않는 하단 게임 도구와 일시정지 화면을 제거한다", () => {
  assert.doesNotMatch(html, /id="tool-dock"/);
  assert.doesNotMatch(html, /id="hint-button"/);
  assert.doesNotMatch(html, /id="undo-button"/);
  assert.doesNotMatch(html, /id="preview-button"/);
  assert.doesNotMatch(html, /id="pause-button"/);
  assert.doesNotMatch(html, /id="pause-overlay"/);
});

test("나눔고딕과 화투판 배경, 배치 줄 효과를 사용한다", () => {
  assert.match(css, /font-family:\s*"Nanum Gothic",\s*"나눔고딕",\s*sans-serif/);
  assert.match(css, /background-image:\s*url\("\.\.\/assets\/backgrounds\/hwatu-board\.png"\)/);
  assert.match(css, /\.line-button\.placed-line::after/);
  assert.match(css, /letter-spacing:\s*0/);
});

test("작은 화면과 움직임 감소 환경을 지원한다", () => {
  assert.match(css, /@media \(max-height:\s*700px\)/);
  assert.match(css, /@media \(max-width:\s*520px\) and \(max-aspect-ratio:\s*9\s*\/\s*16\)/);
  assert.match(css, /height:\s*100dvh/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /:focus-visible/);
});
