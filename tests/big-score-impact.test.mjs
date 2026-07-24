import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const html = fs.readFileSync("index.html", "utf8");
const gameSource = fs.readFileSync("scripts/game.js", "utf8");
const css = fs.readFileSync("styles/main.css", "utf8");

test("큰 득점 반응 배너가 게임 화면에 준비되어 있다", () => {
  assert.match(html, /id="combo-banner"/);
  assert.match(html, /class="combo-banner hidden"/);
  assert.match(gameSource, /comboBanner: document\.getElementById\("combo-banner"\)/);
});

test("3장 이상 제거 때 큰 득점 반응 타입을 렌더에 전달한다", () => {
  assert.match(gameSource, /function getScoreImpactType\(removedCount\)/);
  assert.match(gameSource, /if \(removedCount >= 4\) return "jackpot";/);
  assert.match(gameSource, /if \(removedCount >= 3\) return "big";/);
  assert.match(gameSource, /impactType: getScoreImpactType\(removedCount\)/);
  assert.match(gameSource, /if \(options\.impactType\) showScoreImpact\(options\.impactType, options\.scoreDelta\)/);
  assert.match(gameSource, /function showScoreImpact\(type, delta\)/);
});

test("CSS는 큰 득점과 대박 반응 애니메이션을 제공한다", () => {
  assert.match(css, /\.combo-banner/);
  assert.match(css, /\.combo-banner-pop/);
  assert.match(css, /\.board\.impact-board/);
  assert.match(css, /\.host\.host-impact/);
  assert.match(css, /\.game-screen\.impact-jackpot/);
  assert.match(css, /@keyframes comboBannerPop/);
  assert.match(css, /@keyframes boardImpactPulse/);
  assert.match(css, /@keyframes hostImpactBounce/);
});
