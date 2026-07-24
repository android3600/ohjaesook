# 오재숙게임 프로토타입

화투 합-19 라인 퍼즐의 첫 정적 웹 프로토타입입니다.

## 실행

```powershell
node dev-server.mjs
```

브라우저에서 다음 주소를 엽니다.

```text
http://127.0.0.1:8787/
```

초안과 실제 게임을 겹쳐 비교하려면 다음 주소를 엽니다.

```text
http://127.0.0.1:8787/comparison.html
```

## 포함된 기능

- 한글 조합 중간값을 보존하는 3자 이름 입력
- 5개 라인, 각 4칸 보드
- 게임 시작과 배치 완료 뒤 다음 패 자동 지급
- 라인 선택으로 패 배치
- 현재 패 드래그/터치 배치
- 이음새 합 19 제거 판정
- 제거 패 덱 하단 재투입
- 큰 득점, 위기 탈출, 게임오버 말풍선
- 공통/특정 이름 전용 대사 260개 데이터
- 오재숙 캐릭터 고정 표시
- 상황별 오재숙 표정 투명 스프라이트
- GPT 이미지 2로 제작한 월별 화투패 PNG 48장
- 한지와 황금 목재 프레임의 화투판 배경
- 카드 배치/합 19 제거 애니메이션
- 점수 상승 배지와 점수판 반응 연출
- 큰 득점/대박 득점 화면 반응 연출
- 초안과 실제 화면 투명도 비교 도구
- 게임오버와 다시하기

## 카드 자산

카드 얼굴은 `assets/cards/generated` 아래에 월별 4장씩 총 48개의 투명 PNG로 분리되어 있습니다. 게임 로직은 카드의 월과 변형 번호에 따라 `month-01-01.png`부터 `month-12-04.png`까지 서로 다른 이미지를 불러옵니다.

월별 그림 기준은 `docs/hwatu-card-reference.md`와 `scripts/card-reference.mjs`에 고정되어 있습니다. 4월은 등나무/두견새 기준이며 1월 송학 이미지가 섞이면 안 됩니다.

원본 월별 생성 시트는 `assets/cards/source`에 보관하며, `scripts/process-card-sheets.cjs`가 카드 경계 탐지, 크기 정규화, 크로마키 제거를 수행합니다. 화투판 배경은 `assets/backgrounds/hwatu-board.png`입니다.

## 캐릭터 자산

표정별 캐릭터는 `assets/characters` 아래 개별 PNG로 분리되어 있습니다.

- `ohjaesook-default.png`: 기본/칭찬
- `ohjaesook-jackpot.png`: 대박 득점
- `ohjaesook-nag.png`: 잔소리
- `ohjaesook-danger.png`: 위기 탈출
- `ohjaesook-gameover.png`: 게임오버

## 대사 데이터

대사는 `scripts/dialogues.js`에 분리되어 있습니다.

- 공통 큰 득점 45개
- 공통 대박 득점 25개
- 공통 위기 탈출 45개
- 공통 게임오버 45개
- 특정 이름 전용 대사 100개

게임 로직은 `scripts/game.js`에서 `window.OHJAESOOK_DIALOGUES`를 읽어 사용합니다.

## 시각 기준

- 이름 입력과 게임오버: `assets/concepts/flow-screens-concept.png`
- 게임 화면: `assets/concepts/main-screen-concept.png`
- 기본 화면 비율: 9:16
