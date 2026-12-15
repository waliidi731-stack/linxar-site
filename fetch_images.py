#!/usr/bin/env python3
"""Download free-licensed desktop screenshots from Wikimedia Commons into images/<slug>/
and record their credits in images/credits.json.
Run on a computer with internet access:   python3 fetch_images.py   then   python3 build.py"""
import json, os, re, time, urllib.parse, urllib.request
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "LINIXAR-site/1.0 (static Linux guide; personal project)"}
PER_DISTRO = 2
EXT = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
norm = lambda x: re.sub(r"\W", "", x.lower())
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r: return r.read()
_src = open("build.py", encoding="utf-8").read()
distros = re.findall(r'D\("([^"]+)","([^"]+)"', _src) + re.findall(r'^([a-z0-9-]+)\|([^|]+)\|\d{4}\|', _src, re.M)
cr_path = "images/credits.json"
credits = json.load(open(cr_path)) if os.path.exists(cr_path) else {}
for slug, name in distros:
    folder = f"images/{slug}"
    if os.path.isdir(folder) and any(f.startswith("screenshot-") for f in os.listdir(folder)):
        print("skip (already has screenshots):", name); continue
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{name} desktop screenshot",
        "gsrnamespace": 6, "gsrlimit": 15, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1280})
    try:
        pages = json.loads(get(f"{API}?{q}")).get("query", {}).get("pages", {})
    except Exception as e:
        print("search failed:", name, e); continue
    found = 0
    for p in sorted(pages.values(), key=lambda p: p.get("index", 99)):
        if found >= PER_DISTRO: break
        title = p["title"]; low = title.lower(); info = (p.get("imageinfo") or [{}])[0]
        if norm(name) not in norm(title) or any(w in low for w in ("logo", "icon", "wallpaper", "diagram")): continue
        if info.get("mime") not in EXT or info.get("width", 0) < 1000: continue
        meta = info.get("extmetadata", {})
        strip = lambda k: re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", "")).strip()
        found += 1; fname = f"screenshot-{found}.{EXT[info['mime']]}"
        os.makedirs(folder, exist_ok=True)
        try: open(f"{folder}/{fname}", "wb").write(get(info.get("thumburl") or info["url"]))
        except Exception as e: print("download failed:", title, e); found -= 1; continue
        credits.setdefault(slug, {})[fname] = {"title": title, "artist": strip("Artist") or "Unknown", "license": strip("LicenseShortName") or "see page", "page": info.get("descriptionurl", "")}
        print("saved", name, fname, "<-", title); time.sleep(1)
    if not found: print("no suitable screenshot found:", name)
    time.sleep(1)
os.makedirs("images", exist_ok=True)
json.dump(credits, open(cr_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("done. Now run: python3 build.py")
