import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { HWATU_MONTHS } from "../scripts/card-reference.mjs";

test("화투패 월별 기준표는 한국 화투 12개월과 48장 역할을 고정한다", () => {
  assert.equal(HWATU_MONTHS.length, 12);

  for (const [index, month] of HWATU_MONTHS.entries()) {
    assert.equal(month.month, index + 1);
    assert.equal(month.variants.length, 4, `${month.month}월은 4장 역할이 필요합니다.`);
    assert.ok(month.koreanName);
    assert.ok(month.plant);
    assert.ok(month.requiredMotifs.length >= 2);
  }
});

test("혼동됐던 4월은 1월 송학이 아니라 등나무와 두견새 기준을 사용한다", () => {
  const april = HWATU_MONTHS[3];

  assert.equal(april.month, 4);
  assert.equal(april.koreanName, "흑싸리");
  assert.equal(april.plant, "등나무");
  assert.deepEqual(april.variants, ["열끗: 두견새", "초단", "피: 등나무", "피: 등나무"]);
  assert.doesNotMatch(april.requiredMotifs.join(","), /학|소나무|해/);
});

test("생성 매니페스트는 월별 기준 이름과 역할을 함께 기록한다", () => {
  const manifest = JSON.parse(readFileSync("assets/cards/generated/manifest.json", "utf8"));

  assert.equal(manifest.length, 48);
  for (const entry of manifest) {
    const reference = HWATU_MONTHS[entry.month - 1];
    assert.equal(entry.koreanName, reference.koreanName);
    assert.equal(entry.plant, reference.plant);
    assert.equal(entry.role, reference.variants[entry.variant]);
  }
});
