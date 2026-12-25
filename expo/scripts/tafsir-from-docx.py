#!/usr/bin/env python3
"""Turns the publisher's Word file into the app's text, word for word.

  python3 scripts/tafsir-from-docx.py <file.docx> <surah id> [--intro]

Writes lib/tafsir/<surah id>.json: the surah's tafsir from its title to the end, with bold, italic, Arabic,
alignment, the paragraph each ayah starts at, and the footnotes in order. With --intro it also writes
lib/tafsir/intro.json, the author's foreword that comes before the first surah.
Only blank paragraphs, tabs and repeated spaces are dropped; no word is changed.
"""
import json, re, sys, zipfile
from lxml import etree

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
q = lambda t: "{%s}%s" % (W, t)
AR = "\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF"
AR_RUN = re.compile("[%s]+(?:[ \u00a0]+[%s]+)*" % (AR, AR))
BN_DIGITS = "০১২৩৪৫৬৭৮৯"


def on(rp, tag):
    el = rp.find(q(tag)) if rp is not None else None
    return el is not None and el.get(q("val")) not in ("0", "false")


def spans_of(p):
    """A paragraph as spans: {t, b?, i?, ar?} for text and {n} for a footnote mark."""
    out = []

    def add(text, b, i):
        at = 0
        for m in list(AR_RUN.finditer(text)) + [None]:
            plain = text[at : m.start() if m else len(text)]
            if plain:
                push({"t": plain, **({"b": 1} if b else {}), **({"i": 1} if i else {})})
            if m:
                push({"t": m.group(0), "ar": 1})
                at = m.end()

    def push(span):
        last = out[-1] if out else None
        if last and "t" in last and {k: v for k, v in last.items() if k != "t"} == {k: v for k, v in span.items() if k != "t"}:
            last["t"] += span["t"]
        elif last and last.get("ar") and "t" in span and not span.get("ar") and span["t"].strip() == "" and "\n" not in span["t"]:
            last["t"] += span["t"]  # a space between two Arabic words stays with them
        else:
            out.append(span)

    for r in p.iter(q("r")):
        rp = r.find(q("rPr"))
        b, i = on(rp, "b") or on(rp, "bCs"), on(rp, "i") or on(rp, "iCs")
        for ch in r:
            if ch.tag == q("t"):
                add((ch.text or "").replace("\uf02a", "*"), b, i)
            elif ch.tag in (q("br"), q("cr")):
                add("\n", b, i)
            elif ch.tag == q("tab"):
                add(" ", b, i)
            elif ch.tag == q("footnoteReference"):
                out.append({"n": int(ch.get(q("id")))})
    # tidy the spacing only
    merged = []
    for s in out:
        if "t" in s:
            s["t"] = re.sub(r"[ \u00a0]{2,}", " ", s["t"])
            if merged and "t" in merged[-1] and {k: v for k, v in merged[-1].items() if k != "t"} == {k: v for k, v in s.items() if k != "t"}:
                merged[-1]["t"] = re.sub(r" {2,}", " ", merged[-1]["t"] + s["t"])
                continue
        merged.append(s)
    while merged and "t" in merged[0] and not merged[0]["t"].lstrip():
        merged.pop(0)
    while merged and "t" in merged[-1] and not merged[-1]["t"].rstrip():
        merged.pop()
    if merged and "t" in merged[0]:
        merged[0]["t"] = merged[0]["t"].lstrip()
    if merged and "t" in merged[-1]:
        merged[-1]["t"] = merged[-1]["t"].rstrip()
    return merged


def text_of(spans):
    return "".join(s.get("t", "") for s in spans)


def block_of(p):
    spans = spans_of(p)
    if not text_of(spans).strip():
        return None
    pp = p.find(q("pPr"))
    jc = pp.find(q("jc")).get(q("val")) if pp is not None and pp.find(q("jc")) is not None else None
    texts = [s for s in spans if "t" in s and s["t"].strip()]
    block = {"s": spans}
    if all(s.get("ar") for s in texts):
        block["k"] = "ar"  # a paragraph of Arabic only
    elif all(s.get("b") for s in texts) and len(text_of(spans)) <= 45 and not any("n" in s for s in spans):
        block["k"] = "h"
    if jc == "center":
        block["a"] = "c"
    elif jc == "right":
        block["a"] = "r"
    return block


def main():
    path, surah = sys.argv[1], int(sys.argv[2])
    z = zipfile.ZipFile(path)
    body = etree.fromstring(z.read("word/document.xml")).find(q("body"))
    paras = [el for el in body if el.tag == q("p")]  # tables repeat the ayahs the reading screen already shows
    blocks = [(b, i) for i, b in enumerate(map(block_of, paras)) if b]
    start = next(n for n, (b, _) in enumerate(blocks) if b.get("a") == "c" and re.match(r"সূরা \S+ ?\S* \(.+\)$", text_of(b["s"])))

    body_blocks = [b for b, _ in blocks[start:]]
    # where each ayah's tafsir begins: 0 is what comes before ayah 1 (the opening)
    marked, expect = False, 1
    for n, b in enumerate(body_blocks):
        t = text_of(b["s"])
        if not marked and b.get("k") == "h" and t.startswith("তাফসীর"):
            body_blocks[n + 1]["y"] = 0
            marked = True
            continue
        m = re.match(r"\(([০-৯]+)\) ?[%s]" % AR, t)
        if marked and m and b["s"][0].get("b"):
            number = int("".join(str(BN_DIGITS.index(d)) for d in m.group(1)))
            assert number == expect, (number, expect)
            b["y"] = number
            expect += 1

    notes_xml = etree.fromstring(z.read("word/footnotes.xml"))
    by_id = {}
    for f in notes_xml.findall(q("footnote")):
        spans = [s for p in f.iter(q("p")) for s in spans_of(p)]
        if spans and "t" in spans[0]:
            spans[0]["t"] = re.sub(r"^\.\s*", "", spans[0]["t"])
        by_id[int(f.get(q("id")))] = [s for s in spans if s.get("t", "x")]
    # number the footnotes in the order they are met, as the book does
    order = [s["n"] for b, _ in blocks for s in b["s"] if "n" in s]
    number = {fid: k + 1 for k, fid in enumerate(order)}
    used = []
    for b in body_blocks:
        for s in b["s"]:
            if "n" in s:
                used.append(by_id[s["n"]])
                s["n"] = number[s["n"]]
    first = min((s["n"] for b in body_blocks for s in b["s"] if "n" in s), default=1)
    out = {"blocks": body_blocks, "notes": used, "firstNote": first}
    json.dump(out, open("lib/tafsir/%d.json" % surah, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print("surah", surah, "blocks", len(body_blocks), "notes", len(used), "ayahs", expect - 1)

    if "--intro" in sys.argv:
        head = next(n for n, (b, _) in enumerate(blocks) if text_of(b["s"]) == "ভূমিকা")
        while head > 0 and blocks[head - 1][0].get("k") == "ar" or blocks[head - 1][0]["s"][0].get("ar"):
            head -= 1
        intro = [b for b, _ in blocks[head:start]]
        assert not any("n" in s for b in intro for s in b["s"])
        json.dump({"blocks": intro, "notes": [], "firstNote": 1}, open("lib/tafsir/intro.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
        print("intro blocks", len(intro))


main()
