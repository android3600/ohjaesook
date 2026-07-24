import {
  findBestSeamMatch,
  getCardAsset,
  takeNextCard,
  validatePlayerName,
} from "./game-logic.mjs";

const CAPACITY = 4;
const LINE_COUNT = 5;
const RESOLVE_ANIMATION_MS = 520;
const PLACE_ANIMATION_MS = 260;

const state = {
  playerName: "",
  lines: [],
  deck: [],
  currentCard: null,
  score: 0,
  bestScore: Number(localStorage.getItem("ohjaesook-best-score") || "0"),
  lastDialogues: [],
  isGameOver: false,
  isResolving: false,
  isAnimatingPlacement: false,
};

const dialogueData = window.OHJAESOOK_DIALOGUES;
if (!dialogueData) {
  throw new Error("scripts/dialogues.js를 scripts/game.js보다 먼저 불러와야 합니다.");
}

const dialogues = dialogueData.common;
const specialDialogues = dialogueData.special;

const els = {
  nameScreen: document.getElementById("name-screen"),
  gameScreen: document.getElementById("game-screen"),
  gameOverScreen: document.getElementById("game-over-screen"),
  gameOverBoard: document.getElementById("game-over-board"),
  nameForm: document.getElementById("name-form"),
  playerName: document.getElementById("player-name"),
  nameError: document.getElementById("name-error"),
  nameSettingsButton: document.getElementById("name-settings-button"),
  previewBest: document.getElementById("preview-best"),
  scoreCell: document.getElementById("score-cell"),
  score: document.getElementById("score"),
  scoreDelta: document.getElementById("score-delta"),
  comboBanner: document.getElementById("combo-banner"),
  bestScore: document.getElementById("best-score"),
  board: document.getElementById("board"),
  currentCard: document.getElementById("current-card"),
  host: document.getElementById("host"),
  speech: document.getElementById("speech-bubble"),
  finalScore: document.getElementById("final-score"),
  recordMessage: document.getElementById("record-message"),
  gameOverSpeech: document.getElementById("game-over-speech"),
  retryButton: document.getElementById("retry-button"),
  renameButton: document.getElementById("rename-button"),
  settingsButton: document.getElementById("settings-button"),
  returnConfirmDialog: document.getElementById("return-confirm-dialog"),
  returnCancelButton: document.getElementById("return-cancel-button"),
  returnConfirmButton: document.getElementById("return-confirm-button"),
};

let speechTimer = null;
let scoreEffectTimer = null;
let impactEffectTimer = null;
let dragState = null;
let isComposingName = false;

function padScore(value) {
  return String(value).padStart(4, "0");
}

function createDeck() {
  const deck = [];
  for (let month = 1; month <= 12; month += 1) {
    for (let copy = 0; copy < 4; copy += 1) {
      deck.push({
        id: `${month}-${copy}-${Math.random().toString(16).slice(2)}`,
        value: month,
        variant: copy,
      });
    }
  }
  return shuffle(deck);
}

function shuffle(cards) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function startGame(playerName = state.playerName) {
  state.playerName = playerName;
  state.deck = createDeck();
  state.lines = Array.from({ length: LINE_COUNT }, () => []);
  state.currentCard = null;
  state.score = 0;
  state.isGameOver = false;
  state.isResolving = false;
  state.isAnimatingPlacement = false;
  state.lastDialogues = [];

  for (let index = 0; index < LINE_COUNT; index += 1) {
    state.lines[index].push(state.deck.shift());
  }

  dealNextCard();
  showScreen("game");
  setHostMood("default");
  hideSpeech();
  resetScoreEffects();
  resetScoreImpact();
  resetDragState();
  render();
}

function showScreen(name) {
  els.nameScreen.classList.toggle("hidden", name !== "name");
  els.gameScreen.classList.toggle("hidden", name !== "game");
  els.gameOverScreen.classList.toggle("hidden", name !== "gameover");
  window.scrollTo(0, 0);
  els.nameScreen.scrollTop = 0;
  els.gameScreen.scrollTop = 0;
  els.gameOverScreen.scrollTop = 0;
}

function openReturnConfirm() {
  if (state.isResolving || state.isAnimatingPlacement || state.isGameOver || els.returnConfirmDialog.open) return;
  resetDragState();
  els.returnConfirmDialog.showModal();
  els.returnCancelButton.focus();
}

function closeReturnConfirm() {
  if (els.returnConfirmDialog.open) els.returnConfirmDialog.close();
  els.settingsButton.focus();
}

function returnToNameScreen() {
  if (els.returnConfirmDialog.open) els.returnConfirmDialog.close();
  window.clearTimeout(speechTimer);
  resetDragState();
  resetScoreEffects();
  resetScoreImpact();
  hideSpeech();
  setHostMood("default");

  state.deck = [];
  state.lines = [];
  state.currentCard = null;
  state.score = 0;
  state.isGameOver = false;
  state.isResolving = false;
  state.isAnimatingPlacement = false;
  state.lastDialogues = [];

  showScreen("name");
  render();
  window.requestAnimationFrame(() => {
    els.playerName.focus();
    els.playerName.select();
  });
}

function dealNextCard() {
  if (state.currentCard || state.isResolving || state.isAnimatingPlacement || state.isGameOver) return;
  state.currentCard = takeNextCard(state.deck);
}

function placeCard(lineIndex) {
  if (!state.currentCard || state.isResolving || state.isAnimatingPlacement || state.isGameOver) return;

  const line = state.lines[lineIndex];
  const wasDanger = line.length === CAPACITY - 1;
  const placedCard = state.currentCard;
  const placedId = placedCard.id;

  line.push(placedCard);
  state.currentCard = null;

  const match = findBestSeamMatch(line);
  if (match) {
    resolveMatch({ line, lineIndex, match, placedId, wasDanger });
    return;
  }

  if (state.lines.some((candidate) => candidate.length >= CAPACITY)) {
    endGame();
    return;
  }

  dealNextCard();
  render({ placedId, placedLine: lineIndex });
}

function resolveMatch({ line, lineIndex, match, placedId, wasDanger }) {
  const removedCount = match.indices.length;
  const removingIds = new Set(match.indices.map((index) => line[index].id));
  state.isResolving = true;
  render({ placedId, placedLine: lineIndex, matchedLine: lineIndex, removingIds });

  window.setTimeout(() => {
    const removedCards = removeIndices(line, match.indices);
    state.score += removedCount;
    state.deck.push(...removedCards);
    state.isResolving = false;

    if (wasDanger) {
      say("danger");
    } else if (removedCount >= 4) {
      say("jackpot");
    } else if (removedCount >= 3) {
      say("big");
    } else {
      clearHostSoon();
    }

    if (state.lines.some((candidate) => candidate.length >= CAPACITY)) {
      endGame();
      return;
    }

    dealNextCard();
    render({
      matchedLine: lineIndex,
      scoreDelta: removedCount,
      impactType: getScoreImpactType(removedCount),
    });
  }, RESOLVE_ANIMATION_MS);
}

function getScoreImpactType(removedCount) {
  if (removedCount >= 4) return "jackpot";
  if (removedCount >= 3) return "big";
  return "";
}

function removeIndices(line, indices) {
  const removeSet = new Set(indices);
  const removed = [];
  const kept = [];

  line.forEach((card, index) => {
    if (removeSet.has(index)) {
      removed.push(card);
    } else {
      kept.push(card);
    }
  });

  line.splice(0, line.length, ...kept);
  return removed;
}

function endGame() {
  state.isGameOver = true;
  const isRecord = state.score > state.bestScore;
  if (isRecord) {
    state.bestScore = state.score;
    localStorage.setItem("ohjaesook-best-score", String(state.bestScore));
  }

  const line = chooseDialogue("gameover");
  els.finalScore.textContent = padScore(state.score);
  els.recordMessage.textContent = isRecord ? "최고점 갱신!" : "다시 도전!";
  els.gameOverSpeech.textContent = line;
  render();
  renderGameOverBoard();
  showScreen("gameover");
}

function chooseDialogue(type) {
  const base = dialogues[type] || dialogues.big;
  const special = specialDialogues[state.playerName]?.[type] || [];
  const pool = special.length && Math.random() < 0.35 ? special : base;
  const candidates = pool.filter((text) => !state.lastDialogues.includes(text));
  const source = candidates.length ? candidates : pool;
  const line = source[Math.floor(Math.random() * source.length)];
  state.lastDialogues.push(line);
  state.lastDialogues = state.lastDialogues.slice(-8);
  return line;
}

function say(type) {
  const mood = type === "jackpot" ? "jackpot" : type === "danger" ? "danger" : "praise";
  setHostMood(mood);
  els.speech.textContent = chooseDialogue(type);
  els.speech.classList.remove("hidden");
  window.clearTimeout(speechTimer);
  speechTimer = window.setTimeout(() => {
    hideSpeech();
    setHostMood("default");
  }, 2500);
}

function hideSpeech() {
  els.speech.classList.add("hidden");
  els.speech.textContent = "";
}

function clearHostSoon() {
  window.clearTimeout(speechTimer);
  speechTimer = window.setTimeout(() => {
    hideSpeech();
    setHostMood("default");
  }, 800);
}

function setHostMood(mood) {
  els.host.className = `host mood-${mood}`;
}

function render(options = {}) {
  els.score.textContent = padScore(state.score);
  els.bestScore.textContent = padScore(state.bestScore);
  els.previewBest.textContent = padScore(state.bestScore);
  if (options.scoreDelta) showScoreDelta(options.scoreDelta);
  if (options.impactType) showScoreImpact(options.impactType, options.scoreDelta);
  els.settingsButton.disabled = state.isResolving || state.isAnimatingPlacement || state.isGameOver;

  els.currentCard.innerHTML = "";
  if (state.currentCard) {
    els.currentCard.replaceWith(createCardElement(state.currentCard, "current-card"));
    els.currentCard = document.getElementById("current-card");
  } else {
    const placeholder = document.createElement("div");
    placeholder.id = "current-card";
    placeholder.className = "card placeholder-card";
    placeholder.textContent = "?";
    els.currentCard.replaceWith(placeholder);
    els.currentCard = placeholder;
  }
  bindCurrentCardDrag();

  renderBoard(options);
}

function renderBoard({ placedId = null, placedLine = null, matchedLine = null, removingIds = new Set() } = {}) {
  els.board.innerHTML = "";
  state.lines.forEach((line, lineIndex) => {
    const row = document.createElement("div");
    row.className = "line";

    const number = document.createElement("div");
    number.className = "line-number";
    number.textContent = String(lineIndex + 1);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "line-button";
    const lineLabel = line.length ? line.map((card) => `${card.value}월`).join(", ") : "비어 있음";
    button.setAttribute("aria-label", `${lineIndex + 1}번 줄, ${lineLabel}`);
    if (state.currentCard && !state.isResolving && !state.isAnimatingPlacement) button.classList.add("can-place");
    if (line.length === CAPACITY - 1) button.classList.add("danger");
    if (placedLine === lineIndex) button.classList.add("placed-line");
    if (matchedLine === lineIndex) button.classList.add("matched");
    if (state.isResolving && matchedLine === lineIndex) button.classList.add("resolving");
    button.disabled = state.isResolving || state.isAnimatingPlacement || !state.currentCard || state.isGameOver;
    button.addEventListener("click", () => animateCurrentCardToLine(lineIndex));

    for (let slotIndex = 0; slotIndex < CAPACITY; slotIndex += 1) {
      const slot = document.createElement("div");
      slot.className = "slot";
      const card = line[slotIndex];
      if (card) {
        const cardElement = createCardElement(card);
        if (card.id === placedId) cardElement.classList.add("just-placed");
        if (removingIds.has(card.id)) cardElement.classList.add("removing");
        slot.append(cardElement);
      } else {
        slot.classList.add("empty");
      }
      button.append(slot);
    }

    row.append(number, button);
    els.board.append(row);
  });
}

function renderGameOverBoard() {
  const boardCopy = els.board.cloneNode(true);
  boardCopy.removeAttribute("id");
  boardCopy.classList.add("game-over-board-copy");
  boardCopy.setAttribute("aria-hidden", "true");
  boardCopy.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
    button.removeAttribute("aria-label");
  });
  els.gameOverBoard.replaceChildren(boardCopy);
}

function createCardElement(card, id = "") {
  const element = document.createElement("div");
  element.className = "card card-asset";
  if (id) element.id = id;
  element.style.backgroundImage = `url("${getCardAsset(card)}")`;
  element.setAttribute("aria-label", `${card.value}월 패`);

  const value = document.createElement("span");
  value.className = "card-value";
  value.textContent = String(card.value);
  element.append(value);
  return element;
}

function bindCurrentCardDrag() {
  if (!state.currentCard || state.isResolving || state.isAnimatingPlacement || state.isGameOver) return;
  els.currentCard.classList.add("current-card-draggable");
  els.currentCard.addEventListener("pointerdown", handleCurrentCardPointerDown);
}

function handleCurrentCardPointerDown(event) {
  if (!state.currentCard || state.isResolving || state.isAnimatingPlacement || state.isGameOver) return;
  if (event.button !== undefined && event.button > 0) return;

  event.preventDefault();
  dragState = {
    cardElement: els.currentCard,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    dropLineIndex: null,
  };

  dragState.cardElement.setPointerCapture?.(event.pointerId);
  dragState.cardElement.classList.remove("current-card-return");
  dragState.cardElement.classList.add("current-card-dragging");
  els.board.classList.add("drag-targets-active");
  els.gameScreen.classList.add("dragging-card-active");
  updateDragPosition(event);

  document.addEventListener("pointermove", handleCurrentCardPointerMove);
  document.addEventListener("pointerup", handleCurrentCardPointerUp);
  document.addEventListener("pointercancel", handleCurrentCardPointerCancel);
}

function animateCurrentCardToLine(lineIndex) {
  if (!state.currentCard || state.isResolving || state.isAnimatingPlacement || state.isGameOver) return;
  const source = els.currentCard;
  const target = getPlacementTargetSlot(lineIndex);
  if (!source || !target) {
    placeCard(lineIndex);
    return;
  }

  const sourceRect = source.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const x = targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
  const y = targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);

  state.isAnimatingPlacement = true;
  resetDragState();
  source.style.setProperty("--card-fly-x", `${x}px`);
  source.style.setProperty("--card-fly-y", `${y}px`);
  source.classList.add("current-card-flying");
  els.gameScreen.classList.add("placement-animating");
  renderBoard();

  let isFinished = false;
  const finish = () => {
    if (isFinished) return;
    isFinished = true;
    source.removeEventListener("animationend", handleAnimationEnd);
    window.clearTimeout(fallbackTimer);
    source.classList.remove("current-card-flying");
    source.style.removeProperty("--card-fly-x");
    source.style.removeProperty("--card-fly-y");
    els.gameScreen.classList.remove("placement-animating");
    state.isAnimatingPlacement = false;
    placeCard(lineIndex);
  };
  const handleAnimationEnd = (event) => {
    if (event.animationName === "cardFlyToLine") finish();
  };
  const fallbackTimer = window.setTimeout(finish, PLACE_ANIMATION_MS + 80);
  source.addEventListener("animationend", handleAnimationEnd);
}

function getPlacementTargetSlot(lineIndex) {
  const button = els.board.querySelectorAll(".line-button")[lineIndex];
  if (!button || button.disabled) return null;
  const slotIndex = Math.min(state.lines[lineIndex].length, CAPACITY - 1);
  return button.children[slotIndex] || null;
}

function handleCurrentCardPointerMove(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  event.preventDefault();
  updateDragPosition(event);
}

function handleCurrentCardPointerUp(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  event.preventDefault();
  const dropLineIndex = findLineIndexFromPoint(event.clientX, event.clientY);
  resetDragState();
  if (dropLineIndex !== null) placeCard(dropLineIndex);
  else {
    els.currentCard.classList.add("current-card-return");
    window.setTimeout(() => {
      els.currentCard.classList.remove("current-card-return");
    }, 260);
  }
}

function handleCurrentCardPointerCancel(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  resetDragState();
}

function updateDragPosition(event) {
  if (!dragState) return;

  const x = event.clientX - dragState.startX;
  const y = event.clientY - dragState.startY;
  const tilt = Math.max(-6, Math.min(6, x / 26));
  dragState.dropLineIndex = findLineIndexFromPoint(event.clientX, event.clientY);
  dragState.cardElement.style.transform = `translate(${x}px, ${y}px) scale(1.07) rotate(${tilt}deg)`;
  dragState.cardElement.style.zIndex = "8";
  setDragOverLine(dragState.dropLineIndex);
}

function findLineIndexFromPoint(x, y) {
  const element = document.elementFromPoint(x, y);
  const button = element?.closest?.(".line-button");
  if (!button || button.disabled) return null;

  const buttons = [...els.board.querySelectorAll(".line-button")];
  const index = buttons.indexOf(button);
  return index >= 0 ? index : null;
}

function setDragOverLine(lineIndex) {
  els.board.querySelectorAll(".line-button").forEach((button, index) => {
    button.classList.toggle("drag-over", index === lineIndex);
  });
}

function resetDragState() {
  document.removeEventListener("pointermove", handleCurrentCardPointerMove);
  document.removeEventListener("pointerup", handleCurrentCardPointerUp);
  document.removeEventListener("pointercancel", handleCurrentCardPointerCancel);
  setDragOverLine(null);
  els.board.classList.remove("drag-targets-active");
  els.gameScreen.classList.remove("dragging-card-active");

  const cardElement = dragState?.cardElement || els.currentCard;
  if (cardElement) {
    cardElement.classList.remove("current-card-dragging");
    cardElement.style.transform = "";
    cardElement.style.zIndex = "";
  }

  dragState = null;
}

function showScoreDelta(delta) {
  if (!delta) return;
  window.clearTimeout(scoreEffectTimer);
  els.scoreDelta.textContent = `+${delta}`;
  els.scoreDelta.classList.remove("hidden", "score-delta-pop");
  els.score.classList.remove("score-pop");
  els.scoreCell.classList.remove("score-cell-hit");
  void els.scoreDelta.offsetWidth;
  els.scoreDelta.classList.add("score-delta-pop");
  els.score.classList.add("score-pop");
  els.scoreCell.classList.add("score-cell-hit");
  scoreEffectTimer = window.setTimeout(() => {
    els.scoreDelta.classList.add("hidden");
    els.scoreDelta.classList.remove("score-delta-pop");
    els.score.classList.remove("score-pop");
    els.scoreCell.classList.remove("score-cell-hit");
  }, 900);
}

function resetScoreEffects() {
  window.clearTimeout(scoreEffectTimer);
  els.scoreDelta.classList.add("hidden");
  els.scoreDelta.classList.remove("score-delta-pop");
  els.score.classList.remove("score-pop");
  els.scoreCell.classList.remove("score-cell-hit");
}

function showScoreImpact(type, delta) {
  window.clearTimeout(impactEffectTimer);
  resetScoreImpact();

  const label = type === "jackpot" ? "대박" : "큰 득점";
  els.comboBanner.textContent = `${label} +${delta}`;
  els.comboBanner.className = `combo-banner ${type} combo-banner-pop`;
  els.gameScreen.classList.add(`impact-${type}`);
  els.board.classList.add("impact-board");
  els.host.classList.add("host-impact");

  impactEffectTimer = window.setTimeout(() => {
    resetScoreImpact();
  }, 1100);
}

function resetScoreImpact() {
  window.clearTimeout(impactEffectTimer);
  els.comboBanner.className = "combo-banner hidden";
  els.comboBanner.textContent = "";
  els.gameScreen.classList.remove("impact-big", "impact-jackpot");
  els.board.classList.remove("impact-board");
  els.host.classList.remove("host-impact");
}

els.nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const rawName = els.playerName.value;
  const error = validatePlayerName(rawName);
  els.nameError.textContent = error;
  if (error) return;
  const name = rawName.trim();
  els.playerName.value = name;
  startGame(name);
});

els.playerName.addEventListener("input", () => {
  if (isComposingName) return;
  els.nameError.textContent = "";
});

els.playerName.addEventListener("compositionstart", () => {
  isComposingName = true;
});

els.playerName.addEventListener("compositionend", () => {
  isComposingName = false;
  els.nameError.textContent = "";
});

els.nameSettingsButton.addEventListener("click", () => els.playerName.focus());
els.settingsButton.addEventListener("click", openReturnConfirm);
els.returnCancelButton.addEventListener("click", closeReturnConfirm);
els.returnConfirmButton.addEventListener("click", returnToNameScreen);
els.returnConfirmDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeReturnConfirm();
});
els.retryButton.addEventListener("click", () => startGame());
els.renameButton.addEventListener("click", () => {
  state.currentCard = null;
  state.isGameOver = false;
  showScreen("name");
  els.playerName.focus();
});

const previewMode = new URLSearchParams(window.location.search).get("preview");
if (previewMode === "game") startGame("김경순");
else if (previewMode === "gameover") {
  startGame("김경순");
  endGame();
}
else {
  showScreen("name");
  render();
}
