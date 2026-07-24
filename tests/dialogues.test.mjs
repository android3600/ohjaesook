import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

function loadDialogueData() {
  const source = readFileSync("scripts/dialogues.js", "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { filename: "scripts/dialogues.js" });
  return sandbox.window.OHJAESOOK_DIALOGUES;
}

test("대사 데이터는 공통 160개와 이름별 100개를 제공한다", () => {
  const data = loadDialogueData();

  assert.equal(data.common.big.length, 45);
  assert.equal(data.common.jackpot.length, 25);
  assert.equal(data.common.danger.length, 45);
  assert.equal(data.common.gameover.length, 45);

  const specialTotal = Object.values(data.special)
    .flatMap((byType) => Object.values(byType))
    .reduce((sum, lines) => sum + lines.length, 0);

  assert.equal(specialTotal, 100);
});

test("특정 이름 전용 대사는 모든 지정 가족 이름을 포함한다", () => {
  const data = loadDialogueData();
  const expectedNames = ["김경순", "김정현", "김선일", "황규철", "황이라"];

  assert.deepEqual(Object.keys(data.special), expectedNames);
  for (const name of expectedNames) {
    assert.ok(data.special[name].big.length > 0);
    assert.ok(data.special[name].danger.length > 0);
    assert.ok(data.special[name].gameover.length > 0);
  }
});

test("대사 데이터 파일은 게임 로직보다 먼저 로드된다", () => {
  const html = readFileSync("index.html", "utf8");
  const dataScriptIndex = html.indexOf('src="scripts/dialogues.js"');
  const gameScriptIndex = html.indexOf('src="scripts/game.js"');

  assert.ok(dataScriptIndex >= 0);
  assert.ok(gameScriptIndex >= 0);
  assert.ok(dataScriptIndex < gameScriptIndex);
});

test("게임 로직은 분리된 대사 데이터를 참조한다", () => {
  const gameSource = readFileSync("scripts/game.js", "utf8");

  assert.match(gameSource, /window\.OHJAESOOK_DIALOGUES/);
  assert.doesNotMatch(gameSource, /const dialogues = \{/);
  assert.doesNotMatch(gameSource, /const specialDialogues = \{/);
});
