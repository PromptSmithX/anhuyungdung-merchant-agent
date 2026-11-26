import os
from PIL import Image

ref_dir = 'frontend/docs/icon-refs'

def print_ascii(filename, size=(32, 32)):
    p = os.path.join(ref_dir, filename)
    if not os.path.exists(p):
        print(f"File not found: {filename}")
        return
    im = Image.open(p).convert('RGBA').resize(size, Image.Resampling.BILINEAR)
    print(f"=== {filename} ===")
    for y in range(size[1]):
        row = ""
        for x in range(size[0]):
            r, g, b, a = im.getpixel((x, y))
            # if lime background (header)
            if g > 200 and r > 180 and b > 100:
                row += " "
            elif a < 30 or (r > 240 and g > 240 and b > 240):
                row += " "
            elif r > 180 and g < 70 and b > 100: # pink/magenta
                row += "P"
            elif r > 180 and g < 70: # red
                row += "R"
            elif b > 180 and r < 100: # blue
                row += "B"
            elif g > 150 and r < 100: # green/cyan
                row += "G"
            elif r > 180 and g > 120 and b < 50: # yellow/orange
                row += "O"
            elif r < 100 and g < 100 and b < 100: # dark
                row += "#"
            else:
                row += "."
        if row.strip():
            print(f"{y:2d}: {row}")

# Check TopActions
for name in ['IconWalletTopup.png', 'IconReceiveMoney.png', 'IconQrScan.png', 'IconUtilityWallet.png', 'IconSearchSparkle.png', 'IconBell.png', 'IconChatDots.png']:
    print_ascii(name)

# Check Checklist
for name in ['IconChecklistBank.png', 'IconChecklistLink.png', 'IconChecklistTopup.png', 'IconChecklistExplore.png']:
    print_ascii(name)

# Check Logo & VIP & Paylater
for name in ['IconMomoLogo_square.png', 'IconMomoLogo_round.png', 'IconPaylater.png', 'IconMilestone_gold.png', 'IconVipHexagon.png', 'IconVipCrown.png', 'IconShieldSecurity.png', 'IconCoinMomo.png', 'IconEmptyBox.png']:
    print_ascii(name)
