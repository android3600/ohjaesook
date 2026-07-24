# 오재숙게임 카드판 및 화투패 재설계 구현 계획

> **작업자 필수 지침:** 이 계획은 `superpowers:subagent-driven-development` 또는 `superpowers:executing-plans`를 사용해 작업별로 실행한다. 각 단계는 확인란으로 추적한다.

**목표:** 하단 도구 바를 제거하고 카드판을 확대하며, 48장 화투패와 전용 배경을 적용한 자동 진행형 게임 화면을 완성한다.

**구조:** `scripts/game-logic.mjs`에 다음 카드 공급과 카드 자산 경로 계산을 순수 함수로 둔다. `scripts/game.js`는 줄 배치와 제거 애니메이션 뒤 해당 함수를 호출하고, `index.html`과 `styles/main.css`는 표시 전용 카드 더미와 확대된 9:16 레이아웃을 담당한다.

**기술:** HTML, CSS, 브라우저 자바스크립트 모듈, Node.js 내장 테스트 실행기, GPT 이미지 2, PNG 투명 자산, 인앱 브라우저

## 전체 제약

- 서체는 `Nanum Gothic`을 첫 번째 서체로 사용한다.
- 글자 간격은 `0`으로 유지한다.
- 월별 4장씩 총 48개의 서로 다른 PNG 자산을 사용한다.
- 카드 더미는 표시 전용이며 `덱` 문자를 포함하지 않는다.
- 다음 패는 게임 시작과 배치 완료 뒤 자동으로 공급한다.
- 컨셉 기준 캐릭터 방향을 유지하고 자산을 좌우 반전하지 않는다.
- 현재 폴더는 Git 저장소로 인식되지 않으므로 커밋 단계는 실행하지 않는다.

---

### 작업 1: 제거된 도구 바와 자동 카드 진행 계약

**파일**
- 수정: `tests/concept-layout.test.mjs`
- 대체: `tests/game-tools-wiring.test.mjs`
- 수정: `tests/cards.test.mjs`
- 수정: `scripts/game-logic.mjs`

**인터페이스**
- `takeNextCard(deck: Card[]): Card | null`
- `getCardAsset(card: {value: number, variant: number}): string`

- [ ] HTML에 도구 바가 없고 카드 더미가 비버튼 요소인지 검사하는 실패 테스트를 작성한다.
- [ ] `createDeck()`이 `variant`를 포함하고 48개 PNG 경로를 생성하는 실패 테스트를 작성한다.
- [ ] 다음 명령으로 기대한 실패를 확인한다.

```powershell
node --test tests\concept-layout.test.mjs tests\game-tools-wiring.test.mjs tests\cards.test.mjs
```

- [ ] 다음 순수 함수를 구현한다.

```js
export function takeNextCard(deck) {
  return deck.shift() || null;
}

export function getCardAsset({ value, variant }) {
  const month = String(value).padStart(2, "0");
  const copy = String(variant + 1).padStart(2, "0");
  return `assets/cards/generated/month-${month}-${copy}.png`;
}
```

- [ ] 대상 테스트를 다시 실행해 통과시킨다.

### 작업 2: 48장 카드와 화투판 배경 제작

**파일**
- 생성: `assets/cards/generated/month-01-01.png`부터 `month-12-04.png`
- 생성: `assets/backgrounds/hwatu-board.png`
- 생성: `assets/cards/generated/manifest.json`

**인터페이스**
- 매니페스트 항목: `{ "month": 1, "variant": 0, "asset": "assets/cards/generated/month-01-01.png" }`

- [ ] GPT 이미지 2로 월별 4장 화투패 세트를 단색 크로마키 배경 위에 생성한다.
- [ ] 각 세트의 배경을 제거하고 카드별 투명 PNG 48장으로 저장한다.
- [ ] 카드 외곽 비율, 빨간 테두리, 투명 모서리, 숫자·문자 부재를 시각 검사한다.
- [ ] 밝은 한지, 황금 목재 헤더, 카드판 여백으로 구성된 9:16 배경을 생성한다.
- [ ] 매니페스트와 파일 존재 검사를 실행한다.

```powershell
node --test tests\cards.test.mjs
```

### 작업 3: 화면 구조와 자동 진행 구현

**파일**
- 수정: `index.html`
- 수정: `scripts/game.js`
- 수정: `styles/main.css`

**인터페이스**
- `dealNextCard(): void`
- `renderBoard({ placedId, placedLine, matchedLine, removingIds }): void`

- [ ] `tool-dock`과 일시정지 HTML을 삭제하고 카드 더미를 `<div class="deck-display">`로 교체한다.
- [ ] `startGame()`의 초기 다섯 장 배치 다음에 `dealNextCard()`를 호출한다.
- [ ] 일반 배치와 매치 해결 완료 뒤 게임오버가 아니면 `dealNextCard()`를 호출한다.
- [ ] `placedLine`을 렌더 옵션으로 전달해 해당 줄에만 `placed-line` 클래스를 붙인다.
- [ ] 사용되지 않는 힌트, 되돌리기, 보기, 일시정지 상태와 이벤트를 삭제한다.
- [ ] 대상 테스트와 전체 테스트를 실행한다.

```powershell
node --test tests\*.test.mjs
```

### 작업 4: 컨셉 비율의 시각 스타일 적용

**파일**
- 수정: `styles/main.css`
- 수정: `README.md`

**인터페이스**
- `.game-screen`: 화투판 배경
- `.board-frame`: 확대된 카드판
- `.line-button.placed-line::after`: 노란 곡선
- `.deck-display`: 비대화형 카드 더미

- [ ] 전역 서체를 `"Nanum Gothic", "나눔고딕", sans-serif`로 통일한다.
- [ ] 점수판 배후에 황금 목재 헤더 밴드를 두고 흰 여백을 제거한다.
- [ ] 카드판을 화면 높이 60% 이상으로 확대하고 카드 최대폭을 54px 이상으로 늘린다.
- [ ] 캐릭터의 오른쪽 음수 위치값을 제거하고 전체가 화면 안에 들어오게 조정한다.
- [ ] 이름 입력의 장식 커서가 생기지 않도록 배경 이미지와 의사 요소를 비운다.
- [ ] `README.md`에서 하단 도구 설명을 삭제하고 자동 카드 진행을 설명한다.
- [ ] CSS 계약 테스트와 전체 테스트를 실행한다.

### 작업 5: 모바일 브라우저 검증

**파일**
- 필요 시 수정: `styles/main.css`
- 갱신: `ohjaesook-prototype-main-final.png`

**인터페이스**
- 검증 크기: 360 x 640, 390 x 693, 390 x 844, 430 x 932

- [ ] 로컬 서버에서 이름 입력 후 첫 카드가 자동 표시되는지 확인한다.
- [ ] 카드 클릭과 드래그 뒤 다음 패가 자동 표시되는지 확인한다.
- [ ] 카드가 놓인 줄에만 노란 곡선이 나타나는지 확인한다.
- [ ] 캐릭터 모자와 몸통, 말풍선, 카드판, 점수판이 잘리지 않는지 확인한다.
- [ ] 컨셉 이미지와 390 x 693 구현 캡처를 비교해 주요 기준점을 보정한다.
- [ ] 콘솔 오류와 전체 자동 테스트 결과를 최종 확인한다.

