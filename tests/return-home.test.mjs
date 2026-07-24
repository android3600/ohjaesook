import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const source = readFileSync("scripts/game.js", "utf8");
const css = readFileSync("styles/main.css", "utf8");

test("게임의 톱니바퀴 버튼은 처음 화면 이동 확인창을 연다", () => {
  assert.match(html, /id="settings-button"[\s\S]*?aria-label="처음 화면으로 돌아가기"/);
  assert.match(html, /id="return-confirm-dialog"[\s\S]*?초기화면으로 돌아가시겠습니까\?/);
  assert.match(html, /id="return-cancel-button"[\s\S]*?계속하기/);
  assert.match(html, /id="return-confirm-button"[\s\S]*?처음으로/);
  assert.match(source, /settingsButton\.addEventListener\("click", openReturnConfirm\)/);
});

test("확인 시 게임 진행을 초기화하고 이름 입력 화면으로 돌아간다", () => {
  assert.match(source, /function returnToNameScreen\(\)/);
  assert.match(source, /state\.deck = \[\]/);
  assert.match(source, /state\.lines = \[\]/);
  assert.match(source, /state\.currentCard = null/);
  assert.match(source, /state\.score = 0/);
  assert.match(source, /showScreen\("name"\)/);
  assert.match(source, /playerName\.select\(\)/);
});

test("처음 화면 확인창은 게임 화면 위에 표시되는 전용 디자인을 사용한다", () => {
  assert.match(css, /\.return-confirm-dialog\s*\{/);
  assert.match(css, /\.return-confirm-dialog::backdrop/);
  assert.match(css, /\.return-confirm-actions/);
});
