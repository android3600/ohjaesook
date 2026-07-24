import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizePlayerName,
  validatePlayerName,
} from "../scripts/game-logic.mjs";

test("정상 가족 이름 5개는 그대로 유지한다", () => {
  for (const name of ["김경순", "김정현", "김선일", "황규철", "황이라"]) {
    assert.equal(normalizePlayerName(name), name);
    assert.equal(validatePlayerName(name), "");
  }
});

test("이름 앞뒤 공백을 제거한다", () => {
  assert.equal(normalizePlayerName("  김경순  "), "김경순");
  assert.equal(validatePlayerName("  김경순  "), "");
});

test("정규화는 영문·숫자·혼합 문자를 제거하고 4자를 3자로 자른다", () => {
  assert.equal(normalizePlayerName("abc김경순123"), "김경순");
  assert.equal(normalizePlayerName("김a경2순"), "김경순");
  assert.equal(normalizePlayerName("황규철이"), "황규철");
});

test("영문, 숫자, 4자, 혼합 문자를 거부한다", () => {
  for (const name of ["abc", "123", "김민수네", "김a수"]) {
    assert.equal(validatePlayerName(name), "완성된 한글 3자까지만 입력할 수 있어요.");
  }
});

test("빈 값에는 입력 안내를 반환한다", () => {
  assert.equal(validatePlayerName(normalizePlayerName("   ")), "이름을 입력해주세요.");
});
