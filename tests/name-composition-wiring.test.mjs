import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const html = readFileSync("index.html", "utf8");
const gameSource = readFileSync("scripts/game.js", "utf8");

test("이름 입력은 한글 조합 이벤트를 구분한다", () => {
  assert.match(gameSource, /let isComposingName = false/);
  assert.match(gameSource, /addEventListener\("compositionstart"/);
  assert.match(gameSource, /addEventListener\("compositionend"/);
  assert.match(gameSource, /if \(isComposingName\) return/);
  assert.match(gameSource, /const rawName = els\.playerName\.value/);
  assert.match(gameSource, /validatePlayerName\(rawName\)/);
  assert.doesNotMatch(gameSource, /function normalizeNameField\(\)/);
});

test("이름 입력칸은 브라우저 조합을 자르지 않고 안내와 연결된다", () => {
  assert.doesNotMatch(html, /id="player-name"[\s\S]*?maxlength="3"/);
  assert.match(html, /aria-describedby="name-hint name-error"/);
  assert.match(html, /id="name-hint"/);
  assert.match(html, /type="module" src="scripts\/game\.js"/);
});
