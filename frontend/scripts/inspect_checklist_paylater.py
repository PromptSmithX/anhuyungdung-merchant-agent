import os
from PIL import Image

ref_dir = 'frontend/docs/icon-refs'

for name in ['IconPaylater.png', 'IconChecklistBank.png', 'IconChecklistLink.png', 'IconChecklistTopup.png', 'IconChecklistExplore.png', 'IconMilestone_gold.png']:
    p = os.path.join(ref_dir, name)
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA').resize((32, 32), Image.Resampling.BILINEAR)
        print(f"=== {name} ===")
        for y in range(32):
            row = ""
            for x in range(32):
                r, g, b, a = im.getpixel((x, y))
                if a < 30 or (r > 240 and g > 240 and b > 240):
                    row += " "
                elif r > 180 and g < 70 and b > 100:
                    row += "P"
                elif r > 180 and g < 70:
                    row += "R"
                elif b > 180 and r < 100:
                    row += "B"
                elif g > 150 and r < 100:
                    row += "G"
                elif r > 180 and g > 120 and b < 50:
                    row += "O"
                else:
                    row += "."
            if row.strip():
                print(f"{y:2d}: {row}")
