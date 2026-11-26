import os
from PIL import Image
import numpy as np

ref_dir = 'frontend/docs/icon-refs'

def analyze_img(filename):
    p = os.path.join(ref_dir, filename)
    if not os.path.exists(p):
        print(f"Missing {filename}")
        return
    im = Image.open(p).convert('RGBA')
    arr = np.array(im)
    w, h = im.size
    # crop out transparent or white borders if any
    mask = (arr[:, :, 3] > 20) & ((arr[:, :, 0] < 245) | (arr[:, :, 1] < 245) | (arr[:, :, 2] < 245))
    ys, xs = np.where(mask)
    if len(ys) > 0:
        sub = arr[ys.min():ys.max()+1, xs.min():xs.max()+1]
        # dominant non-white colors
        pixels = sub.reshape(-1, 4)
        colored = pixels[(pixels[:, 3] > 50) & ((pixels[:, 0] < 240) | (pixels[:, 1] < 240) | (pixels[:, 2] < 240))]
        if len(colored) > 0:
            avg_color = colored[:, :3].mean(axis=0).astype(int)
            hex_avg = f"#{avg_color[0]:02X}{avg_color[1]:02X}{avg_color[2]:02X}"
        else:
            hex_avg = "none"
        print(f"{filename:30} bounds=({xs.min()},{ys.min()})-({xs.max()},{ys.max()}) size={xs.max()-xs.min()}x{ys.max()-ys.min()} avg={hex_avg}")
    else:
        print(f"{filename:30} empty or all white")

files = [
    'IconTransferMoney.png', 'IconBankBuilding.png', 'IconReceiptBill.png', 'IconPhoneTopup.png',
    'IconSimCard.png', 'IconCommunity.png', 'IconHouseLoan.png', 'IconSuitcase.png', 'IconGridMore.png',
    'IconWalletTopup.png', 'IconReceiveMoney.png', 'IconQrScan.png', 'IconUtilityWallet.png',
    'IconSearchSparkle.png', 'IconBell.png', 'IconChatDots.png',
    'IconChecklistBank.png', 'IconChecklistLink.png', 'IconChecklistTopup.png', 'IconChecklistExplore.png',
    'IconMomoLogo_square.png', 'IconMomoLogo_round.png', 'IconPaylater.png', 'IconGoldPouch.png',
    'IconMilestone_gold.png', 'IconVipHexagon.png', 'IconVipCrown.png', 'IconShieldSecurity.png',
    'IconCoinMomo.png', 'IconEmptyBox.png', 'IconPciSsl.png', 'LogosRow_momo_vietqr_napas.png',
    'IconVoucherTicket.png', 'IconVoucherBulb.png', 'IconVoucherBill.png', 'IconPopcorn_movie.png',
    'IconTabMomo.png', 'IconTabDiscount.png', 'IconTabQrFloating.png', 'IconTabHistory.png', 'IconTabProfile.png'
]

for f in files:
    analyze_img(f)
