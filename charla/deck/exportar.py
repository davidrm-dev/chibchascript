# Exporta las diapositivas del deck (project/) a PNG y PDF, usando las imágenes locales de charla/img.
# Uso: python3 charla/deck/exportar.py   (requiere Google Chrome instalado)
import hashlib, json, os, re, subprocess, sys, tempfile
R = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(R, "..", ".."))
P = os.path.join(R, "project"); IMG = os.path.join(REPO, "charla", "img")
OUT = os.path.join(REPO, "recursos", "diapositivas")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# blob id -> sha256 (de las imágenes subidas al deck en claude.ai)
BLOBS = json.load(open(os.path.join(R, "blobs.json")))
sha = {}
for f in os.listdir(IMG):
    p = os.path.join(IMG, f)
    if os.path.isfile(p): sha[hashlib.sha256(open(p, "rb").read()).hexdigest()] = p
deck = json.load(open(os.path.join(P, "deck.json"))); css = open(os.path.join(P, "deck.css")).read()
fonts = "".join(f'<link rel="stylesheet" href="{v["href"]}">' for v in deck.get("faces", {}).values())
def local(m):
    p = sha.get(BLOBS.get(m.group(1), ""))
    if not p: print("falta imagen para blob", m.group(1), file=sys.stderr); return ""
    return "file://" + p
slides = []
for sid in deck["order"]:
    h = open(os.path.join(P, "slides", sid + ".html")).read()
    h = re.sub(r"<aside>.*?</aside>", "", h, flags=re.S)
    h = re.sub(r"/_blob/([0-9a-f]{32})", local, h)
    slides.append((sid, h))
base = ('<!doctype html><meta charset="utf-8">' + fonts +
        '<style>*{box-sizing:border-box}html,body{margin:0}section{position:relative;width:1920px;height:1080px;overflow:hidden}'
        'section *{animation:none!important;transition:none!important}.fragment{opacity:1!important;transform:none!important}'
        '@page{size:1920px 1080px;margin:0}section{break-after:page}' + css + '</style>')
tmp = tempfile.mkdtemp()
os.makedirs(os.path.join(OUT, "png"), exist_ok=True)
for i, (sid, h) in enumerate(slides, 1):
    f = os.path.join(tmp, f"{sid}.html"); open(f, "w").write(base + h)
    png = os.path.join(OUT, "png", f"{i:02d}-{sid}.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--hide-scrollbars",
                    "--window-size=1920,1080", "--virtual-time-budget=5000", f"--screenshot={png}", "file://" + f],
                   stderr=subprocess.DEVNULL, check=True)
allf = os.path.join(tmp, "todas.html"); open(allf, "w").write(base + "".join(h for _, h in slides))
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer",
                "--virtual-time-budget=8000", f"--print-to-pdf={os.path.join(OUT, 'ChibchaScript-charla.pdf')}", "file://" + allf],
               stderr=subprocess.DEVNULL, check=True)
json.dump([{"n": i, "id": sid, "png": f"png/{i:02d}-{sid}.png"} for i, (sid, _) in enumerate(slides, 1)],
          open(os.path.join(OUT, "diapositivas.json"), "w"), indent=1)
print(len(slides), "diapositivas exportadas en", OUT)
