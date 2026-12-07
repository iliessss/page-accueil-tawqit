"""Génère src/app/pages/livretLinks.ts : zones cliquables du livret (sommaire, retours, liens externes).
Usage : python3 tools/build-livret-links.py <livret-smartphone.pdf> <livret-ordinateur.pdf>   (nécessite PyMuPDF)
Les images des pages, elles, viennent de pdftoppm + cwebp (public/livret-pages/<version>/NN.webp)."""
import sys, json, fitz

def annots(path):
    out = {}
    for i, pg in enumerate(fitz.open(path)):
        W, H = pg.rect.width, pg.rect.height; seen = set(); zones = []
        for l in pg.get_links():
            x0, y0, x1, y1 = l["from"]; x0, x1 = max(x0, 0), min(x1, W)
            z = {"x": round(x0 / W, 4), "y": round(y0 / H, 4), "w": round((x1 - x0) / W, 4), "h": round((y1 - y0) / H, 4)}
            if l.get("uri"): z["href"] = l["uri"]
            elif l.get("page") is not None: z["to"] = l["page"] + 1
            else: continue
            k = json.dumps(z, sort_keys=True)
            if k not in seen: seen.add(k); zones.append(z)
        if zones: out[i + 1] = zones
    return out

def sommaire_ordi(path):
    """La version ordinateur n'a pas de liens dans son sommaire (p. 2) : on les déduit des numéros de page à droite."""
    pg = fitz.open(path)[1]; W, H = pg.rect.width, pg.rect.height
    lines = []
    for b in pg.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            t = "".join(s["text"] for s in l["spans"]).strip()
            if t: lines.append((l["bbox"], t))
    titles = [(b, t) for b, t in lines if 90 < b[0] < 100 and 95 < b[1] < 500]
    nums = sorted([(b, int(t)) for b, t in lines if b[0] > 360 and t.isdigit()], key=lambda r: r[0][1])
    zones, prev = [], 95
    for b, n in nums:
        ys = [tb for tb, _ in titles if prev - 1 <= tb[1] <= b[3]]
        top, bot = min([y[1] for y in ys] + [b[1]]) - 4, max([y[3] for y in ys] + [b[3]]) + 4
        zones.append({"x": round(88 / W, 4), "y": round(top / H, 4), "w": round((382 - 88) / W, 4), "h": round((bot - top) / H, 4), "to": n})
        prev = b[3]
    return zones

tel = annots(sys.argv[1]); ordi = annots(sys.argv[2]); ordi[2] = sommaire_ordi(sys.argv[2]) + ordi.get(2, [])
ts = ("// Fichier généré par tools/build-livret-links.py — ne pas modifier à la main.\n"
      "export type Zone = { x: number; y: number; w: number; h: number; to?: number; href?: string };\n"
      "export const LIVRET_LINKS: Record<'telephone' | 'ordinateur', Record<number, Zone[]>> = "
      + json.dumps({"telephone": tel, "ordinateur": ordi}, ensure_ascii=False, indent=1) + ";\n")
open("src/app/pages/livretLinks.ts", "w").write(ts)
print({k: sum(len(v) for v in d.values()) for k, d in (("telephone", tel), ("ordinateur", ordi))})
