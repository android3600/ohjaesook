import assert from "node:assert/strict";
import { test } from "node:test";

import { findBestSeamMatch, getCardAsset, takeNextCard } from "../scripts/game-logic.mjs";

test("다음 패는 덱의 첫 카드를 꺼내고 덱을 한 장 줄인다", () => {
  const first = { id: "first", value: 1, variant: 0 };
  const second = { id: "second", value: 2, variant: 1 };
  const deck = [first, second];

  assert.equal(takeNextCard(deck), first);
  assert.deepEqual(deck, [second]);
});

test("빈 덱에서는 다음 패 대신 null을 반환한다", () => {
  assert.equal(takeNextCard([]), null);
});

test("월과 카드 변형에 따라 48장 PNG 주소가 각각 달라진다", () => {
  const assets = new Set();

  for (let value = 1; value <= 12; value += 1) {
    for (let variant = 0; variant < 4; variant += 1) {
      assets.add(getCardAsset({ value, variant }));
    }
  }

  assert.equal(assets.size, 48);
  assert.equal(getCardAsset({ value: 1, variant: 0 }), "assets/cards/generated/month-01-01.png");
  assert.equal(getCardAsset({ value: 12, variant: 3 }), "assets/cards/generated/month-12-04.png");
});

test("줄 안에서 서로 붙어 있는 두 패의 합이 19면 제거 대상으로 잡는다", () => {
  const line = [
    { id: "month-1", value: 1 },
    { id: "month-8", value: 8 },
    { id: "month-11", value: 11 },
  ];

  assert.deepEqual(findBestSeamMatch(line), { indices: [1, 2], length: 2 });
});
