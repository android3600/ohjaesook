import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";

const cardFiles = Array.from({ length: 12 }, (_, monthIndex) =>
  Array.from(
    { length: 4 },
    (_, variantIndex) =>
      `assets/cards/generated/month-${String(monthIndex + 1).padStart(2, "0")}-${String(variantIndex + 1).padStart(2, "0")}.png`,
  ),
).flat();

test("화투패 48장이 서로 다른 PNG 파일로 준비되어 있다", () => {
  assert.equal(cardFiles.length, 48);
  assert.equal(new Set(cardFiles).size, 48);

  for (const file of cardFiles) {
    assert.equal(existsSync(file), true, `${file} 파일이 필요합니다.`);
    assert.ok(statSync(file).size > 2_000, `${file} 파일 내용이 너무 작습니다.`);
    assert.deepEqual([...readFileSync(file).subarray(1, 4)], [80, 78, 71], `${file}은 PNG여야 합니다.`);
  }
});

test("각 화투패는 투명 배경을 표현할 수 있는 RGBA PNG다", () => {
  for (const file of cardFiles) {
    const png = readFileSync(file);
    assert.equal(png[25], 6, `${file}의 PNG 색상 형식은 RGBA여야 합니다.`);
  }
});

test("세로형 화투판 배경 이미지가 준비되어 있다", () => {
  const file = "assets/backgrounds/hwatu-board.png";
  assert.equal(existsSync(file), true, `${file} 파일이 필요합니다.`);
  assert.ok(statSync(file).size > 10_000, `${file} 파일 내용이 너무 작습니다.`);
});

test("게임은 카드별 PNG 주소 계산 함수를 사용한다", () => {
  const gameSource = readFileSync("scripts/game.js", "utf8");
  assert.match(gameSource, /getCardAsset\(card\)/);
  assert.match(gameSource, /card-asset/);
});
