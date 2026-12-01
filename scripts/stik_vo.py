"""Word timings for a Learn with Stik voice take.

Usage: python scripts/stik_vo.py <take.mp3> <out_words.json> [<public_audio_out.mp3>]
Writes [{w, s, e}] (seconds) from faster-whisper (English, word timestamps), plus a loudness envelope
per frame (30 fps) next to the json (<name>-env.json) that drives Stik's mouth.
"""
import json, subprocess, sys, shutil
import numpy as np
from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]
pub = sys.argv[3] if len(sys.argv) > 3 else None


def load(f, sr):
    cmd = ['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()


a16 = load(src, 16000)
m = WhisperModel('medium', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a16, language='en', word_timestamps=True, vad_filter=False)
words = []
for s in segs:
    for w in s.words:
        words.append({'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)})
json.dump(words, open(out, 'w', encoding='utf8'), ensure_ascii=False)

# mouth envelope: RMS per 1/30 s, normalised to 0..1
a = load(src, 48000)
hop = 48000 // 30
n = len(a) // hop
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
env = np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1)
json.dump([round(float(x), 3) for x in env], open(out.replace('.json', '-env.json'), 'w'))
if pub:
    shutil.copy(src, pub)
print(len(words), 'words,', round(len(a) / 48000, 2), 's')
print(' '.join(f"{w['w']}@{w['s']}" for w in words))
