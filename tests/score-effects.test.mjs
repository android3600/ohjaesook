import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("점수판은 상승 배지와 애니메이션 대상으로 구성되어 있다", () => {
  const html = readFileSync("index.html", "utf8");
  const gameSource = readFileSync("scripts/game.js", "utf8");

  assert.match(html, /id="score-cell"/);
  assert.match(html, /id="score-delta"/);
  assert.match(gameSource, /scoreCell: document\.getElementById\("score-cell"\)/);
  assert.match(gameSource, /scoreDelta: document\.getElementById\("score-delta"\)/);
});

test("매치 해결 후 점수 상승량이 렌더 옵션으로 전달된다", () => {
  const gameSource = readFileSync("scripts/game.js", "utf8");

  assert.match(gameSource, /matchedLine: lineIndex,\s+scoreDelta: removedCount,/);
  assert.match(gameSource, /function showScoreDelta\(delta\)/);
  assert.match(gameSource, /els\.scoreDelta\.textContent = `\+\$\{delta\}`/);
  assert.match(gameSource, /score-delta-pop/);
  assert.match(gameSource, /score-pop/);
});

test("CSS는 점수 상승 배지와 점수판 반응 애니메이션을 제공한다", () => {
  const css = readFileSync("styles/main.css", "utf8");

  assert.match(css, /\.score-cell/);
  assert.match(css, /\.score-delta/);
  assert.match(css, /\.score-delta-pop/);
  assert.match(css, /\.score-pop/);
  assert.match(css, /@keyframes scoreDeltaRise/);
  assert.match(css, /@keyframes scorePop/);
});
