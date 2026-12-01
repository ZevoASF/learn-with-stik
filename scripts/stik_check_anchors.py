"""Check that every at(piece, 'phrase'[, n]) anchor in an episode file exists in the assembled words.

Usage: python scripts/stik_check_anchors.py src/stik/money/Episode.tsx src/stik/money/words.json
Prints the anchors that would fall back to the piece start, with the words of that piece to pick a better one.
"""
import json, re, sys

NUMS = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10', 'eleven': '11', 'twelve': '12'}
def norm(s):
    s = re.sub(r'[^a-z0-9$%]', '', s.lower())
    return NUMS.get(s, s)

src = open(sys.argv[1], encoding='utf8').read()
d = json.load(open(sys.argv[2], encoding='utf8'))
words = d['words']
calls = re.findall(r"\bat\((\d+|p), ['\"]([^'\"]+)['\"](?:, (\d+))?", src)
# resolve `p` from the nearest preceding `const p = N`
missing = []
for m in re.finditer(r"""\bat\((\d+|p), (?:'([^']+)'|"([^"]+)")(?:, (\d+))?""", src):
    piece, phrase, nth = m.group(1), m.group(2) or m.group(3), int(m.group(4) or 1)
    if piece == 'p':
        prev = list(re.finditer(r'const p = (\d+)', src[:m.start()]))
        piece = prev[-1].group(1) if prev else '?'
    piece = int(piece)
    toks = [norm(t) for t in phrase.split()]
    ws = [w for w in words if w['piece'] == piece]
    c = 0
    for i in range(len(ws)):
        if all(i + j < len(ws) and norm(ws[i + j]['w']) == t for j, t in enumerate(toks)):
            c += 1
            if c == nth: break
    if c < nth:
        missing.append((piece, phrase, nth))
for piece, phrase, nth in sorted(set(missing)):
    ws = ' '.join(w['w'] for w in words if w['piece'] == piece)
    print(f'[{piece}] {phrase!r} #{nth} NOT FOUND\n    {ws[:400]}')
print(len(missing), 'missing of', len(calls))
