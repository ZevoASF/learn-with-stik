"""Assemble a Learn with Stik episode voice from several ElevenLabs parts.

Usage: python scripts/stik_assemble.py <episode.json>
episode.json:
{
  "parts": {"A": "vo/A.mp3", ...},              # relative to the json
  "order": [["A", "start", "way number one"], ["E", "money meter time", "on the money meter"], ...],
           # each item: part, from-phrase ("start" = beginning), to-phrase ("end" = end of part); the cut lands in the
           # silence before the to-phrase
  "gaps": [["A", "ready", 3.5], ...],           # insert silence after the first word matching (in that part, after its piece starts)
  "pad": 0.35,                                  # silence between pieces
  "out_audio": "../../../public/stik/money/vo.wav",
  "out_words": "../../../src/stik/money/words.json"
}
Writes words [{w, s, e, piece}] in master time, pieces [{i, part, start, end}] and gaps [{at, len}], plus <words>-env.json
(mouth envelope at 30 fps).
"""
import json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

SR = 48000
cfg_path = os.path.abspath(sys.argv[1]); here = os.path.dirname(cfg_path)
cfg = json.load(open(cfg_path, encoding='utf8'))
P = lambda f: f if os.path.isabs(f) else os.path.normpath(os.path.join(here, f))
NUMS = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10', 'eleven': '11', 'twelve': '12'}
def norm(s):
    s = re.sub(r'[^a-z0-9$%]', '', s.lower())
    return NUMS.get(s, s)


def load(f, sr):
    cmd = ['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()


# CPU: the CUDA build needs cublas64_12.dll, which this machine does not have
model = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=12)

audio, words = {}, {}
cache = os.path.join(here, 'words_cache.json')
cached = json.load(open(cache, encoding='utf8')) if os.path.exists(cache) else {}
for k, f in cfg['parts'].items():
    audio[k] = load(P(f), SR)
    if k in cached and cached[k]['file'] == f and cached[k]['n'] == len(audio[k]):
        words[k] = cached[k]['words']; continue
    segs, _ = model.transcribe(load(P(f), 16000), language='en', word_timestamps=True)
    words[k] = [{'w': w.word.strip(), 's': w.start, 'e': w.end} for s in segs for w in s.words]
    cached[k] = {'file': f, 'n': len(audio[k]), 'words': words[k]}
    json.dump(cached, open(cache, 'w', encoding='utf8'))
    print(k, len(words[k]), 'words', round(len(audio[k]) / SR, 1), 's')


def find(part, phrase, after=0.0):
    """index of the first word of phrase (sequence of tokens) starting at or after time `after`"""
    toks = [norm(t) for t in phrase.split()]
    ws = words[part]
    for i in range(len(ws)):
        if ws[i]['s'] < after - 1e-6: continue
        if all(i + j < len(ws) and norm(ws[i + j]['w']) == t for j, t in enumerate(toks)):
            return i
    raise SystemExit(f'phrase not found in {part}: {phrase!r} after {after}')


out = []; master_words = []; pieces = []; gaps_out = []
t = 0.0
pad = np.zeros(int(cfg.get('pad', 0.35) * SR), np.float32)
gaps = [list(g) + [False] for g in cfg.get('gaps', [])]
for pi, (part, a, b) in enumerate(cfg['order']):
    ws = words[part]
    if a == 'start':
        s0 = 0.0
    else:
        i = find(part, a)
        s0 = max(0.0, (ws[i - 1]['e'] + ws[i]['s']) / 2 if i > 0 else ws[i]['s'] - 0.1)
    if b == 'end':
        s1 = len(audio[part]) / SR
    else:
        j = find(part, b, s0 + 0.01)
        s1 = (ws[j - 1]['e'] + ws[j]['s']) / 2
    # gap points inside this piece
    cuts = []
    for g in gaps:
        if g[0] == part and not g[3]:
            try:
                k = find(part, g[1], s0) + len(g[1].split()) - 1
            except SystemExit:
                continue
            if ws[k]['e'] <= s1:
                cut = (ws[k]['e'] + ws[k + 1]['s']) / 2 if k + 1 < len(ws) else ws[k]['e'] + 0.15
                cuts.append((cut, g[2])); g[3] = True
    cuts.sort()
    pstart = t
    pos = s0
    for cut, glen in cuts + [(s1, 0)]:
        seg = audio[part][int(pos * SR):int(cut * SR)]
        for w in ws:
            if w['s'] >= pos - 1e-6 and w['s'] < cut:
                master_words.append({'w': w['w'], 's': round(t + w['s'] - pos, 3), 'e': round(t + w['e'] - pos, 3), 'piece': pi})
        out.append(seg); t += len(seg) / SR
        if glen:
            gaps_out.append({'at': round(t, 3), 'len': glen})
            out.append(np.zeros(int(glen * SR), np.float32)); t += glen
        pos = cut
    pieces.append({'i': pi, 'part': part, 'start': round(pstart, 3), 'end': round(t, 3), 'from': a})
    out.append(pad); t += len(pad) / SR

for g in gaps:
    if not g[3]: print('WARNING gap not placed:', g[:3])

master = np.concatenate(out)
wav = P(cfg['out_audio']); os.makedirs(os.path.dirname(wav), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', wav], input=master.tobytes(), check=True)
hop = SR // 30
rms = np.array([np.sqrt(np.mean(master[i * hop:(i + 1) * hop] ** 2)) for i in range(len(master) // hop)])
env = np.clip(rms / (np.percentile(rms[rms > 1e-4], 95) + 1e-9), 0, 1)
ow = P(cfg['out_words']); os.makedirs(os.path.dirname(ow), exist_ok=True)
json.dump({'words': master_words, 'pieces': pieces, 'gaps': gaps_out, 'duration': round(len(master) / SR, 3)}, open(ow, 'w', encoding='utf8'), ensure_ascii=False)
json.dump([round(float(x), 3) for x in env], open(ow.replace('.json', '-env.json'), 'w'))
print('total', round(len(master) / SR, 1), 's,', len(master_words), 'words,', len(pieces), 'pieces,', len(gaps_out), 'gaps')
