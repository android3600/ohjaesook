from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
GENERATED = ROOT / "assets" / "cards" / "generated"
SOURCE = ROOT / "assets" / "cards" / "source"
CARD_SIZE = (240, 360)
SHEET_SIZE = (1792, 1024)
KEY = (0, 255, 0, 255)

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


def card_canvas() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    image = Image.new("RGBA", CARD_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((8, 8, 232, 352), radius=18, fill=(244, 236, 216, 255), outline=(180, 0, 0, 255), width=10)
    draw.rounded_rectangle((23, 23, 217, 337), radius=12, outline=(44, 20, 9, 255), width=4)
    return image, draw


def branch(draw: ImageDraw.ImageDraw, points, color=(22, 18, 14, 255), width=8):
    draw.line(points, fill=color, width=width, joint="curve")


def leaf(draw: ImageDraw.ImageDraw, x, y, angle=0, color=(20, 24, 17, 255), scale=1.0):
    w, h = 12 * scale, 26 * scale
    pts = [(x, y - h), (x + w, y), (x, y + h), (x - w, y)]
    cos_a, sin_a = math.cos(angle), math.sin(angle)
    rotated = []
    for px, py in pts:
        dx, dy = px - x, py - y
        rotated.append((x + dx * cos_a - dy * sin_a, y + dx * sin_a + dy * cos_a))
    draw.polygon(rotated, fill=color)


def flower(draw: ImageDraw.ImageDraw, x, y, color=(220, 20, 20, 255), center=(244, 190, 42, 255), scale=1.0):
    r = 10 * scale
    for angle in range(0, 360, 72):
        dx = math.cos(math.radians(angle)) * r
        dy = math.sin(math.radians(angle)) * r
        draw.ellipse((x + dx - r, y + dy - r, x + dx + r, y + dy + r), fill=color, outline=(95, 0, 0, 255), width=max(1, int(2 * scale)))
    draw.ellipse((x - 5 * scale, y - 5 * scale, x + 5 * scale, y + 5 * scale), fill=center)


def ribbon(draw: ImageDraw.ImageDraw, color=(214, 8, 12, 255), lean=0):
    pts = [(88 + lean, 44), (142 + lean, 52), (158 - lean, 288), (92 - lean, 278)]
    draw.polygon(pts, fill=color, outline=(30, 20, 16, 255))


def blue_ribbon(draw: ImageDraw.ImageDraw):
    ribbon(draw, (38, 75, 178, 255), -8)


def pine(draw: ImageDraw.ImageDraw):
    for base_x in (80, 132, 172):
        branch(draw, [(48, 320), (base_x, 220), (base_x + 8, 120)], width=9)
        for y in range(130, 245, 28):
            for side in (-1, 1):
                draw.line((base_x, y, base_x + side * 52, y - 18), fill=(12, 20, 12, 255), width=5)
                draw.line((base_x, y, base_x + side * 44, y + 4), fill=(12, 20, 12, 255), width=5)


def crane(draw: ImageDraw.ImageDraw):
    draw.ellipse((70, 142, 156, 240), fill=(244, 242, 231, 255), outline=(20, 20, 20, 255), width=3)
    draw.polygon([(128, 152), (188, 128), (151, 190)], fill=(18, 18, 17, 255))
    draw.line((118, 143, 102, 70), fill=(25, 25, 24, 255), width=8)
    draw.ellipse((91, 55, 120, 82), fill=(245, 242, 232, 255), outline=(20, 20, 20, 255), width=3)
    draw.polygon([(118, 64), (168, 54), (121, 76)], fill=(218, 162, 20, 255))
    draw.ellipse((101, 57, 111, 67), fill=(216, 12, 12, 255))
    draw.arc((85, 164, 152, 228), 10, 170, fill=(40, 40, 40, 255), width=2)


def sun(draw: ImageDraw.ImageDraw):
    draw.pieslice((120, -30, 265, 115), 90, 180, fill=(223, 8, 8, 255))


def plum(draw: ImageDraw.ImageDraw):
    branch(draw, [(38, 318), (82, 226), (112, 142), (158, 68)], width=7)
    branch(draw, [(82, 226), (45, 160)], width=4)
    branch(draw, [(112, 142), (182, 120)], width=4)
    for p in [(60, 250), (92, 204), (124, 152), (156, 84), (178, 124), (48, 160)]:
        flower(draw, *p, color=(225, 32, 28, 255), scale=0.82)


def bird(draw: ImageDraw.ImageDraw, x=124, y=136, color=(128, 134, 24, 255)):
    draw.ellipse((x - 40, y - 18, x + 42, y + 34), fill=color, outline=(30, 30, 20, 255), width=3)
    draw.ellipse((x + 18, y - 34, x + 50, y - 6), fill=color, outline=(30, 30, 20, 255), width=3)
    draw.polygon([(x + 48, y - 19), (x + 76, y - 10), (x + 50, y - 4)], fill=(218, 150, 18, 255))
    draw.polygon([(x - 18, y - 5), (x - 88, y - 40), (x - 54, y + 20)], fill=(63, 65, 28, 255))


def cherry(draw: ImageDraw.ImageDraw):
    branch(draw, [(50, 324), (72, 220), (118, 114), (176, 58)], width=7)
    branch(draw, [(78, 216), (158, 236)], width=5)
    branch(draw, [(108, 138), (46, 118)], width=5)
    for p in [(64, 250), (116, 206), (142, 132), (174, 70), (54, 116), (164, 236), (96, 292)]:
        flower(draw, *p, color=(235, 108, 126, 255), scale=0.86)


def curtain(draw: ImageDraw.ImageDraw):
    draw.rectangle((50, 44, 190, 74), fill=(36, 20, 18, 255))
    for x in (64, 100, 136, 172):
        draw.polygon([(x - 18, 74), (x + 18, 74), (x + 26, 286), (x - 26, 286)], fill=(212, 20, 24, 255), outline=(60, 10, 10, 255))
        for y in range(96, 266, 32):
            draw.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(238, 190, 40, 255))


def wisteria(draw: ImageDraw.ImageDraw):
    for x in (72, 112, 152, 190):
        branch(draw, [(x - 35, 68), (x, 52), (x + 24, 74)], width=4)
        for i in range(8):
            y = 86 + i * 23
            leaf(draw, x - 10, y, angle=0.9, color=(125, 67, 176, 255), scale=0.62)
            leaf(draw, x + 10, y + 8, angle=-0.9, color=(117, 60, 166, 255), scale=0.62)
    for p in [(72, 58), (116, 55), (160, 58), (190, 74)]:
        leaf(draw, *p, angle=1.3, color=(22, 25, 20, 255), scale=0.72)


def cuckoo(draw: ImageDraw.ImageDraw):
    draw.ellipse((72, 98, 154, 146), fill=(28, 28, 25, 255))
    draw.polygon([(84, 130), (38, 166), (94, 152)], fill=(28, 28, 25, 255))
    draw.ellipse((138, 88, 166, 112), fill=(28, 28, 25, 255))
    draw.polygon([(163, 99), (196, 92), (166, 108)], fill=(218, 150, 18, 255))


def iris(draw: ImageDraw.ImageDraw):
    for x in (68, 108, 152, 184):
        branch(draw, [(x, 326), (x - 8, 222), (x, 112)], color=(28, 60, 32, 255), width=5)
        leaf(draw, x - 18, 242, angle=-0.15, color=(24, 54, 30, 255), scale=1.2)
        leaf(draw, x + 18, 236, angle=0.2, color=(24, 54, 30, 255), scale=1.2)
        flower(draw, x, 110, color=(92, 45, 155, 255), center=(235, 194, 40, 255), scale=0.65)


def bridge(draw: ImageDraw.ImageDraw):
    for y in (236, 254, 272):
        draw.arc((40, y - 44, 202, y + 46), 190, 350, fill=(176, 72, 24, 255), width=8)
    for x in range(48, 205, 26):
        draw.line((x, 230, x + 16, 302), fill=(44, 28, 20, 255), width=4)


def peony(draw: ImageDraw.ImageDraw):
    for p in [(86, 244), (142, 198), (128, 278)]:
        flower(draw, *p, color=(212, 28, 24, 255), center=(244, 188, 38, 255), scale=1.25)
    branch(draw, [(42, 330), (108, 236), (182, 166)], width=7)
    for p in [(76, 286), (120, 224), (166, 184), (154, 302)]:
        leaf(draw, *p, angle=0.6, color=(24, 28, 20, 255), scale=0.9)


def butterfly(draw: ImageDraw.ImageDraw):
    draw.ellipse((74, 64, 120, 116), fill=(238, 196, 42, 255), outline=(100, 40, 10, 255), width=3)
    draw.ellipse((120, 64, 166, 116), fill=(238, 196, 42, 255), outline=(100, 40, 10, 255), width=3)
    draw.ellipse((88, 104, 120, 142), fill=(235, 96, 24, 255), outline=(100, 40, 10, 255), width=3)
    draw.ellipse((120, 104, 152, 142), fill=(235, 96, 24, 255), outline=(100, 40, 10, 255), width=3)
    draw.line((120, 82, 120, 142), fill=(30, 20, 10, 255), width=4)


def clover(draw: ImageDraw.ImageDraw):
    branch(draw, [(42, 312), (82, 220), (122, 138), (178, 74)], width=7)
    for p in [(66, 262), (98, 206), (130, 148), (170, 88), (150, 222), (82, 136)]:
        flower(draw, *p, color=(216, 20, 20, 255), scale=0.85)
    for p in [(84, 240), (116, 180), (154, 118), (178, 76)]:
        leaf(draw, *p, angle=0.9, color=(24, 25, 18, 255), scale=0.82)


def boar(draw: ImageDraw.ImageDraw):
    draw.ellipse((58, 162, 178, 244), fill=(54, 45, 34, 255), outline=(20, 16, 12, 255), width=4)
    draw.ellipse((150, 150, 198, 196), fill=(54, 45, 34, 255), outline=(20, 16, 12, 255), width=4)
    draw.polygon([(190, 176), (218, 168), (196, 188)], fill=(228, 220, 196, 255))
    for x in (82, 122, 162):
        draw.line((x, 228, x - 10, 270), fill=(32, 26, 20, 255), width=6)
    for x in range(76, 162, 18):
        draw.arc((x, 154, x + 42, 212), 205, 320, fill=(82, 78, 60, 255), width=2)


def susuki(draw: ImageDraw.ImageDraw):
    for x in range(54, 196, 24):
        branch(draw, [(x, 326), (x + 16, 220), (x + 4, 96)], color=(30, 34, 22, 255), width=4)
        for i in range(9):
            y = 98 + i * 14
            draw.line((x + 4, y, x + 32, y - 12), fill=(204, 152, 45, 255), width=3)


def moon(draw: ImageDraw.ImageDraw):
    draw.ellipse((44, 44, 142, 142), fill=(245, 239, 218, 255), outline=(230, 190, 88, 255), width=3)


def geese(draw: ImageDraw.ImageDraw):
    for x, y in [(82, 102), (132, 138), (172, 96)]:
        draw.polygon([(x, y), (x + 34, y + 10), (x + 5, y + 18)], fill=(30, 30, 28, 255))
        draw.polygon([(x + 4, y), (x - 26, y - 12), (x - 6, y + 10)], fill=(30, 30, 28, 255))


def chrysanthemum(draw: ImageDraw.ImageDraw):
    for p in [(90, 218), (146, 170), (152, 270)]:
        flower(draw, *p, color=(216, 54, 28, 255), center=(238, 184, 30, 255), scale=1.0)
    branch(draw, [(46, 328), (112, 220), (188, 120)], width=7)


def sake(draw: ImageDraw.ImageDraw):
    draw.ellipse((54, 222, 124, 246), fill=(250, 248, 230, 255), outline=(50, 35, 24, 255), width=4)
    draw.rectangle((62, 234, 116, 270), fill=(250, 248, 230, 255), outline=(50, 35, 24, 255), width=4)
    draw.arc((62, 222, 116, 260), 0, 180, fill=(180, 10, 10, 255), width=5)


def maple(draw: ImageDraw.ImageDraw):
    colors = [(218, 28, 18, 255), (224, 78, 22, 255), (42, 38, 32, 255)]
    for i, (x, y) in enumerate([(64, 100), (118, 76), (168, 128), (90, 218), (150, 238), (184, 286), (62, 292)]):
        maple_leaf(draw, x, y, colors[i % len(colors)], 0.9)


def maple_leaf(draw: ImageDraw.ImageDraw, x, y, color, scale=1.0):
    pts = [(x, y - 30 * scale), (x + 10 * scale, y - 10 * scale), (x + 32 * scale, y - 14 * scale), (x + 16 * scale, y + 2 * scale), (x + 26 * scale, y + 24 * scale), (x, y + 12 * scale), (x - 26 * scale, y + 24 * scale), (x - 16 * scale, y + 2 * scale), (x - 32 * scale, y - 14 * scale), (x - 10 * scale, y - 10 * scale)]
    draw.polygon(pts, fill=color, outline=(70, 16, 8, 255))


def deer(draw: ImageDraw.ImageDraw):
    draw.ellipse((80, 152, 162, 236), fill=(192, 110, 36, 255), outline=(50, 30, 16, 255), width=4)
    draw.ellipse((140, 112, 184, 152), fill=(192, 110, 36, 255), outline=(50, 30, 16, 255), width=4)
    for x in (96, 134):
        draw.line((x, 222, x - 14, 292), fill=(92, 52, 25, 255), width=7)
    draw.line((160, 116, 148, 74), fill=(52, 30, 16, 255), width=4)
    draw.line((172, 116, 190, 78), fill=(52, 30, 16, 255), width=4)
    for p in [(100, 170), (124, 184), (148, 168)]:
        draw.ellipse((p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3), fill=(245, 230, 180, 255))


def paulownia(draw: ImageDraw.ImageDraw):
    for x, y, s in [(84, 260, 1.2), (124, 226, 1.3), (164, 260, 1.2)]:
        flower(draw, x, y, color=(92, 58, 150, 255), center=(240, 190, 35, 255), scale=s)
    for x in (72, 104, 136, 168):
        branch(draw, [(x, 328), (x, 170)], color=(22, 56, 30, 255), width=5)
        leaf(draw, x - 12, 230, angle=-0.3, color=(25, 60, 32, 255), scale=1.0)
        leaf(draw, x + 12, 220, angle=0.3, color=(25, 60, 32, 255), scale=1.0)


def phoenix(draw: ImageDraw.ImageDraw):
    draw.ellipse((82, 112, 160, 176), fill=(204, 30, 22, 255), outline=(56, 20, 12, 255), width=4)
    draw.polygon([(116, 142), (42, 102), (76, 190)], fill=(226, 154, 26, 255), outline=(80, 36, 10, 255))
    draw.polygon([(146, 138), (218, 96), (180, 188)], fill=(92, 48, 154, 255), outline=(40, 20, 80, 255))
    draw.ellipse((144, 88, 184, 124), fill=(204, 30, 22, 255), outline=(56, 20, 12, 255), width=4)
    draw.polygon([(180, 106), (214, 98), (184, 116)], fill=(238, 180, 28, 255))
    for x in (86, 118, 150):
        draw.arc((x - 30, 170, x + 48, 330), 260, 80, fill=(212, 46, 30, 255), width=8)


def willow(draw: ImageDraw.ImageDraw):
    for x in (92, 126, 160, 194):
        branch(draw, [(x, 42), (x - 8, 120), (x - 18, 250)], color=(22, 35, 24, 255), width=4)
        for y in range(80, 250, 28):
            leaf(draw, x - 18, y, angle=-0.45, color=(34, 75, 42, 255), scale=0.62)
            leaf(draw, x + 8, y + 8, angle=0.45, color=(34, 75, 42, 255), scale=0.62)


def rainman(draw: ImageDraw.ImageDraw):
    draw.ellipse((66, 98, 144, 120), fill=(208, 172, 68, 255), outline=(55, 35, 15, 255), width=3)
    draw.line((104, 118, 102, 220), fill=(55, 32, 20, 255), width=8)
    draw.polygon([(72, 136), (138, 136), (154, 230), (54, 230)], fill=(188, 42, 26, 255), outline=(65, 24, 14, 255))
    draw.line((62, 230, 42, 300), fill=(35, 25, 16, 255), width=7)
    draw.line((140, 230, 176, 300), fill=(35, 25, 16, 255), width=7)


def swallow(draw: ImageDraw.ImageDraw):
    for x, y in [(92, 122), (150, 166)]:
        draw.polygon([(x, y), (x + 42, y + 12), (x + 6, y + 24)], fill=(22, 24, 24, 255))
        draw.polygon([(x + 4, y), (x - 42, y - 18), (x - 8, y + 16)], fill=(22, 24, 24, 255))
        draw.polygon([(x + 30, y + 12), (x + 62, y + 4), (x + 34, y + 22)], fill=(180, 24, 24, 255))


def lightning(draw: ImageDraw.ImageDraw):
    draw.polygon([(150, 38), (104, 160), (142, 160), (94, 318), (190, 134), (146, 134)], fill=(228, 16, 20, 255), outline=(40, 20, 15, 255))


def draw_month(month: int, variant: int) -> Image.Image:
    image, draw = card_canvas()
    if month == 1:
        pine(draw)
        if variant == 0:
            sun(draw); crane(draw)
        elif variant == 1:
            ribbon(draw)
    elif month == 2:
        plum(draw)
        if variant == 0:
            bird(draw)
        elif variant == 1:
            ribbon(draw)
    elif month == 3:
        cherry(draw)
        if variant == 0:
            curtain(draw)
        elif variant == 1:
            ribbon(draw)
    elif month == 4:
        wisteria(draw)
        if variant == 0:
            cuckoo(draw)
        elif variant == 1:
            ribbon(draw)
    elif month == 5:
        iris(draw)
        if variant == 0:
            bridge(draw)
        elif variant == 1:
            ribbon(draw)
    elif month == 6:
        peony(draw)
        if variant == 0:
            butterfly(draw)
        elif variant == 1:
            blue_ribbon(draw)
    elif month == 7:
        clover(draw)
        if variant == 0:
            boar(draw)
        elif variant == 1:
            ribbon(draw)
    elif month == 8:
        susuki(draw)
        if variant == 0:
            moon(draw)
        elif variant == 1:
            geese(draw)
    elif month == 9:
        chrysanthemum(draw)
        if variant == 0:
            sake(draw)
        elif variant == 1:
            blue_ribbon(draw)
    elif month == 10:
        maple(draw)
        if variant == 0:
            deer(draw)
        elif variant == 1:
            blue_ribbon(draw)
    elif month == 11:
        paulownia(draw)
        if variant == 0:
            phoenix(draw)
        elif variant == 3:
            draw.ellipse((70, 46, 170, 146), fill=(238, 214, 118, 255), outline=(120, 80, 24, 255), width=4)
    elif month == 12:
        willow(draw)
        if variant == 0:
            rainman(draw)
        elif variant == 1:
            swallow(draw)
        elif variant == 2:
            ribbon(draw, (212, 24, 24, 255), 10)
        elif variant == 3:
            lightning(draw)
    return image


def make_sheet(month: int, cards: list[Image.Image]):
    sheet = Image.new("RGBA", SHEET_SIZE, KEY)
    margin = 78
    gap = 68
    card_w, card_h = 360, 540
    y = (SHEET_SIZE[1] - card_h) // 2
    for index, card in enumerate(cards):
        x = margin + index * (card_w + gap)
        large = card.resize((card_w, card_h), Image.Resampling.LANCZOS)
        sheet.alpha_composite(large, (x, y))
    month_label = str(month).zfill(2)
    sheet.save(SOURCE / f"month-{month_label}-sheet.png")


def main():
    GENERATED.mkdir(parents=True, exist_ok=True)
    SOURCE.mkdir(parents=True, exist_ok=True)
    manifest = []

    for month, (korean_name, plant, roles) in enumerate(MONTHS, start=1):
        cards = []
        for variant, role in enumerate(roles):
            image = draw_month(month, variant)
            month_label = str(month).zfill(2)
            variant_label = str(variant + 1).zfill(2)
            image.save(GENERATED / f"month-{month_label}-{variant_label}.png")
            cards.append(image)
            manifest.append({
                "month": month,
                "variant": variant,
                "koreanName": korean_name,
                "plant": plant,
                "role": role,
                "asset": f"assets/cards/generated/month-{month_label}-{variant_label}.png",
            })
        make_sheet(month, cards)

    (GENERATED / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

