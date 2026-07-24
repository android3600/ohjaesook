import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";

const spriteFiles = [
  "assets/characters/ohjaesook-default.png",
  "assets/characters/ohjaesook-jackpot.png",
  "assets/characters/ohjaesook-nag.png",
  "assets/characters/ohjaesook-danger.png",
  "assets/characters/ohjaesook-gameover.png",
];

test("표정별 캐릭터 스프라이트 PNG가 준비되어 있다", () => {
  for (const file of spriteFiles) {
    assert.equal(existsSync(file), true, `${file} 파일이 필요합니다.`);
    assert.ok(statSync(file).size > 20_000, `${file} 파일 크기가 너무 작습니다.`);
  }
});

test("CSS는 표정 시트 위치값 대신 개별 스프라이트를 사용한다", () => {
  const css = readFileSync("styles/main.css", "utf8");

  assert.match(css, /--host-default: url\("\.\.\/assets\/characters\/ohjaesook-default\.png"\)/);
  assert.match(css, /--host-jackpot: url\("\.\.\/assets\/characters\/ohjaesook-jackpot\.png"\)/);
  assert.match(css, /--host-danger: url\("\.\.\/assets\/characters\/ohjaesook-danger\.png"\)/);
  assert.doesNotMatch(css, /background-size:\s*500%\s+100%/);
  assert.doesNotMatch(css, /background-position:\s*25%\s+50%/);
});

test("게임 화면 캐릭터는 좌우 여백이 있는 넓은 표시 박스를 사용한다", () => {
  const css = readFileSync("styles/main.css", "utf8");

  assert.match(css, /\.host-layer\s*\{[\s\S]*?overflow:\s*visible;/);
  assert.match(css, /\.host\s*\{[\s\S]*?width:\s*188px;[\s\S]*?height:\s*218px;/);
});
