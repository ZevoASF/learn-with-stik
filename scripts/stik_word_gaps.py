"""Find script words that Whisper dropped from the word timings (words_cache.json) of a Learn with Stik episode.

Usage: python scripts/stik_word_gaps.py <episode_dir>
Reads <episode_dir>/script.md (parts "## A ...", "## B ...") and <episode_dir>/words_cache.json (written by stik_assemble.py).
Prints every run of 2+ script words missing from the transcript, with the time where it should be. Re-transcribe that
window (faster-whisper medium, word_timestamps), put the words into words_cache.json and run stik_assemble.py again.
Number words vs digits ("ten" / "10") are normalised; "one hundred" vs "100" shows up as a harmless replace.
"""
import difflib, json, os, re, sys

ep = sys.argv[1]
d = json.load(open(os.path.join(ep, 'words_cache.json'), encoding='utf8'))
t = open(os.path.join(ep, 'script.md'), encoding='utf8').read()
parts = {}
for p in re.split(r'^## ', t, flags=re.M):
    h = p.split('\n', 1)[0]
    if len(h) > 2 and h[0] in 'ABCDEFGH' and h[1] == ' ':
        parts[h[0]] = re.sub(r'\[[^\]]*\]', ' ', p.split('\n', 1)[1].split('\n---')[0])
N = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10', 'eleven': '11', 'twelve': '12', 'fourteen': '14'}
def n(s):
    s = re.sub(r'[^a-z0-9]', '', s.lower())
    return N.get(s, s)
bad = 0
for k in sorted(parts):
    if k not in d:
        continue
    ref = [x for x in (n(w) for w in parts[k].replace('-', ' ').split()) if x]
    ws = d[k]['words']
    hyp = [n(w['w']) for w in ws]
    sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
    for op, a1, a2, b1, b2 in sm.get_opcodes():
        if op in ('delete', 'replace') and a2 - a1 >= 2 and (op == 'delete' or a2 - a1 > (b2 - b1) + 1):
            near = ws[b1 - 1]['e'] if b1 > 0 else 0.0
            print(f'{k} {op}: "{" ".join(ref[a1:a2])}" | heard "{" ".join(hyp[b1:b2])}" | near {near:.2f} s')
            bad += 1
print('suspicious runs:', bad)
