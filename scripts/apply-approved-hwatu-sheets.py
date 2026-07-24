from __future__ import annotations

import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
GENERATED = ROOT / "assets" / "cards" / "generated"
SOURCE = ROOT / "assets" / "cards" / "source"
TMP = ROOT / "tmp" / "approved-card-sheets"
CARD_SIZE = (240, 360)
KEY = (0, 255, 0, 255)

APPROVED_SHEETS = [
    (
        Path(r"C:\Users\name\.codex\generated_images\019f1c3d-f2d1-7980-b6e9-93f5383637ef\call_tbdmxvDjSK5R973DM3T6Jg0U.png"),
        1,
    ),
    (
        Path(r"C:\Users\name\.codex\generated_images\019f1c3d-f2d1-7980-b6e9-93f5383637ef\call_g8LBqbkwdDq1JVtNzW6eDshN.png"),
        5,
    ),
    (
        Path(r"C:\Users\name\.codex\generated_images\019f1c3d-f2d1-7980-b6e9-93f5383637ef\call_88ZIBVkV8fG3rk2CuEIzLXSt.png"),
        9,
    ),
]

MONTHS = [
    ("송학", "소나무", ["광: 학과 해", "홍단", "피: 소나무", "피: 소나무"]),
    ("매조", "매화", ["열끗: 새", "홍단", "피: 매화", "피: 매화"]),
    ("벚꽃", "벚꽃", ["광: 장막", "홍단", "피: 벚꽃", "피: 벚꽃"]),
    ("흑싸리", "등나무", ["열끗: 두견새", "초단", "피: 등나무", "피: 등나무"]),
    ("난초", "창포", ["열끗: 다리", "초단", "피: 창포", "피: 창포"]),
    ("모란", "모란", ["열끗: 나비", "청단", "피: 모란", "피: 모란"]),
    ("홍싸리", "싸리", ["열끗: 멧돼지", "초단", "피: 싸리", "피: 싸리"]),
    ("공산", "억새", ["광: 달", "열끗: 기러기", "피: 억새", "피: 억새"]),
    ("국진", "국화", ["열끗: 술잔", "청단", "피: 국화", "피: 국화"]),
    ("단풍", "단풍", ["열끗: 사슴", "청단", "피: 단풍", "피: 단풍"]),
    ("오동", "오동", ["광: 봉황", "피: 오동", "피: 오동", "쌍피: 오동"]),
    ("비", "버드나무", ["광: 비광", "열끗: 제비", "띠: 비", "쌍피: 번개"]),
]


def is_green_background(pixel: tuple[int, int, int, int]) -> bool:
    red, green, blue, alpha = pixel
    return alpha > 0 and green > 135 and green > red * 1.25 and green > blue * 1.25


def find_runs(active: list[bool], minimum: int) -> list[tuple[int, int]]:
    runs = []
    start = None
    for index, value in enumerate([*active, False]):
        if value and start is None:
            start = index
        if not value and start is not None:
            if index - start >= minimum:
                runs.append((start, index - 1))
            start = None
    return runs


def find_grid(image: Image.Image) -> tuple[list[tuple[int, int]], list[tuple[int, int]]]:
    pixels = image.load()
    width, height = image.size

    active_columns = []
    for x in range(width):
        count = 0
        for y in range(0, height, 3):
            if not is_green_background(pixels[x, y]):
                count += 1
        active_columns.append(count > 20)

    active_rows = []
    for y in range(height):
        count = 0
        for x in range(0, width, 3):
            if not is_green_background(pixels[x, y]):
                count += 1
        active_rows.append(count > 20)

    columns = find_runs(active_columns, 50)
    rows = find_runs(active_rows, 50)
    if len(columns) != 4 or len(rows) != 4:
        raise RuntimeError(f"카드 그리드 감지 실패: columns={columns}, rows={rows}")
    return columns, rows


def remove_green_background(image: Image.Image) -> Image.Image:
    result = image.convert("RGBA")
    pixels = result.load()
    width, height = result.size
    for y in range(height):
        for x in range(width):
            red, green, blue, alpha = pixels[x, y]
            if is_green_background((red, green, blue, alpha)):
                pixels[x, y] = (0, 0, 0, 0)
    return result


def normalize_card(card: Image.Image) -> Image.Image:
    card = remove_green_background(card)
    card.thumbnail((CARD_SIZE[0] - 8, CARD_SIZE[1] - 8), Image.Resampling.LANCZOS)
    output = Image.new("RGBA", CARD_SIZE, (0, 0, 0, 0))
    x = (CARD_SIZE[0] - card.width) // 2
    y = (CARD_SIZE[1] - card.height) // 2
    output.alpha_composite(card, (x, y))
    return output


def make_month_source_sheet(month: int, cards: list[Image.Image]) -> None:
    sheet = Image.new("RGBA", (1792, 1024), KEY)
    card_width, card_height = 360, 540
    margin = 78
    gap = 68
    y = (sheet.height - card_height) // 2
    for index, card in enumerate(cards):
        x = margin + index * (card_width + gap)
        source_card = Image.new("RGBA", CARD_SIZE, KEY)
        source_card.alpha_composite(card)
        large = source_card.resize((card_width, card_height), Image.Resampling.LANCZOS)
        sheet.alpha_composite(large, (x, y))
    sheet.save(SOURCE / f"month-{month:02d}-sheet.png")


def main() -> None:
    GENERATED.mkdir(parents=True, exist_ok=True)
    SOURCE.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)

    manifest = []

    for sheet_path, start_month in APPROVED_SHEETS:
        if not sheet_path.exists():
            raise FileNotFoundError(sheet_path)
        sheet = Image.open(sheet_path).convert("RGBA")
        sheet.copy().save(TMP / f"approved-month-{start_month:02d}-{start_month + 3:02d}.png")
        columns, rows = find_grid(sheet)

        for row_index, row in enumerate(rows):
            month = start_month + row_index
            korean_name, plant, roles = MONTHS[month - 1]
            month_cards = []
            for variant, column in enumerate(columns):
                left = max(0, column[0] - 4)
                right = min(sheet.width, column[1] + 5)
                top = max(0, row[0] - 4)
                bottom = min(sheet.height, row[1] + 5)
                card = normalize_card(sheet.crop((left, top, right, bottom)))
                month_cards.append(card)
                file_name = f"month-{month:02d}-{variant + 1:02d}.png"
                card.save(GENERATED / file_name)
                manifest.append({
                    "month": month,
                    "variant": variant,
                    "koreanName": korean_name,
                    "plant": plant,
                    "role": roles[variant],
                    "asset": f"assets/cards/generated/{file_name}",
                })
            make_month_source_sheet(month, month_cards)

    (GENERATED / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Applied {len(manifest)} approved hwatu card assets.")


if __name__ == "__main__":
    main()

