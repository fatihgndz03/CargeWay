# Tanıtım videosu (ana sayfa, `public/video/tanitim.mp4`)

Yazısız, markasız Blender animasyonu (22 Aralık 2026). Kapanışta yalnızca CargeWay logosu (`kart.html`).

- `sahne.py`: sahneyi kurar (`pip install bpy`, Blender 5.3 Python modülü). `python3 sahne.py` → `sahne.blend`.
- `render.py`: 510 kareyi Cycles ile JPEG olarak render eder (1280×720, 30 fps, 6 örnek + OIDN).
- Planlar: 1–75 keşif · 76–165 araç ve tarama · 166–270 ölçü ve ünite · 271–360 güneş panelleri · 361–450 enerji akışı ve şarj · 451–510 kapanış; ardından 2,5 sn logo kartı.
- Birleştirme: her plan ayrı H.264 dosya, concat ile birleştirilir; web sürümü `-movflags +faststart`, sessiz.
