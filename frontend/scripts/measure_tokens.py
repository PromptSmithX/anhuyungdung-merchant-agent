"""
Script đo màu và kích thước pixel từ ảnh chụp màn hình MoMo (@2x, 828x1792 -> 414x896 pt).
Tất cả toạ độ (x, y) là pixel thực tế trên ảnh 828x1792.
Để chuyển sang pt, chia cho 2.
"""
import os
from PIL import Image

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_DIR = os.path.dirname(BASE_DIR)
SCREENSHOT_DIR = os.path.join(PROJECT_DIR, "screenshot")

IMAGES = {
    "home_1": os.path.join(SCREENSHOT_DIR, "home", "1795673013866_2066353122898507579_4254649577202349725_347e14c9e1e891f2853e65317ba90aec.jpg"),
    "home_2": os.path.join(SCREENSHOT_DIR, "home", "1795673013928_2066353122898507579_4254649577202349725_e1d42bfbac95498c9e521bd9b47b83d4.jpg"),
    "home_3": os.path.join(SCREENSHOT_DIR, "home", "1795673013944_2066353122898507579_4254649577202349725_ba801c9a1e9e3ec51abd52905ad73827.jpg"),
    "loading": os.path.join(SCREENSHOT_DIR, "loading", "1795673013958_2066353122898507579_4254649577202349725_159e2e9bd170b20d34e29661501c06bf.jpg"),
    "nap_rut_1": os.path.join(SCREENSHOT_DIR, "nap_rut", "1795673036510_2066353122898507579_4254649577202349725_87ea37fae247219fd6defdbf82507d41.jpg"),
    "nap_rut_2": os.path.join(SCREENSHOT_DIR, "nap_rut", "1795673036542_2066353122898507579_4254649577202349725_16265e680c6edd770ee8a1a334f17172.jpg"),
    "nap_rut_3": os.path.join(SCREENSHOT_DIR, "nap_rut", "1795673036561_2066353122898507579_4254649577202349725_09dd51bf251f67b3f91cbaf235874e40.jpg"),
    "nhan_tien_1": os.path.join(SCREENSHOT_DIR, "nhan_tien", "1795673065450_2066353122898507579_4254649577202349725_9a35138032c7c697d2e32ab6e3c76f88.jpg"),
    "nhan_tien_2": os.path.join(SCREENSHOT_DIR, "nhan_tien", "1795673065480_2066353122898507579_4254649577202349725_244f4cbc34ef191f7866d817b71ea96b.jpg"),
    "nhan_tien_3": os.path.join(SCREENSHOT_DIR, "nhan_tien", "1795673065502_2066353122898507579_4254649577202349725_215125f0bfdd885ff563db52f60fb4a1.jpg"),
    "nhan_tien_4": os.path.join(SCREENSHOT_DIR, "nhan_tien", "1795673065520_2066353122898507579_4254649577202349725_37ef48934975953439b4a93ae5545219.jpg"),
    "nhan_tien_5": os.path.join(SCREENSHOT_DIR, "nhan_tien", "1795673065537_2066353122898507579_4254649577202349725_dbda107905f8dfd9be1b4a1090323d37.jpg"),
}

MEASUREMENTS = [
    {"token": "--t-brand", "file": "home_1", "x": 414, "y": 1625, "desc": "Vòng tròn nút QR nổi giữa TabBar"},
    {"token": "--t-brand", "file": "home_2", "x": 603, "y": 964, "desc": "Nền nút 'Vào xem' trên PromoBanner"},
    {"token": "--t-brand", "file": "loading", "x": 350, "y": 798, "desc": "Thanh tiến độ hồng trên splash"},
    {"token": "--t-brand-soft", "file": "nhan_tien_4", "x": 50, "y": 375, "desc": "Nền chip lọc 'Tất cả' đang active"},
    {"token": "--t-brand-surface", "file": "nhan_tien_1", "x": 100, "y": 1000, "desc": "Nền hồng nhạt khối nhận tiền sau thẻ QR"},
    {"token": "--t-brand-border", "file": "nhan_tien_1", "x": 25, "y": 550, "desc": "Viền hồng thẻ AccountSelectCard/chip active"},
    {"token": "--t-brand-strong", "file": "nhan_tien_1", "x": 400, "y": 340, "desc": "Nền magenta đậm thẻ 'Ngân hàng nhận'"},
    {"token": "--t-accent", "file": "nhan_tien_1", "x": 636, "y": 267, "desc": "Badge cam 'Mới' cạnh dòng nhận tiền"},
    {"token": "--t-accent", "file": "nhan_tien_5", "x": 75, "y": 450, "desc": "Badge cam '0đ' mốc thưởng VIP"},
    {"token": "--t-accent", "file": "home_1", "x": 630, "y": 450, "desc": "Chữ cam 'Mở Túi ngay' trong WalletStrip"},
    {"token": "--t-link", "file": "nhan_tien_1", "x": 468, "y": 1602, "desc": "Link xanh dương '+ Thêm số tiền' dưới QR"},
    {"token": "--t-link", "file": "home_1", "x": 350, "y": 550, "desc": "Chữ xanh 'Trung Tâm Tài Chính của bạn'"},
    {"token": "--t-bg", "file": "nap_rut_1", "x": 20, "y": 320, "desc": "Nền app xám tím chuẩn iOS"},
    {"token": "--t-bg", "file": "home_1", "x": 20, "y": 1500, "desc": "Nền app xám tím phía dưới các card"},
    {"token": "--t-bg-brand-tint", "file": "loading", "x": 20, "y": 600, "desc": "Nền màn loading splash mở miniapp"},
    {"token": "--t-surface", "file": "home_1", "x": 414, "y": 500, "desc": "Mặt thẻ WalletStrip màu trắng"},
    {"token": "--t-text", "file": "nhan_tien_4", "x": 400, "y": 645, "desc": "Chữ tiêu đề 'Bạn không có giao dịch...'"},
    {"token": "--t-text-muted", "file": "home_3", "x": 151, "y": 872, "desc": "Chữ phụ subtitle checklist '4 bước đơn giản...'"},
    {"token": "--t-text-subtle", "file": "home_1", "x": 240, "y": 1729, "desc": "Chữ tab inactive 'Ưu đãi', placeholder input"},
    {"token": "--t-border", "file": "nap_rut_2", "x": 100, "y": 690, "desc": "Viền xám ô nhập số tiền chưa focus"},
    {"token": "--t-danger", "file": "home_1", "x": 715, "y": 120, "desc": "Badge đỏ số 1 chuông thông báo"},
    {"token": "--t-header-home (top)", "file": "home_1", "x": 20, "y": 40, "desc": "Gradient header home đỉnh xanh lime"},
    {"token": "--t-header-home (bottom)", "file": "home_1", "x": 20, "y": 480, "desc": "Gradient header home đáy chuyển xám"},
    {"token": "--t-header-sub (top)", "file": "nap_rut_1", "x": 20, "y": 20, "desc": "Gradient header sub đỉnh hồng nhạt"},
    {"token": "--t-header-sub (bottom)", "file": "nap_rut_1", "x": 20, "y": 270, "desc": "Gradient header sub chuyển sang nền"},
    {"token": "--t-card-gold", "file": "nhan_tien_5", "x": 200, "y": 840, "desc": "Gradient vàng kim thẻ kích hoạt VIP Club"},
]

def main():
    print("=== KẾT QUẢ ĐO TOKEN THỰC TẾ TỪ SCREENSHOT ===")
    print(f"{'Token':<26} | {'Ảnh':<12} | {'Toạ độ (px)':<14} | {'Hex':<9} | {'RGB':<16} | Mô tả")
    print("-" * 115)
    for m in MEASUREMENTS:
        img_path = IMAGES[m["file"]]
        im = Image.open(img_path)
        r, g, b = im.getpixel((m["x"], m["y"]))[:3]
        hex_val = f"#{r:02X}{g:02X}{b:02X}"
        rgb_val = f"rgb({r},{g},{b})"
        coord_val = f"({m['x']},{m['y']})"
        print(f"{m['token']:<26} | {m['file']:<12} | {coord_val:<14} | {hex_val:<9} | {rgb_val:<16} | {m['desc']}")

if __name__ == "__main__":
    main()
