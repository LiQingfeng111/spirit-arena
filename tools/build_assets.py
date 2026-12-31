#!/usr/bin/env python3
"""Copy curated, audited assets from spirit-beasts and generate creature data."""
from __future__ import annotations
import json, shutil
from pathlib import Path

WS = Path(r"E:/桌面/游戏")
SRC = WS / "spirit-beasts"
DST = WS / "spirit-arena"
PUB = DST / "public/assets"
DATA = DST / "src/data"

# (dex_id, rarity, role)
ROSTER = [
    ("1", "R", "辅助"), ("4", "R", "强攻"), ("7", "R", "防御"), ("25", "R", "敏攻"),
    ("37", "R", "辅助"), ("63", "R", "辅助"), ("66", "R", "强攻"), ("69", "R", "控制"),
    ("79", "R", "防御"), ("81", "R", "控制"), ("92", "R", "敏攻"), ("95", "R", "防御"),
    ("120", "R", "控制"), ("133", "R", "辅助"),
    ("26", "SR", "敏攻"), ("38", "SR", "控制"), ("59", "SR", "强攻"), ("65", "SR", "强攻"),
    ("68", "SR", "强攻"), ("124", "SR", "控制"), ("121", "SR", "敏攻"), ("130", "SR", "强攻"),
    ("131", "SR", "防御"), ("134", "SR", "治疗"), ("135", "SR", "敏攻"), ("136", "SR", "强攻"),
    ("196", "SR", "辅助"), ("197", "SR", "防御"), ("282", "SR", "辅助"), ("448", "SR", "强攻"),
    ("658", "SR", "敏攻"), ("700", "SR", "治疗"),
    ("3", "SSR", "治疗"), ("6", "SSR", "强攻"), ("9", "SSR", "防御"), ("94", "SSR", "控制"),
    ("143", "SSR", "防御"), ("144", "SSR", "控制"), ("145", "SSR", "强攻"), ("146", "SSR", "强攻"),
    ("149", "SSR", "强攻"), ("248", "SSR", "强攻"), ("249", "SSR", "防御"), ("250", "SSR", "治疗"),
    ("373", "SSR", "强攻"), ("376", "SSR", "强攻"),
    ("150", "UR", "强攻"), ("382", "UR", "强攻"), ("383", "UR", "强攻"), ("384", "UR", "强攻"),
]

FACTION_MAP = {
    "火": "火", "水": "水", "草": "草", "电": "雷", "冰": "冰",
    "超能力": "星灵", "妖精": "星灵", "一般": "星灵", "光": "星灵",
    "幽灵": "暗影", "恶": "暗影", "毒": "暗影",
    "龙": "龙武", "格斗": "龙武", "飞行": "龙武", "岩石": "龙武", "钢": "龙武", "地面": "龙武",
}
BASIC_NAMES = {"火": "炎刃", "水": "水炮", "草": "藤鞭", "雷": "电光", "冰": "冰棱", "星灵": "星芒", "暗影": "暗袭", "龙武": "龙爪"}
ACTIVE_NAMES = {
    "强攻": "破军魂技", "敏攻": "瞬影连击", "控制": "魂力禁锢",
    "辅助": "魂力共鸣", "防御": "玄甲护体", "治疗": "生命绽放",
}
ULTIMATE_OVERRIDES = {
    "150": "念力崩界", "382": "大地终焉", "383": "沧海怒涛", "384": "苍穹裂斩",
    "6": "炽焰焚天", "9": "重水壁垒", "94": "暗夜蚀魂", "149": "龙神降临",
    "248": "崩岩灭世", "250": "不死圣焰", "383": "沧海怒涛",
}


def main():
    monsters = json.loads((SRC / "data/monsters.json").read_text(encoding="utf-8"))["monsters"]
    by_sid = {str(v["sprite_id"]): v for v in monsters.values()}
    # blacklist of confirmed UI-page screenshots
    bad = set()
    for report in (WS / ".tmp-inspect/strict_audit.json", WS / ".tmp-inspect/extra_suspects.json"):
        if report.exists():
            for x in json.loads(report.read_text(encoding="utf-8")):
                if x["hlines"] + x["vlines"] >= 6 or x["path"].startswith("sprites/pokemon/front/"):
                    bad.add(x["path"].replace("\\", "/"))

    out = []
    for sid, rarity, role in ROSTER:
        v = by_sid.get(sid)
        assert v, f"missing monster data {sid}"
        art = SRC / f"assets/sprites/pokemon/art/{sid}.png"
        icon = SRC / f"assets/sprites/pokemon/icon/{sid}.png"
        assert art.exists() and icon.exists(), f"missing art {sid}"
        assert f"sprites/pokemon/art/{sid}.png" not in bad, f"blacklisted art {sid}"
        shutil.copy2(art, PUB / "monsters" / f"{sid}.png")
        shutil.copy2(icon, PUB / "icons" / f"{sid}.png")
        ts = v["types"]
        if "冰" in ts:
            faction = "冰"
        elif "幽灵" in ts or "恶" in ts:
            faction = "暗影"
        elif "龙" in ts or "格斗" in ts:
            faction = "龙武"
        elif "电" in ts:
            faction = "雷"
        else:
            faction = FACTION_MAP.get(ts[0], "龙武")
        desc = v.get("desc", "")
        ascii_letters = sum(1 for ch in desc if ch.isascii() and ch.isalpha())
        if not desc or ascii_letters > max(12, len(desc) * 0.25):
            desc = f"司掌{faction}系魂力的灵兽，{role}定位，在魂域战斗中拥有独特魂技。"
        base = v["base"]
        # scale official base stats into RPG numbers
        atk = int(base["atk"] * 8 + 45)
        spa = int(base["spa"] * 8 + 45)
        out.append({
            "id": sid,
            "name": v["name"],
            "nameEn": v["name_en"],
            "types": v["types"],
            "faction": faction,
            "rarity": rarity,
            "role": role,
            "desc": desc,
            "color": v.get("color", [160, 160, 160]),
            "legendary": bool(v.get("legendary")),
            "base": {
                "hp": int(base["hp"] * 20 + 320),
                "atk": max(atk, spa),
                "def": int(base["def"] * 7 + 35),
                "spd": int(base["spe"] * 2 + 58),
            },
            "skills": {
                "basic": f"{BASIC_NAMES[faction]}·{v['name']}",
                "active": ACTIVE_NAMES[role],
                "ultimate": ULTIMATE_OVERRIDES.get(sid, f"武魂真身·{v['name']}"),
            },
            "art": f"/assets/monsters/{sid}.png",
            "icon": f"/assets/icons/{sid}.png",
        })

    for name in ("battle_bg_0", "battle_bg_1", "battle_bg_2", "battle_bg_forest", "battle_bg_ice", "battle_bg_sand"):
        shutil.copy2(SRC / f"assets/graphics/{name}.png", PUB / "bg" / f"{name}.png")
    for name in ("battle.ogg", "overworld.ogg", "fire.wav", "ice.mp3", "splash.wav", "scratch.mp3", "explosion.wav", "notice.wav", "green.wav", "evolution.mp3"):
        shutil.copy2(SRC / f"assets/audio/{name}", PUB / "audio" / name)
    for name in ("dogicapixelbold.otf", "PixeloidSans.ttf"):
        shutil.copy2(SRC / f"assets/third_party/scarloxy/fonts/{name}", PUB / "fonts" / name)

    DATA.mkdir(parents=True, exist_ok=True)
    (DATA / "creatures.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("creatures", len(out), "assets copied to", PUB)
    from collections import Counter
    print("rarity", Counter(c["rarity"] for c in out))
    print("faction", Counter(c["faction"] for c in out))
    print("role", Counter(c["role"] for c in out))


if __name__ == "__main__":
    main()
