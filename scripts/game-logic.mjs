const COMPLETE_HANGUL = /[가-힣]/g;
const VALID_PLAYER_NAME = /^[가-힣]{1,3}$/;

export function normalizePlayerName(value) {
  return String(value ?? "")
    .trim()
    .match(COMPLETE_HANGUL)?.join("")
    .slice(0, 3) ?? "";
}

export function validatePlayerName(value) {
  const name = String(value ?? "").trim();
  if (!name) return "이름을 입력해주세요.";
  if (!VALID_PLAYER_NAME.test(name)) {
    return "완성된 한글 3자까지만 입력할 수 있어요.";
  }
  return "";
}

export function takeNextCard(deck) {
  return deck.shift() || null;
}

export function getCardAsset({ value, variant }) {
  const month = String(value).padStart(2, "0");
  const copy = String(variant + 1).padStart(2, "0");
  return `assets/cards/generated/month-${month}-${copy}.png`;
}

export function findBestSeamMatch(line, targetSum = 19) {
  const length = line.length;
  if (length < 2) return null;

  let bestMatch = null;
  for (let startIndex = 0; startIndex < length; startIndex += 1) {
    for (let matchLength = 2; matchLength <= length; matchLength += 1) {
      const indices = [];
      for (let offset = 0; offset < matchLength; offset += 1) {
        indices.push((startIndex + offset) % length);
      }

      const sum = indices.reduce((total, index) => total + line[index].value, 0);
      if (sum === targetSum && (!bestMatch || indices.length > bestMatch.length)) {
        bestMatch = { indices, length: indices.length };
      }
    }
  }

  return bestMatch;
}

export function findHintLine(lines, currentCard, capacity = 4, targetSum = 19) {
  const available = lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => line.length < capacity);

  for (const { line, index } of available) {
    if (findBestSeamMatch([...line, currentCard], targetSum)) return index;
  }

  if (!available.length) return -1;
  return available.reduce((best, candidate) =>
    candidate.line.length < best.line.length ? candidate : best,
  ).index;
}

export function getLinePreview(line, currentCard, capacity = 4, targetSum = 19) {
  const placedLine = [...line, currentCard];
  const match = findBestSeamMatch(placedLine, targetSum);
  const sum = placedLine.reduce((total, card) => total + card.value, 0);

  return {
    label: match ? "합 19" : `합 ${sum}`,
    isMatch: Boolean(match),
    isDanger: !match && placedLine.length >= capacity,
  };
}
