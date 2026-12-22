"""Generates js/elements-data.js from data/elements.csv.  Run:  python build.py"""
import csv, json, pathlib, sys
root = pathlib.Path(__file__).parent
rows = [r for r in csv.reader((root / "data" / "elements.csv").read_text(encoding="utf-8").splitlines()) if r]
if len(rows) != 118:
    sys.exit(f"Expected 118 elements, found {len(rows)}")
symbols = [r[1] for r in rows]
if len(set(symbols)) != 118:
    sys.exit("Duplicate element symbols")
data = [[r[0], r[1], float(r[2])] for r in rows]
out = ('"use strict";\n/* The 118 elements: [name, symbol, standard atomic weight]. Generated from data/elements.csv by build.py. The atomic number is the position + 1. */\n'
       "const ELEMENT_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n")
(root / "js" / "elements-data.js").write_text(out, encoding="utf-8")
print(f"{len(data)} elements written")
