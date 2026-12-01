"""Compare ElevenLabs voice takes with the episode script: duration + word match (faster-whisper small).

Usage: python scripts/stik_compare_takes.py <episode_dir> A1.mp3 A2.mp3 ...  (takes live in <episode_dir>/vo/takes/, the part letter is the first character)
"""
import sys, re, json, subprocess, difflib, pathlib
import numpy as np
from faster_whisper import WhisperModel

ep = pathlib.Path(sys.argv[1])
takes = sys.argv[2:]
script = (ep / 'script.md').read_text(encoding='utf-8')
parts = {}
for p in re.split(r'^## ', script, flags=re.M):
    h = p.split('\n', 1)[0]
    if len(h) > 2 and h[0] in 'ABCDEF' and h[1] == ' ':
        body = p.split('\n', 1)[1].split('\n---')[0]
        parts[h[0]] = re.sub(r'\[[^\]]*\]', ' ', body)

def norm(t):
    t = t.lower().replace('-', ' ')
    return re.findall(r"[a-z0-9']+", t)

model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=12)
out = {}
for tk in takes:
    f = ep / 'vo' / 'takes' / tk
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', str(f), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                         capture_output=True).stdout
    audio = np.frombuffer(raw, np.float32)
    dur = len(audio) / 16000
    segs, _ = model.transcribe(audio, language='en', beam_size=1)
    text = ' '.join(s.text for s in segs)
    ref = norm(parts[tk[0]])
    hyp = norm(text)
    sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
    diffs = [(op, ' '.join(ref[a1:a2]), ' '.join(hyp[b1:b2])) for op, a1, a2, b1, b2 in sm.get_opcodes() if op != 'equal']
    out[tk] = dict(dur=round(dur, 1), ratio=round(sm.ratio(), 3), diffs=diffs, text=text)
    print(f'{tk}: {dur:6.1f}s  match {sm.ratio():.3f}  diffs {len(diffs)}', flush=True)
    for d in diffs:
        print('   ', d, flush=True)
(ep / 'vo' / 'takes' / 'compare.json').write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding='utf-8')
