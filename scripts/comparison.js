const stage = document.getElementById("comparison-stage");
const referenceImage = document.getElementById("reference-image");
const livePreview = document.getElementById("live-preview");
const opacityControl = document.getElementById("opacity-control");
const opacityValue = document.getElementById("opacity-value");
const nameModeButton = document.getElementById("name-mode-button");
const gameModeButton = document.getElementById("game-mode-button");
const gameoverModeButton = document.getElementById("gameover-mode-button");

function setOpacity() {
  const value = Number(opacityControl.value);
  livePreview.style.opacity = String(value / 100);
  opacityValue.value = `${value}%`;
  opacityValue.textContent = `${value}%`;
}

function setMode(mode) {
  const isGame = mode === "game";
  const isGameover = mode === "gameover";
  const isName = !isGame && !isGameover;
  stage.classList.toggle("name-mode", isName);
  stage.classList.toggle("game-mode", isGame);
  stage.classList.toggle("gameover-mode", isGameover);
  referenceImage.src = isGame
    ? referenceImage.dataset.gameSource
    : referenceImage.dataset.nameSource;
  livePreview.src = isGame ? "/?preview=game" : isGameover ? "/?preview=gameover" : "/";
  nameModeButton.classList.toggle("active", isName);
  gameModeButton.classList.toggle("active", isGame);
  gameoverModeButton.classList.toggle("active", isGameover);
  nameModeButton.setAttribute("aria-pressed", String(isName));
  gameModeButton.setAttribute("aria-pressed", String(isGame));
  gameoverModeButton.setAttribute("aria-pressed", String(isGameover));
}

opacityControl.addEventListener("input", setOpacity);
nameModeButton.addEventListener("click", () => setMode("name"));
gameModeButton.addEventListener("click", () => setMode("game"));
gameoverModeButton.addEventListener("click", () => setMode("gameover"));

setOpacity();
