#!/usr/bin/env python3
"""Собирает стартовую страницу index.html в корне репозитория.

  python3 start/build.py

Маршруты — routes.json, вопросы проверки — check.json (верный ответ первый), вид — page.html.
Названия, время и модули берутся из самих курсов, поэтому после правки курса страницу нужно собрать заново.
Код возврата: 0 — готово, 1 — в маршруте или вопросе назван модуль, которого нет.
"""
import html
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
R = json.loads((HERE / "routes.json").read_text(encoding="utf-8"))
Q = json.loads((HERE / "check.json").read_text(encoding="utf-8"))
OUT = re.compile(r"^(Старт|Итог|Справочник)$")


def minutes(attrs, body, old):
    """То же время, что на карте курса: чтение 160 слов в минуту, умноженное на 4."""
    if attrs.get("data-min"):
        lo, _, hi = attrs["data-min"].partition("-")
        return [int(lo), int(hi or lo)]
    body = re.sub(r'<(script|style)\b.*?</\1>|<pre class="mermaid".*?</pre>', "", body, flags=re.S)
    words = len(html.unescape(re.sub(r"<[^>]+>", "", body)).split())
    m = math.ceil(max(3, round(words / 160)) * 4 / 5) * 5 if old else max(5, math.ceil(words / 160 * 4 / 5) * 5)
    return [m, m]


def course(folder):
    cfg = json.loads((folder / "course.json").read_text(encoding="utf-8"))
    mods = []
    for p in sorted((folder / "parts").glob("*.html")):
        for m in re.finditer(r'<section\b([^>]*\bclass="mod[^"]*"[^>]*)>(.*?)</section>', p.read_text(encoding="utf-8"), re.S):
            a = dict(re.findall(r'([\w-]+)="([^"]*)"', m[1]))
            if not OUT.match(a["data-group"]):
                mods.append([a["id"], html.unescape(a["data-title"]), minutes(a, m[2], cfg["id"] == "git-happens"), int("data-min" in a)])
    css = (folder / "engine/theme.css").read_text(encoding="utf-8")
    hero = re.search(r"--hero:(#\w+)", css)
    return cfg["id"], {"t": cfg["title"], "s": cfg["subtitle"], "h": cfg["catalog"]["time"], "f": folder.relative_to(ROOT).as_posix(),
                       "c": R["colors"].get(cfg["id"]) or hero[1], "m": mods, "memo": int((folder / "memo.pdf").exists()),
                       "n": len(mods) + 2}


def main():
    C = dict(course(p.parent) for p in sorted(ROOT.glob("*/*/course.json")))
    bad = [f"курса нет в order: {c}" for c in C if c not in R["order"]] + [f"в order лишнее: {c}" for c in R["order"] if c not in C]
    known = {c: {m[0] for m in C[c]["m"]} for c in C}
    uses = [(f"маршрут {r}", c, ms) for r, v in R["routes"].items() for c, _, ms in v["steps"]]
    uses += [("таблица бед", c, ms) for _, c, ms in R["fire"]] + [("проверка", c, x["m"]) for c in Q for x in Q[c]]
    for where, c, ms in uses:
        bad += [f"{where}: в курсе {c} нет модуля {m}" for m in ms if m not in known.get(c, ())]
    bad += [f"нет трёх вопросов: {c}" for c in C if len(Q.get(c, [])) != 3]
    for b in bad:
        print("[ОШИБКА]", b)
    if bad:
        sys.exit(1)
    fonts = "\n".join(re.findall(r"@font-face\{[^}]*\}", (ROOT / C["if-only"]["f"] / "index.html").read_text(encoding="utf-8")))
    data = json.dumps({"C": C, "O": R["order"], "R": R["routes"], "F": R["fire"], "Q": Q}, ensure_ascii=False).replace("</", "<\\/")
    page = (HERE / "page.html").read_text(encoding="utf-8").replace("/*fonts*/", fonts).replace("/*data*/", data)
    (ROOT / "index.html").write_text(page, encoding="utf-8")
    for r, v in R["routes"].items():
        lo, hi = (sum(m[2][i] for c, _, ms in v["steps"] for m in C[c]["m"] if m[0] in ms) for i in (0, 1))
        print(f"{v['name']}: курсов {len(v['steps'])}, {lo / 60:.1f}–{hi / 60:.1f} ч")
    print(f"index.html: {(ROOT / 'index.html').stat().st_size // 1024} КБ")


if __name__ == "__main__":
    main()
