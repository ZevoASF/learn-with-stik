"""Generate images with the Gemini API (Nano Banana Pro) from a prompts file.

Usage: python scripts/gemini_image.py <prompts.json> <out_dir> [name ...]
prompts.json: {"style": "...appended to every prompt...", "aspect": "16:9", "images": {"name": "prompt", ...}}
The key is read from the GEMINI_API_KEY user environment variable (Windows registry) and never printed.
"""
import base64, json, os, sys, urllib.request, concurrent.futures as cf

MODEL = 'gemini-3-pro-image'


def api_key():
    k = os.environ.get('GEMINI_API_KEY')
    if k:
        return k
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as h:
        return winreg.QueryValueEx(h, 'GEMINI_API_KEY')[0]


def gen(name, prompt, aspect, out_dir, key):
    body = {
        'contents': [{'parts': [{'text': prompt}]}],
        'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': aspect, 'imageSize': '2K'}},
    }
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
                                 data=json.dumps(body).encode(), headers={'x-goog-api-key': key, 'Content-Type': 'application/json'})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        return f'{name} FAIL {e.code} {e.read()[:300]!r}'
    for part in d.get('candidates', [{}])[0].get('content', {}).get('parts', []):
        if 'inlineData' in part:
            path = os.path.join(out_dir, name + '.png')
            open(path, 'wb').write(base64.b64decode(part['inlineData']['data']))
            return f'{name} ok'
    return f'{name} FAIL no image: {json.dumps(d)[:300]}'


if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1], encoding='utf8'))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    only = set(sys.argv[3:])
    key = api_key()
    jobs = {n: p + ' ' + cfg.get('style', '') for n, p in cfg['images'].items() if not only or n in only}
    with cf.ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda kv: gen(kv[0], kv[1], cfg.get('aspect', '16:9'), out, key), jobs.items()):
            print(r)
