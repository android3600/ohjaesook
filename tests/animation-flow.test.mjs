import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("매치 제거는 애니메이션 상태를 거친 뒤 처리된다", () => {
  const source = readFileSync("scripts/game.js", "utf8");

  assert.match(source, /const RESOLVE_ANIMATION_MS = 520/);
  assert.match(source, /isResolving: false/);
  assert.match(source, /state\.isResolving = true/);
  assert.match(source, /render\(\{ placedId, placedLine: lineIndex, matchedLine: lineIndex, removingIds \}\)/);
  assert.match(source, /window\.setTimeout\(\(\) => \{/);
  assert.match(source, /state\.isResolving = false/);
});

test("해결 중에는 추가 입력이 막히고 제거 카드 클래스가 렌더된다", () => {
  const source = readFileSync("scripts/game.js", "utf8");

  assert.match(source, /state\.isResolving \|\| state\.isAnimatingPlacement \|\| state\.isGameOver/);
  assert.match(source, /removingIds = new Set\(\)/);
  assert.match(source, /removingIds\.has\(card\.id\)/);
  assert.match(source, /cardElement\.classList\.add\("removing"\)/);
  assert.match(source, /button\.classList\.add\("resolving"\)/);
});

test("CSS는 제거 중인 라인의 조작과 제거 카드 시각 효과를 제공한다", () => {
  const css = readFileSync("styles/main.css", "utf8");

  assert.match(css, /\.line-button\.resolving/);
  assert.match(css, /\.card\.removing/);
  assert.match(css, /animation: removeCard 520ms ease forwards/);
});
