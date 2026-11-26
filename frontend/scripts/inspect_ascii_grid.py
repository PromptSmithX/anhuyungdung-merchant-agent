import os
from PIL import Image

ref_dir = 'frontend/docs/icon-refs'

def print_ascii(filename, size=(36, 36)):
    p = os.path.join(ref_dir, filename)
    im = Image.open(p).convert('RGBA').resize(size, Image.Resampling.BILINEAR)
    print(f"=== {filename} ===")
    for y in range(size[1]):
        row = ""
        for x in range(size[0]):
            r, g, b, a = im.getpixel((x, y))
            # if transparent or white
            if a < 30 or (r > 240 and g > 240 and b > 240):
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

# Check TransferMoney, BankBuilding, PhoneTopup, ReceiptBill, SimCard, Community, HouseLoan, Suitcase, GridMore
for name in ['IconTransferMoney.png', 'IconBankBuilding.png', 'IconPhoneTopup.png', 'IconReceiptBill.png', 'IconSimCard.png', 'IconCommunity.png', 'IconHouseLoan.png', 'IconSuitcase.png', 'IconGridMore.png']:
    print_ascii(name, (32, 32))
