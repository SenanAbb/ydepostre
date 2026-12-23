"""
Genera las imágenes de la vista previa de cada recetario a partir de sus PDF (que NO se publican nunca):
  public/recetarios/<slug>/cover.webp      portada
  public/recetarios/<slug>/hero.webp       ilustración principal (la mayor de la primera página de receta)
  public/recetarios/<slug>/p01.webp …      páginas de MUESTRA, nítidas (SAMPLE_PAGES primeras)
  public/recetarios/<slug>/p03.webp …      resto: miniaturas ya DESENFOCADAS y diminutas (ilegibles), no el original
  src/lib/recetarios.generated.json        manifiesto (tamaños, nº de páginas, peso del PDF, blur de carga)

Las páginas bloqueadas se desenfocan aquí, al generar, y nunca con CSS: si no, el contenido de pago sería visible
desde el inspector. En producción esto lo hará el servidor al publicar un recetario desde el admin.

Uso (necesita pymupdf y pillow; no son dependencias de la web):
  python3 -m venv /tmp/pdfenv && /tmp/pdfenv/bin/pip install pymupdf pillow
  /tmp/pdfenv/bin/python scripts/recetarios-assets.py [carpeta-con-los-pdf]   # por defecto ../recetarios
"""
import base64, glob, io, json, os, sys
import pymupdf
from PIL import Image, ImageFilter

SAMPLE_PAGES = 2          # portada + carta de la pastelera: no enseñan ninguna receta
CLEAR_W, LOCKED_W, COVER_W, HERO_W = 720, 96, 640, 1200
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(ROOT), "recetarios")
# palabra clave del nombre del PDF -> slug
# Ilustración principal: por defecto la mayor de la 3.ª página; aquí, si no es la adecuada (xref de la imagen en el PDF).
HERO_XREF = {"quesillos": 496}
SLUGS = {"QUESILLO": "quesillos", "PAN DE": "pan-de-jamon", "postre": "cheesecakes"}


def webp(im, path, q=80):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "webp", quality=q, method=6)


def render(page, width):
    pm = page.get_pixmap(matrix=pymupdf.Matrix(width / page.rect.width, width / page.rect.width), alpha=False)
    return Image.open(io.BytesIO(pm.tobytes("png"))).convert("RGB")


def blur_url(im):
    t = im.copy(); t.thumbnail((12, 12))
    b = io.BytesIO(); t.save(b, "webp", quality=40)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


def biggest_image(doc, page, xref_override=None):
    if xref_override:
        return Image.open(io.BytesIO(doc.extract_image(xref_override)["image"])).convert("RGB")
    best, area = None, 0
    for xref, *_ in page.get_images(full=True):
        info = doc.extract_image(xref)
        a = info["width"] * info["height"]
        if a > area:
            best, area = info, a
    return Image.open(io.BytesIO(best["image"])).convert("RGB")


manifest = {}
for pdf in sorted(glob.glob(os.path.join(SRC, "*.pdf"))):
    name = os.path.basename(pdf)
    slug = next((s for k, s in SLUGS.items() if k.lower() in name.lower()), None)
    if not slug:
        print("Sin slug para", name); continue
    doc = pymupdf.open(pdf)
    out = os.path.join(ROOT, "public", "recetarios", slug)
    pub = f"/recetarios/{slug}"

    cover = render(doc[0], COVER_W); webp(cover, f"{out}/cover.webp")
    hero = biggest_image(doc, doc[2], HERO_XREF.get(slug))
    hero.thumbnail((HERO_W, HERO_W)); webp(hero, f"{out}/hero.webp", 82)

    pages = []
    for i, page in enumerate(doc):
        n = f"p{i + 1:02d}"
        locked = i >= SAMPLE_PAGES
        if locked:
            im = render(page, LOCKED_W).filter(ImageFilter.GaussianBlur(2.2))
            webp(im, f"{out}/{n}.webp", 55)
        else:
            im = render(page, CLEAR_W); webp(im, f"{out}/{n}.webp", 78)
        pages.append({"src": f"{pub}/{n}.webp", "width": im.width, "height": im.height, "locked": locked})

    manifest[slug] = {
        "cover": {"src": f"{pub}/cover.webp", "width": cover.width, "height": cover.height, "blurDataURL": blur_url(cover)},
        "hero": {"src": f"{pub}/hero.webp", "width": hero.width, "height": hero.height, "blurDataURL": blur_url(hero)},
        "pages": pages,
        "pdfMB": round(os.path.getsize(pdf) / 1e6, 1),
    }
    print(slug, len(pages), "páginas,", manifest[slug]["pdfMB"], "MB")

with open(os.path.join(ROOT, "src", "lib", "recetarios.generated.json"), "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)
