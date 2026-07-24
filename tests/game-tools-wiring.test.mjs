import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync("scripts/game.js", "utf8");

test("48장 덱은 각 카드의 월별 변형 번호를 보존한다", () => {
  assert.match(source, /variant:\s*copy/);
  assert.match(source, /getCardAsset/);
});

test("게임 시작 직후 이번 패를 자동으로 공급한다", () => {
  assert.match(source, /function dealNextCard\(\)/);
  assert.match(source, /for \(let index = 0; index < LINE_COUNT; index \+= 1\)[\s\S]*?dealNextCard\(\);[\s\S]*?showScreen\("game"\)/);
});

test("일반 배치와 매치 해결 뒤 다음 패를 자동으로 공급한다", () => {
  assert.match(source, /dealNextCard\(\);\s+render\(\{ placedId, placedLine: lineIndex \}\)/);
  assert.match(source, /dealNextCard\(\);\s+render\(\{\s+matchedLine: lineIndex/);
});

test("방금 배치한 줄에만 노란 연결 효과 상태를 전달한다", () => {
  assert.match(source, /function renderBoard\(\{ placedId = null, placedLine = null, matchedLine = null/);
  assert.match(source, /if \(placedLine === lineIndex\) button\.classList\.add\("placed-line"\)/);
  assert.doesNotMatch(source, /if \(line\.length > 1\) button\.classList\.add\("preview-link"\)/);
});

test("제거된 도구와 클릭형 덱 이벤트를 더 이상 연결하지 않는다", () => {
  assert.doesNotMatch(source, /hintButton|undoButton|previewButton|pauseButton|drawButton/);
  assert.doesNotMatch(source, /addEventListener\("click", drawCard\)/);
});

test("게임오버는 마지막 보드를 복제해 배경에 유지한다", () => {
  assert.match(source, /function renderGameOverBoard\(\)/);
  assert.match(source, /els\.board\.cloneNode\(true\)/);
  assert.match(source, /els\.gameOverBoard\.replaceChildren\(boardCopy\)/);
});
