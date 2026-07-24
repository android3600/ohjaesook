import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("초안과 실제 게임을 겹쳐 보는 비교 화면을 제공한다", () => {
  assert.equal(existsSync("comparison.html"), true);
  assert.equal(existsSync("styles/comparison.css"), true);
  assert.equal(existsSync("scripts/comparison.js"), true);

  const html = readFileSync("comparison.html", "utf8");
  assert.match(html, /id="comparison-stage"/);
  assert.match(html, /id="reference-image"/);
  assert.match(html, /id="live-preview"/);
  assert.match(html, /id="opacity-control"/);
  assert.match(html, /assets\/concepts\/main-screen-concept\.png/);
  assert.match(html, /assets\/concepts\/flow-screens-concept\.png/);
});

test("비교 화면은 9대16 기준과 이름 화면 왼쪽 자르기를 지원한다", () => {
  const css = readFileSync("styles/comparison.css", "utf8");
  const script = readFileSync("scripts/comparison.js", "utf8");

  assert.match(css, /aspect-ratio:\s*9\s*\/\s*16/);
  assert.match(css, /\.comparison-stage\.name-mode/);
  assert.match(script, /opacity-control/);
  assert.match(script, /name-mode/);
  assert.match(script, /game-mode/);
  assert.match(script, /gameover-mode/);
  assert.match(script, /\?preview=game/);
  assert.match(script, /\?preview=gameover/);

  const gameSource = readFileSync("scripts/game.js", "utf8");
  assert.match(gameSource, /URLSearchParams/);
  assert.match(gameSource, /previewMode === "game"/);
  assert.match(gameSource, /previewMode === "gameover"/);
});
