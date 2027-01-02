"""python pack.py "Head book.pdf" "Neck book.pdf"  ->  ../../Hams-Neck.books

Reads the text of the books page by page and cuts it into short passages for the chat of the app.
The result is uploaded from the owner's page (/stats). It holds the text of the books, so it never goes into the repository.
A title can be given after the file: "Head book.pdf=Anatomy of the Head". Pages without text (scans) are listed at the end.
"""
import collections, gzip, json, pathlib, re, sys

import fitz  # pip install pymupdf

OUT = pathlib.Path(__file__).resolve().parents[2] / "Hams-Neck.books"
SIZE, LAP = 1100, 160  # letters in a passage, and how much of it is said again in the next one
LIGATURES = str.maketrans({"ﬁ": "fi", "ﬂ": "fl", "ﬀ": "ff", "ﬃ": "ffi", "ﬄ": "ffl", "\u00ad": "", "\u00a0": " "})


def clean(text):
    words = re.sub(r"(\w)-\n(\w)", r"\1\2", text.translate(LIGATURES))
    return re.sub(r"\s+", " ", words).strip()


def tables_of(page):
    """Each row of a table as one line, every cell with the heading of its column: 'Omohyoid. INNERVATION: Ansa cervicalis; ...'"""
    areas, lines = [], []
    for table in page.find_tables().tables:
        rows = [[clean(c or "") for c in r] for r in table.extract()]
        if table.col_count < 2 or len(rows) < 2 or len(page.get_text(clip=table.bbox).strip()) < 40:
            continue
        areas.append(table.bbox)
        heads = rows[0] if all(rows[0]) and max(map(len, rows[0])) < 60 else [""] * table.col_count
        for r in rows[1:] if any(heads) else rows:
            rest = "; ".join(f"{h}: {c}" if h else c for h, c in zip(heads[1:], r[1:]) if c)
            lines.append(f"{r[0]}. {rest}".strip(". ") if rest else r[0])
    return areas, [x for x in lines if x]


def lines_of(page):
    areas, rows = tables_of(page)
    blocks = page.get_text("blocks", sort=True)
    middle = page.rect.width / 2
    inside = lambda b: any(a[0] - 2 <= (b[0] + b[2]) / 2 <= a[2] + 2 and a[1] - 2 <= (b[1] + b[3]) / 2 <= a[3] + 2 for a in areas)
    text = [b for b in blocks if b[6] == 0 and b[4].strip() and not inside(b)]
    # two columns: the left one is read first. Headings as wide as the page keep their place
    wide = [b for b in text if b[0] < middle * 0.9 and b[2] > middle * 1.1]
    left, right = [b for b in text if b[2] <= middle * 1.1 and b not in wide], [b for b in text if b[0] >= middle * 0.9]
    if len(left) > 1 and len(right) > 1 and len(wide) <= len(text) / 3 and sum(len(b[4]) for b in left + right) > 900:
        edges = sorted(b[1] for b in wide) + [1e9]
        text = sorted(text, key=lambda b: (sum(b[1] >= e for e in edges), b not in wide, b in right, b[1]))
    return [x for x in map(clean, (b[4] for b in text)) if x] + rows


def repeated(pages):
    """Lines that come back on many pages (running titles, the address of a site) say nothing."""
    seen = collections.Counter(x for p in pages for x in set(p))
    return {x for x, n in seen.items() if n > max(4, len(pages) * 0.2)}


def numbers(pages):
    """The number printed on each page. It usually differs from the place in the file by a fixed amount."""
    plates = [next((m[1] for x in p if (m := re.search(r"\bPlate (BP ?\d+|\d+)$", x))), None) for p in pages]
    if sum(x is not None for x in plates) > len(pages) * 0.5:
        return [f"Plate {x}" if x else f"page {i + 1} of the file" for i, x in enumerate(plates)]
    shift = collections.Counter()
    for i, p in enumerate(pages):
        for x in {y for y in p[:2] + p[-2:] if re.fullmatch(r"\d{1,4}", y)}:
            shift[int(x) - i] += 1
    best = shift.most_common(1)
    if best and best[0][1] >= max(5, len(pages) * 0.25):
        return [f"p. {i + best[0][0]}" if i + best[0][0] > 0 else f"page {i + 1} of the file" for i in range(len(pages))]
    return [f"page {i + 1} of the file" for i in range(len(pages))]


def cut(text):
    while len(text) > SIZE:
        # a new line is the best place to cut (a row of a table stays whole), then the end of a sentence
        stop = next((x + 1 for s in ("\n", ". ", "; ", " ") if (x := text.rfind(s, SIZE // 2, SIZE)) > 0), SIZE)
        yield text[:stop].strip()
        start = stop if text[stop - 1] == "\n" else text.find(" ", max(0, stop - LAP))
        text = text[start if 0 <= start < stop else stop:].strip()
    if len(text) > 30:
        yield text


def main(args):
    books, passages = [], []
    for n, arg in enumerate(args):
        name, _, title = arg.partition("=")
        doc = fitz.open(name)
        pages = [lines_of(p) for p in doc]
        labels = numbers(pages)
        drop = repeated(pages)
        title = title or re.sub(r"\s*\(\d+\)$", "", pathlib.Path(name).stem)
        books.append({"t": title})
        empty = []
        for i, p in enumerate(pages):
            body = "\n".join(x for x in p if x not in drop and not re.fullmatch(r"\d{1,4}", x))
            if len(body) < 40:
                empty.append(i + 1)
            passages += [[n, labels[i], x] for x in cut(body)]
        print(f"{title}: {len(pages)} pages, the last one is '{labels[-1]}', {sum(x[0] == n for x in passages)} passages")
        if empty:
            print("  pages without text (pictures or scans):", ", ".join(map(str, empty[:60])), "..." if len(empty) > 60 else "")
    OUT.write_bytes(gzip.compress(json.dumps({"v": 1, "books": books, "passages": passages}, ensure_ascii=False).encode()))
    print(f"{OUT}  {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1:]) if len(sys.argv) > 1 else print(__doc__)
