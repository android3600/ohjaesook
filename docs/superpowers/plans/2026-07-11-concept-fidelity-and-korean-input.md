# 오재숙게임 초안 충실도 개선 구현 계획

> **작업자 필수 지침:** 이 계획은 `superpowers:executing-plans` 또는 `superpowers:subagent-driven-development`를 사용해 작업별로 실행한다. 각 단계는 확인란으로 추적한다.

**목표:** 한글 이름 입력 오류를 수정하고, 초안 2종의 이름 입력·게임·게임오버 화면과 하단 네 기능을 실제 동작하는 웹 프로토타입으로 구현한다.

**구조:** 입력 검증과 보조 기능 계산은 `scripts/game-logic.mjs`의 순수 함수로 분리하고, `scripts/game.js`는 DOM 이벤트와 상태 전이를 담당한다. `index.html`은 초안의 구조를 반영하고 `styles/main.css`는 390 x 693 기준 9:16 레이아웃과 반응형 축소 규칙을 담당한다.

**기술:** HTML, CSS, 브라우저 자바스크립트 모듈, Node.js 내장 테스트 실행기, 로컬 정적 서버, 인앱 브라우저

## 전체 제약

- 완성형 한글 1~3자만 이름으로 허용한다.
- 한글 조합 중간값은 변경하지 않는다.
- 기존 합 19 규칙, 대사 260개, 카드·캐릭터 자산을 유지한다.
- 390 x 693에서 초안 주요 기준점 오차를 4px 이내로 맞춘다.
- 360 x 640부터 430 x 932까지 핵심 조작이 겹치거나 잘리지 않아야 한다.
- 현재 폴더는 Git 저장소로 인식되지 않으므로 커밋 단계는 실행하지 않는다.

---

### 작업 1: 한글 조합 안전 입력

**파일**
- 생성: `scripts/game-logic.mjs`
- 생성: `tests/name-input.test.mjs`
- 수정: `index.html`
- 수정: `scripts/game.js`

**인터페이스**
- `normalizePlayerName(value: string): string`
- `validatePlayerName(value: string): string`
- `isComposingName: boolean`은 DOM 계층에서만 관리한다.

- [ ] 실패 테스트 작성: 완성형 한글 정규화, 빈 값·영문·숫자·4자 검증, 조합 이벤트 연결을 검사한다.
- [ ] `node --test tests/name-input.test.mjs`를 실행해 새 모듈 부재로 실패하는지 확인한다.
- [ ] 다음 순수 함수를 구현한다.

```js
export function normalizePlayerName(value) {
  return Array.from(String(value).trim())
    .filter((letter) => /^[가-힣]$/.test(letter))
    .slice(0, 3)
    .join("");
}

export function validatePlayerName(value) {
  const name = String(value).trim();
  if (!name) return "이름을 입력해주세요.";
  if (!/^[가-힣]{1,3}$/.test(name)) return "완성된 한글 3자까지만 입력할 수 있어요.";
  return "";
}
```

- [ ] `compositionstart`에서는 입력값을 건드리지 않고, `compositionend`와 조합 중이 아닐 때만 정규화한다.
- [ ] 입력칸에서 `maxlength`를 제거해 브라우저가 조합 중간값을 자르지 않게 하고 `aria-describedby`를 연결한다.
- [ ] 이름 입력 테스트와 기존 테스트 전체를 실행해 통과시킨다.

### 작업 2: 힌트·되돌리기·보기·일시정지

**파일**
- 수정: `scripts/game-logic.mjs`
- 생성: `tests/game-tools.test.mjs`
- 수정: `scripts/game.js`
- 수정: `index.html`

**인터페이스**
- `findBestSeamMatch(line): {indices: number[], length: number} | null`
- `findHintLine(lines, currentCard): number`
- `getLinePreview(line, currentCard): {label: string, isMatch: boolean, isDanger: boolean}`
- 상태: `tools: {hint: 3, undo: 3, preview: 3}`, `undoSnapshot`, `isPaused`, `isPreviewing`

- [ ] 실패 테스트 작성: 합 19 우선 힌트, 여유 줄 대안, 줄 미리보기, 조작부 DOM을 검사한다.
- [ ] 새 테스트가 함수·DOM 부재로 실패하는지 확인한다.
- [ ] `findBestSeamMatch`를 순수 모듈로 옮기고 `findHintLine`, `getLinePreview`를 구현한다.
- [ ] 일반 배치 직후 한 번만 가능한 되돌리기 스냅숏을 저장하고, 다음 카드 뽑기 또는 매치 해결 시 폐기한다.
- [ ] 힌트는 추천 줄을 1.8초 강조하고, 보기는 모든 줄의 결과 배지를 2.5초 표시한다.
- [ ] 일시정지 오버레이에서 계속하기 전까지 카드·덱·보조 기능 입력을 차단한다.
- [ ] 보조 기능 테스트와 전체 테스트를 실행한다.

### 작업 3: 초안 기준 화면 구조와 스타일

**파일**
- 생성: `tests/concept-layout.test.mjs`
- 수정: `index.html`
- 수정: `styles/main.css`
- 수정: `scripts/game.js`

**인터페이스**
- 상단: `.score-cabinet`, `.settings-button`
- 제목: `.brand-lockup`, `.brand-plaque`
- 보드: `.board-frame`, `.line`, `.line-button`
- 하단: `.tool-dock`, `.tool-button`, `.tool-count`
- 오버레이: `.pause-overlay`

- [ ] 실패 테스트 작성: 상단 설정 버튼, 보드 프레임, 하단 네 버튼, 일시정지 오버레이와 초안 기준 CSS 변수를 검사한다.
- [ ] 새 테스트가 구조 부재로 실패하는지 확인한다.
- [ ] 이름 화면을 상단 점수판, 중앙 제목, 이름 패널, 시작 버튼, 우측 하단 캐릭터 순서로 재구성한다.
- [ ] 게임 화면을 상단 점수판, 목재 제목 턱, 보드, 현재 패·덱·캐릭터, 하단 도구 모음 구조로 재구성한다.
- [ ] 게임오버를 어두운 보드 위 중앙 목재 패널과 캐릭터·말풍선 구조로 재구성한다.
- [ ] 색상과 크기를 다음 핵심 토큰에서만 파생한다.

```css
:root {
  --paper: #fff7e7;
  --gold-light: #f2c878;
  --gold-frame: #d9953f;
  --wood: #552706;
  --score-orange: #d45108;
  --action-green: #82a80c;
  --hwatu-red: #d51010;
  --design-width: 390px;
}
```

- [ ] 390 x 693에서 스크롤 없이 핵심 화면이 보이고, 360 x 640에서는 높이 축소 규칙을 적용한다.
- [ ] 키보드 초점과 `prefers-reduced-motion` 규칙을 추가한다.
- [ ] 레이아웃 테스트와 전체 테스트를 실행한다.

### 작업 4: 브라우저 검증과 픽셀 보정

**파일**
- 생성: `tests/visual-baseline.test.mjs`
- 수정: `README.md`
- 필요 시 수정: `styles/main.css`

**인터페이스**
- 기준 초안: `assets/concepts/main-screen-concept.png`, `assets/concepts/flow-screens-concept.png`
- 검증 화면: 390 x 693, 360 x 640, 390 x 844, 430 x 932

- [ ] 전체 자동 테스트를 실행한다.
- [ ] 사이드 패널에서 이름 입력 화면을 열고 실제 한글 입력과 시작하기를 검증한다.
- [ ] 게임 화면에서 카드 뽑기·드래그·힌트·되돌리기·보기·일시정지를 검증한다.
- [ ] 390 x 693 캡처를 초안과 같은 폭으로 맞춰 반투명 오버레이 비교 이미지를 만든다.
- [ ] 상단 점수판, 제목, 보드 외곽, 첫·마지막 줄, 현재 패, 캐릭터, 하단 도구 모음의 기준점 오차를 각각 4px 이내로 보정한다.
- [ ] 나머지 세 화면 크기에서 가로 스크롤, 텍스트 잘림, 캐릭터·말풍선 겹침을 검사한다.
- [ ] 게임 화면과 초안 이미지 2종을 사이드 패널의 전달용 탭으로 유지한다.
- [ ] `README.md`에 이름 조합 처리와 하단 네 기능을 반영한다.
