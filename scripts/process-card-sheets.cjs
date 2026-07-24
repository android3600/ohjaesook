const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const projectRoot = path.resolve(__dirname, "..");
const sourceDirectory = path.join(projectRoot, "assets", "cards", "source");
const outputDirectory = path.join(projectRoot, "assets", "cards", "generated");
const workingDirectory = path.join(projectRoot, "tmp", "imagegen", "cards-key");
const pythonPath = "C:/Users/name/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";
const chromaKeyScript = "C:/Users/name/.codex/skills/.system/imagegen/scripts/remove_chroma_key.py";
const hwatuMonths = [
  { koreanName: "송학", plant: "소나무", variants: ["광: 학과 해", "홍단", "피: 소나무", "피: 소나무"] },
  { koreanName: "매조", plant: "매화", variants: ["열끗: 새", "홍단", "피: 매화", "피: 매화"] },
  { koreanName: "벚꽃", plant: "벚꽃", variants: ["광: 장막", "홍단", "피: 벚꽃", "피: 벚꽃"] },
  { koreanName: "흑싸리", plant: "등나무", variants: ["열끗: 두견새", "초단", "피: 등나무", "피: 등나무"] },
  { koreanName: "난초", plant: "창포", variants: ["열끗: 다리", "초단", "피: 창포", "피: 창포"] },
  { koreanName: "모란", plant: "모란", variants: ["열끗: 나비", "청단", "피: 모란", "피: 모란"] },
  { koreanName: "홍싸리", plant: "싸리", variants: ["열끗: 멧돼지", "초단", "피: 싸리", "피: 싸리"] },
  { koreanName: "공산", plant: "억새", variants: ["광: 달", "열끗: 기러기", "피: 억새", "피: 억새"] },
  { koreanName: "국진", plant: "국화", variants: ["열끗: 술잔", "청단", "피: 국화", "피: 국화"] },
  { koreanName: "단풍", plant: "단풍", variants: ["열끗: 사슴", "청단", "피: 단풍", "피: 단풍"] },
  { koreanName: "오동", plant: "오동", variants: ["광: 봉황", "피: 오동", "피: 오동", "쌍피: 오동"] },
  { koreanName: "비", plant: "버드나무", variants: ["광: 비광", "열끗: 제비", "띠: 비", "쌍피: 번개"] },
];

fs.mkdirSync(outputDirectory, { recursive: true });
fs.mkdirSync(workingDirectory, { recursive: true });

function isKey(data, offset) {
  const red = data[offset];
  const green = data[offset + 1];
  const blue = data[offset + 2];
  return green > 165 && green > red * 1.45 && green > blue * 1.45;
}

function findCardRuns(data, width, height, channels) {
  const activeColumns = Array.from({ length: width }, () => false);

  for (let x = 0; x < width; x += 1) {
    let foreground = 0;
    for (let y = 0; y < height; y += 3) {
      const offset = (y * width + x) * channels;
      if (!isKey(data, offset)) foreground += 1;
    }
    activeColumns[x] = foreground > 12;
  }

  const runs = [];
  let start = -1;
  for (let x = 0; x <= width; x += 1) {
    const active = x < width && activeColumns[x];
    if (active && start < 0) start = x;
    if (!active && start >= 0) {
      if (x - start > 80) runs.push({ left: start, right: x - 1 });
      start = -1;
    }
  }

  return runs;
}

function findVerticalBounds(data, width, height, channels, run) {
  let top = height - 1;
  let bottom = 0;

  for (let x = run.left; x <= run.right; x += 1) {
    for (let y = 0; y < height; y += 1) {
      const offset = (y * width + x) * channels;
      if (isKey(data, offset)) continue;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }

  return { top, bottom };
}

async function makeKeyCard(inputPath, bounds, outputPath) {
  const extracted = sharp(inputPath).extract(bounds).resize(232, 352, {
    fit: "inside",
    kernel: sharp.kernel.lanczos3,
  });
  const { data, info } = await extracted.png().toBuffer({ resolveWithObject: true });
  const left = Math.floor((240 - info.width) / 2);
  const right = 240 - info.width - left;
  const top = Math.floor((360 - info.height) / 2);
  const bottom = 360 - info.height - top;

  await sharp(data)
    .extend({
      top,
      bottom,
      left,
      right,
      background: { r: 0, g: 255, b: 0, alpha: 1 },
    })
    .png()
    .toFile(outputPath);
}

function removeChromaKey(inputPath, outputPath) {
  const result = spawnSync(
    pythonPath,
    [
      chromaKeyScript,
      "--input",
      inputPath,
      "--out",
      outputPath,
      "--auto-key",
      "border",
      "--soft-matte",
      "--transparent-threshold",
      "12",
      "--opaque-threshold",
      "220",
      "--despill",
      "--force",
    ],
    { encoding: "utf8" },
  );

  if (result.status !== 0) {
    throw new Error(result.stderr || `크로마키 제거 실패: ${outputPath}`);
  }
}

async function processMonth(month) {
  const monthLabel = String(month).padStart(2, "0");
  const reference = hwatuMonths[month - 1];
  const inputPath = path.join(sourceDirectory, `month-${monthLabel}-sheet.png`);
  const { data, info } = await sharp(inputPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const runs = findCardRuns(data, info.width, info.height, info.channels);

  if (runs.length !== 4) {
    throw new Error(`${inputPath}에서 카드 4장이 아니라 ${runs.length}장이 감지됐습니다.`);
  }

  const entries = [];
  for (let variant = 0; variant < runs.length; variant += 1) {
    const vertical = findVerticalBounds(data, info.width, info.height, info.channels, runs[variant]);
    const left = Math.max(0, runs[variant].left - 8);
    const right = Math.min(info.width - 1, runs[variant].right + 8);
    const top = Math.max(0, vertical.top - 8);
    const bottom = Math.min(info.height - 1, vertical.bottom + 8);
    const bounds = { left, top, width: right - left + 1, height: bottom - top + 1 };
    const variantLabel = String(variant + 1).padStart(2, "0");
    const keyPath = path.join(workingDirectory, `month-${monthLabel}-${variantLabel}-key.png`);
    const fileName = `month-${monthLabel}-${variantLabel}.png`;
    const outputPath = path.join(outputDirectory, fileName);

    await makeKeyCard(inputPath, bounds, keyPath);
    removeChromaKey(keyPath, outputPath);
    entries.push({
      month,
      variant,
      koreanName: reference.koreanName,
      plant: reference.plant,
      role: reference.variants[variant],
      asset: `assets/cards/generated/${fileName}`,
    });
  }

  return entries;
}

async function main() {
  const manifest = [];
  for (let month = 1; month <= 12; month += 1) {
    manifest.push(...(await processMonth(month)));
  }

  fs.writeFileSync(
    path.join(outputDirectory, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.log(`Created ${manifest.length} transparent hwatu cards.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
