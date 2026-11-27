"""Copy curated Instagram images into public/assets and write public/assets/asset-manifest.json.

Selection is by Instagram shortcode (stable). Sources: research/raw/media/<profile>/<shortcode>.jpg
(downloaded by scripts/instagram/download_from_export.py). Images are re-encoded to max 1600px JPEG q82.
Run:  python -I scripts/asset-processing/select_assets.py
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "research" / "raw"
PUB = ROOT / "public" / "assets"
PERMISSION = "Brand-owned Instagram content supplied by project owner — confirm client sign-off before public launch"

# (shortcode, folder, filename, subject, section, description)
SELECTION = [
    # — Matka Pulao (hero dish) —
    ("DCy3OYXyqJk", "food", "matka-pulao-lid-lift.jpg", "Matka Pulao", "matka", "Hand lifting the clay lid off a steaming Matka Pulao (egg, fried onion) on a wooden slab"),
    ("DH_AZkHhgLO", "food", "matka-pulao-cashew.jpg", "Matka Pulao", "matka", "Matka Pulao with cashews and fried onion in a dark clay pot, lid ajar"),
    ("DCg0Zgeh-5E", "food", "matka-pulao-steam.jpg", "Matka Pulao", "matka", "Steam rising from an opened Matka Pulao (vertical Reel cover)"),
    ("DBBi5QSBMir", "food", "clay-and-stone-spread.jpg", "Matka Pulaos & Kalchatti curries", "matka", "Wide spread of Matka Pulaos and curries in clay and stone pots"),
    ("DBGs1znyEbl", "food", "kalchatti-curry.jpg", "Kalchatti Curry", "craft", "Kalchatti (soapstone) curry — brand card text: excellent heat retention, slow even cooking"),
    ("DAnvh-Ssc4D", "brand", "paddhathi-pots.jpg", "Clay & stone pots (పద్ధతి)", "craft", "Clay and stone cookware with Telugu letter board — 'paddhathi' (method)"),
    # — Grill & starters —
    ("DHqaCw3Pr4B", "food", "kodi-karam-chips.jpg", "Kodi Karam Chips", "menu", "Kodi Karam Chips on a banana leaf"),
    ("DJbtBu_BUaz", "food", "kadapa-kodi-wings.jpg", "Kadapa Kodi Wings", "menu", "Kadapa Kodi Wings"),
    ("DTo4AHoCHqE", "food", "village-style-prawns-kebab.jpg", "Village Style Prawns Kebab", "menu", "Prawns kebab on a charcoal grill box"),
    ("DGalZeOsnON", "food", "bharwani-paneer.jpg", "Bharwani Paneer", "menu", "Bharwani Paneer on the grill"),
    ("DC4AfggSFms", "food", "mokka-jonna-garelu.jpg", "Mokka Jonna Garelu", "menu", "Corn garelu on banana leaf"),
    ("DR69X7aDHgY", "food", "karivepaku-mushroom.jpg", "Karivepaku Mushroom", "menu", "Curry-leaf mushroom"),
    ("DEC0hEEyIKO", "food", "tawa-kothimeera-chepa.jpg", "Tawa Kothimeera Chepa", "menu", "Coriander tawa fish"),
    # — Pulaos & biryanis —
    ("DJT-p3rNKWi", "food", "palle-natukodi-pulao.jpg", "Palle Natukodi Fry Piece Pulao", "menu", "Natukodi fry piece pulao held up in a brass handi"),
    ("DTVBs9wD2D_", "food", "ulavacharu-kodi-pulao.jpg", "Ulavacharu Kodi Pulao", "menu", "Ulavacharu Kodi Pulao in brass bowl"),
    ("DNNvxLoqLLT", "food", "ghee-roast-mutton-biryani.jpg", "Ghee Roast Mutton Biryani", "menu", "Mutton biryani in brass handi"),
    ("Da0A_-Fj-Tv", "food", "shahi-gosht-biryani.jpg", "Shahi Gosht Biryani", "menu", "AM AHA Shahi Gosht Biryani (Miyapur)"),
    ("DHS8BlLPfe3", "food", "royyala-pulao.jpg", "Pachimirchi Royyala Pulao", "menu", "Prawn pulao in brass handi"),
    # — Telugu classics —
    ("DNQUj1dOklA", "food", "avakaya-mudda-pappu-annam.jpg", "Avakaya Mudda Pappu Annam", "menu", "Avakaya, mudda pappu and rice on banana leaf"),
    ("DGNtbPLu7uo", "food", "bagara-rice-dalcha.jpg", "Bagara Rice with Mutton Dalcha", "menu", "Bagara rice with mutton dalcha"),
    ("DHJBnE6yFFs", "food", "mutton-marag.jpg", "Mutton Marag", "menu", "Mutton Marag in a white bowl on banana leaf"),
    ("DDE5k-zykkq", "food", "ankapur-natukodi.jpg", "Ankapur Natukodi & Steamed Rice", "menu", "Ankapur natukodi curry with steamed rice"),
    ("DEPjpHRyzSt", "food", "yatamamsam-ragi-mudda.jpg", "Yatamamsam Kura & Ragi Mudda", "menu", "Mutton curry with ragi mudda, served by hand"),
    ("DGS3BSAC5ws", "food", "poori-chicken-curry.jpg", "Poori with Chicken Curry", "menu", "Golden pooris with chicken curry"),
    # — Sweet endings —
    ("DGF_CvioFiR", "food", "kalahasthi-kova-roll.jpg", "Kalahasthi Kova Roll", "menu", "Kova roll plated with chocolate Telugu lettering"),
    ("DDuSuhHymxk", "food", "tender-coconut-pudding.jpg", "Tender Coconut Pudding", "menu", "Tender coconut pudding"),
    ("DbdNwFoDbS0", "food", "filter-coffee-tiramisu.jpg", "Filter Coffee Tiramisu", "menu", "Tiramisu made with South Indian filter coffee (Miyapur)"),
    ("DD7AT23SewT", "food", "patha-basthi-malai-bun.jpg", "Patha Basthi Malai Bun", "menu", "Malai bun with sauce pour"),
    # — Bar —
    ("DYhPteWjt7F", "food", "kobbari-madhuram.jpg", "Kobbari Madhuram", "bar", "AM AHA signature drink in a coconut shell (coconut, mango)"),
    ("DanRZRim4IO", "food", "yuvarani.jpg", "Yuvarani", "bar", "Yuvarani mocktail — pomegranate, apple, basil, lime, soda"),
    ("DbQSTeuDbA_", "food", "allam-allari.jpg", "Allam Allari", "bar", "Monsoon mocktail — ginger, honey, cinnamon, star anise"),
    ("DT4UxGrlCvk", "food", "popcorn-whiskey.jpg", "Popcorn Whiskey", "bar", "Popcorn Whiskey cocktail"),
    ("DTaLSm7j772", "food", "penna-paradise.jpg", "Penna Paradise", "bar", "Penna Paradise drink on banana leaf"),
    ("DTQAtSSAZdj", "food", "neeli-neeli-akasham.jpg", "Neeli Neeli Akasham", "bar", "Blue layered drink"),
    ("DSyzTHgj9ul", "food", "kurnool-kick.jpg", "Kurnool Kick", "bar", "Kurnool Kick with orange"),
    ("DbNw9P3DFsb", "food", "crazy-kiwi-refresher.jpg", "Crazy Kiwi Refresher", "bar", "Crazy Kiwi Refresher (Miyapur)"),
    # — Chapters / interiors —
    ("DDRtC81y4fn", "gallery", "ch1-inorbit-entrance.jpg", "Inorbit interior", "chapters", "Chapter 1 — carved doorway and lanterns, Inorbit Mall"),
    ("DH3YVYXSXw8", "gallery", "ch1-inorbit-windows.jpg", "Inorbit interior", "chapters", "Chapter 1 — 'Where the walls speak Telugu and the windows welcome the world'"),
    ("DHdme76vYww", "gallery", "ch1-inorbit-outdoor.jpg", "Inorbit outdoor seating", "chapters", "Chapter 1 — outdoor dining"),
    ("DAI7Px5Sz7f", "gallery", "ch1-mural-samskruthi.jpg", "Mural — సంస్కృతి", "chapters", "Mural with 'sam for samskruthi' board, Inorbit"),
    ("DVvsIPQCco8", "gallery", "ch2-hitec-lanterns.jpg", "HITEC City interior", "chapters", "Chapter 2 — looking up at lanterns and arched windows"),
    ("DVOGgRyjRUE", "gallery", "ch2-hitec-private-dining.jpg", "HITEC City interior", "chapters", "Chapter 2 — 'The AHA Grandeur' private dining"),
    ("DVScmY_jHd8", "gallery", "ch2-hitec-long-table.jpg", "HITEC City interior", "chapters", "Chapter 2 — long table under lanterns"),
    ("DYmZZczgCQO", "gallery", "ch2-hitec-exterior.jpg", "HITEC City building", "chapters", "Chapter 2 — brick façade, HITEC City Main Road"),
    ("DapqYr8gepO", "gallery", "ch3-miyapur-reception.jpg", "Miyapur reception", "chapters", "Chapter 3 — logo wall reception, Infinity Mall Miyapur"),
    ("Da5Kl-nDaGq", "gallery", "ch3-miyapur-dining.jpg", "Miyapur interior", "chapters", "Chapter 3 — dining room"),
    ("DZy_ikiG9jd", "brand", "ch3-raagam-ruchi-veena.jpg", "Chapter 3 — Raagam & Ruchi", "chapters", "Illustrated veena key art for Chapter 3"),
    ("DbiXVPjDZbN", "gallery", "banquet-hall.jpg", "Banquet hall", "banquets", "AM AHA Banquet Hall, Miyapur — 300 seats"),
    # — Press —
    ("DWB1351D_SK", "brand", "press-new-indian-express.jpg", "Press", "press", "The New Indian Express feature card"),
    ("DVgOzBHD6eV", "brand", "press-wow-hyderabad.jpg", "Press", "press", "WOW Hyderabad feature card"),
]


def find(shortcode: str) -> tuple[Path, str]:
    for prof_dir in (RAW / "media").iterdir():
        f = prof_dir / f"{shortcode}.jpg"
        if f.exists():
            return f, prof_dir.name
    raise FileNotFoundError(shortcode)


def main():
    manifest = [m for m in json.loads((PUB / "asset-manifest.json").read_text(encoding="utf8")) if m["filename"].startswith("logo/")]
    for sc, folder, name, subject, section, desc in SELECTION:
        src, profile = find(sc)
        (PUB / folder).mkdir(parents=True, exist_ok=True)
        im = Image.open(src).convert("RGB")
        im.thumbnail((1600, 1600))
        im.save(PUB / folder / name, "JPEG", quality=82, optimize=True, progressive=True)
        manifest.append({
            "filename": f"{folder}/{name}", "sourceUrl": f"https://www.instagram.com/p/{sc}/", "account": profile,
            "type": "photo", "width": im.width, "height": im.height, "description": desc, "subject": subject,
            "section": section, "permission": PERMISSION,
        })
    (PUB / "asset-manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf8")
    print(f"{len(SELECTION)} assets written")


if __name__ == "__main__":
    main()
