# Kiểm kê Component & Đo Token từ Screenshot App MoMo

> Tài liệu thực hiện theo Bước 1–2, Mục 9 trong `FRONTEND_UI_SPEC.md` cho toàn bộ ảnh trong thư mục `screenshot/` (12 ảnh: home ×3, loading ×1, nap_rut ×3, nhan_tien ×5).
> Đã qua Review & Duyệt từ Coordinator với các chuẩn hoá về token, font, layout và kích thước.
> Toàn bộ ảnh được chụp từ thiết bị iPhone @2x (828 × 1792 px). Quy đổi kích thước chuẩn: **1 pt = 2 px** (mọi số đo trên ảnh chia đôi).
> Script đo màu & toạ độ pixel tự động: [measure_tokens.py](file:///D:/momo_contest_tech/frontend/scripts/measure_tokens.py).

---

## 1. Bảng kiểm kê Component (Component Inventory)

Bảng tổng hợp mọi component nhìn thấy từ 12 screenshot tham chiếu, phân tầng theo kiến trúc mục 4 và rà soát đối chiếu mục 7 của `FRONTEND_UI_SPEC.md`.

| Tên component | Ảnh xuất hiện | Variant / Trạng thái | Tầng kiến trúc | Có trong spec mục 7 chưa | Số đo chính (pt) & Kiểu dáng |
|---|---|---|---|---|---|
| **AppHeader** | `home/1` | `variant="home"`: nền `--header-home` (lime wavy), search pill, icon bell (badge), icon chat | `patterns` | Có (mục 7.2) | Chiều cao: 56 pt (+ safe-area top 44 pt = 100 pt); Padding x: 16 pt; Search pill h: 40 pt, rounded-full |
| **AppHeader** | `nap_rut/1,2,3`, `nhan_tien/1,2,3,4,5` | `variant="sub"`: nền `--header-sub` (hồng loang), nút back tròn, **tiêu đề CĂN TRÁI ngay sau nút back**, capsule hỗ trợ/home bên phải | `patterns` | Có (mục 7.2) | Chiều cao: 52 pt (+ safe-area top 44 pt = 96 pt); Padding x: 16 pt; Nút back tròn d=32 pt; **Tiêu đề căn trái ngay sau back: 18 pt (token subheading, bold, `#1C1C1E`)** |
| **AppHeader** | `loading` | `variant="sub-standalone"`: biến thể phụ màn loading: nút back tròn bên trái + **nút home tròn RIÊNG bên phải (không dùng capsule gộp)** | `patterns` | Thêm variant (thuộc AppHeader sub) | Chiều cao: 52 pt; Nút back tròn d=32 pt; Nút home tròn độc lập d=32 pt (nền trắng `#FFFFFF`, viền 1 pt `#E5E5EA`, icon home xám `#1C1C1E`); Tiêu đề căn trái 18 pt bold |
| **AppHeader** | Khi cuộn nội dung | `variant="plain"`: nền trắng `--color-surface`, viền divider đáy subtle | `patterns` | Có (mục 7.2) | Chiều cao: 52 pt; Background: `#FFFFFF`; Border đáy: 1 pt `--color-border` (`#E5E5EA`) |
| **ActionCapsule** | `nap_rut/1,2,3`, `nhan_tien/1,2,3,4,5` | Capsule chứa 2 action bên phải AppHeader sub: Tai nghe CSKH \| Divider \| Home icon | `patterns` / `ui` | Thêm variant (thuộc AppHeader sub) | Rộng: 65 pt, Cao: 28 pt; Bo góc: rounded-full (9999px); Nền: rgba(255,255,255,0.9); Viền: 1 pt `--color-border` (`#E5E5EA`) |
| **TabBar** | `home/1,2,3` | `variant="main"`: 5 tab (MoMo, Ưu đãi, QR ngân hàng, Giao dịch, Tôi); vạch chỉ báo hồng; nút QR tròn nổi ở giữa | `patterns` | Có (mục 7.2) | Chiều cao: 52 pt (+ safe-area bottom 34 pt = 86 pt); Nền trắng; Vạch active: w=48 pt, h=2 pt (`#EC2F95`); Nút QR nổi: tròn d=62 pt, vươn cao -14 pt |
| **TabBar** | `nhan_tien/1,2,3,4,5` | `variant="sub-app"`: 3 tab (Trang chủ, Lịch sử nhận tiền, VIP Club); vạch chỉ báo trên tab active | `patterns` | Có (mục 7.2) | Chiều cao: 52 pt (+ safe-area bottom 34 pt = 86 pt); Nền trắng; Vạch active: w=44 pt, h=2 pt (`#EC2F95`); Font: 11-12 pt |
| **TopActions** | `home/1` | 4 nút tiện ích đỉnh (Nạp/Rút, Nhận tiền, QR Thanh toán, Ví tiện ích) trên nền header | `features/momo-shell` | Có (mục 7.4) | Icon container: 40 × 40 pt, bo góc 12 pt, nền trắng viền hồng; Label: 12 pt, đậm 500, chữ tối `#292F0D`; Cột cách đều 4 cột; Khối container h: 90 pt |
| **WalletStrip** | `home/1` | Thẻ tóm tắt ví: 3 cột (Ví MoMo, Ví Trả Sau, Túi Thần Tài) + Hàng phụ "Trung Tâm Tài Chính của bạn" | `features/momo-shell` | Có (mục 7.4) | Chiều cao: 135 pt (270 px); Rộng: 389 pt (lề 12.5 pt); Bo góc: 16 pt (radius-lg); Padding: 12 pt; Divider dọc: 1 pt `#F3F4F8`; Chữ giá trị: 13-14 pt bold |
| **QuickActionsGrid** | `home/1` | Lưới tiện ích nhanh 4 cột × 3 hàng (Chuyển tiền, Nạp ĐT, Hoá đơn, Du lịch...) | `features/momo-shell` | Có (mục 7.4) | Chiều cao ô lưới: 80 pt (160 px); Khoảng cách dòng: 16 pt, cột: 8 pt; Icon: 36 × 36 pt; Label: 12 pt (caption), max 2 dòng, text `#1C1C1E` |
| **HorizontalCarousel** | `home/2`, `nhan_tien/2,3` | Băng chuyền cuộn ngang: danh sách phim `home/2`, danh sách voucher `nhan_tien/2` | `patterns` | Có (mục 7.2) | Cuộn ngang overflow-x-auto; Card cuối bị cắt 20-30% kích thích cuộn; Gap: 12 pt; Padding x container: 16 pt |
| **SectionHeader** | `home/1,2,3`, `nhan_tien/1,2,3,4` | Tiêu đề nhóm nội dung: Tiêu đề + icon chevron "›" + menu 3 chấm "…" hoặc "Xem tất cả" | `patterns` | Có (mục 7.2) | Chiều cao: 28 pt; Tiêu đề: 16-18 pt (bold, `#1C1C1E`); Icon chevron: 16 pt; Menu dots: 20 pt màu `--color-text-subtle` (`#8E8E93`) |
| **SectionCard** | `home/2,3`, `nhan_tien/1` | Thẻ trắng bọc toàn bộ một nhóm tính năng (header + carousel / checklist) | `patterns` | Có (mục 7.2) | Nền: trắng `#FFFFFF`; Bo góc: 16 pt (radius-lg); Padding: 14-16 pt; Đổ bóng: `--t-shadow-card` (0 2px 8px rgba(0,0,0,0.05)) |
| **PromoBanner** | `home/2`, `nhan_tien/3` | Banner quảng cáo sự kiện/chiến dịch: hình minh hoạ, tiêu đề, mô tả, nút CTA | `features/momo-shell` | Có (mục 7.4) | Chiều cao: 240-280 pt; Bo góc: 16 pt; Nền: gradient hồng nhạt `#FFEEF4`; Nút CTA "Vào xem": pill h=28 pt, w=75 pt, brand pink |
| **MoviePosterCard** | `home/2,3` | Thẻ phim trong carousel "Đáng xem tuần này": poster, badge tuổi, rating sao, tên phim | `features/momo-shell` | Thêm variant (thuộc carousel) | Rộng: 110 pt, Cao: 155 pt; Bo góc: 12 pt (radius-md); Badge tuổi (16+, 18+): pill 20 × 14 pt nền mờ đen; Sao rating: 12 pt cam/vàng |
| **OnboardingChecklist** | `home/3` | Danh sách 4 bước bắt đầu với MoMo: Icon dẫn đầu, tiêu đề, mô tả phụ, nút "Xem ngay" | `features/momo-shell` | Có (mục 7.4) | Khối card h: ~260 pt; Mỗi item h: 48 pt; Padding y: 8 pt; Subtitle phụ: 12 pt `--color-text-muted` (`#6B6B70`); Link "Xem ngay": 13 pt bold `#1C1C1E` |
| **SecurityNotice** | `home/3`, `nap_rut/1,2,3` | Thẻ cam kết an toàn & bảo mật MoMo: khiên 3D, 2 dòng cam kết, link "Tìm hiểu thêm ›", logo PCI DSS & SSL GlobalSign | `features/momo-shell` | Có (mục 7.4) | **Chiều cao đo pixel thực tế: ~90 pt (180–182 px)**; Rộng: 376 pt (lề 19 pt); Bo góc: 12 pt; Nền trắng; Khiên icon: 38 × 30 pt; Link: 13 pt bold hồng brand; Logo chứng chỉ: h=16 pt |
| **Tabs folder** | `nap_rut/1,2,3` | Tabs thư mục liền mạch với card: tab Nạp tiền (active) nối liền card trắng; tab Rút tiền (inactive) lún nền xám | `ui` | Có (mục 7.1) | Chiều cao tab: 45 pt; Bo góc trên tab: 12 pt; Active: nền `#FFFFFF`, chữ/icon `#EC2F95`; Inactive: nền `#F9F9F9`, chữ `--color-text-subtle` (`#8E8E93`) |
| **AccountSelectCard** | `nap_rut/1,2,3` | Thẻ chọn nguồn tiền (Ví MoMo 0đ): viền hồng brand `--color-brand-border`, logo MoMo, số dư | `features/momo-shell` / `patterns` | Có (mục 7.4) | Chiều cao: 54 pt (108 px); Rộng: 362 pt; Bo góc: 12 pt (radius-md); **Viền: 1.5 pt `--color-brand-border` (`#E962A5`)**; MoMo logo: 18 × 18 pt |
| **TextField money** | `nap_rut/1,2,3` | Ô nhập tiền với floating label ("Số tiền cần nạp/rút"): trạng thái active (viền hồng) và inactive (viền xám) | `ui` | Có (mục 7.1) | Chiều cao: 50–55 pt (100–110 px); Rộng: 366 pt; Bo góc: 12 pt (radius-md); Active viền: `--color-brand-border` (`#E962A5`); Inactive viền: `--color-border` (`#E5E5EA`); Label: 12 pt; Chữ số: 28 pt bold (.tabular) |
| **AmountChips** | `nap_rut/1` | Hàng 3 chip gợi ý mệnh giá tiền nhanh (50.000 / 100.000 / 200.000) phía trên bàn phím | `ui` | Có (mục 7.1) | Chiều cao: 36 pt; Bo góc: 8 pt (radius-sm); Nền: `#F1F1F1`; Chữ: 14 pt semi-bold `#1C1C1E` (.tabular); Chia 3 cột đều nhau |
| **NumericKeypad** | `nap_rut/1` | Bàn phím số mô phỏng iOS: các phím 1–9, 0, phím backspace | `patterns` / `ui` | Tạo mới (phục vụ nhập tiền / sửa %) | Chiều cao: 216 pt; Phím h: 46 pt, bo góc 6 pt, nền `#FFFFFF`, đổ bóng nhẹ; Phím backspace: icon xoá |
| **StickyBottomAction** | `nap_rut/1,2,3` | Thanh hành động cố định đáy màn hình chứa nút bấm chính full-width | `patterns` | Có (mục 7.2) | Chiều cao container: 68 pt (+ safe-area 34 pt); Nền trắng đổ bóng nhẹ; Nút full-width h: 48–56 pt, bo góc 12 pt |
| **Button disabled** | `nap_rut/1,2,3` | Trạng thái nút khi chưa đủ điều kiện nhập (chưa nhập tiền) | `ui` | Có (mục 7.1) | Chiều cao: 48–56 pt; Bo góc: 12 pt; Nền: `#ECEBF0` (xám nhạt); Chữ: 16 pt bold `#BEBDC2` (xám mờ); Cursor: not-allowed |
| **Button (Outline Brand)** | `nap_rut/3` | Nút viền hồng "Thử ngay" trong thẻ Chuyển tiền ngân hàng | `ui` | Có (mục 7.1) | Chiều cao: 32 pt; Padding x: 14 pt; Bo góc: 10 pt; Viền: 1 pt `--color-brand` (`#EC2F95`); Chữ: 13 pt semi-bold `#EC2F95` |
| **MiniAppSplash** | `loading` | Màn hình chờ mở miniapp: icon app bo góc, tên app, mô tả 2 dòng, progress bar hồng, sóng trang trí đáy | `patterns` | Có (mục 7.2) | Toàn màn hình (414 × 896 pt); **Nền: `--color-bg-brand-tint` (`#FDF8FE`)**; Icon: 40 × 35 pt; Tiêu đề: 20 pt bold; ProgressBar: w=118 pt, h=6.5 pt |
| **ReceiveMoneyCard** | `nhan_tien/1,2` | Thẻ nhận tiền chính: tên chủ TK, STK ẩn + mắt, logos (MoMo, VietQR, napas 247), mã QR trung tâm, link "+ Thêm số tiền" | `features/momo-shell` | Có (mục 7.4) | **Container ngoài: nền `--color-brand-surface` (`#FEEBF1`)**; Thẻ QR trắng: w=370 pt, h=350 pt, bo 16 pt; Khung QR: 176 × 170 pt; Link: 14 pt bold `#077CE5` |
| **BankAccountCard** | `nhan_tien/1` | Thẻ magenta đậm "Ngân hàng nhận MoMo - CTCP DV Di động Trực tuyến" phía trên thẻ QR | `features/momo-shell` | Thêm variant (thẻ tài khoản) | **Chiều cao tổng: 196 pt (392 px)**; Header: h=66 pt nền magenta `#BC2479`, chữ trắng; Thân: h=130 pt nền trắng, **viền `--color-brand-border` (`#E962A5`)**, chữ STK 18 pt bold |
| **QrActionRow** | `nhan_tien/2` | Thanh công cụ 3 nút bên dưới mã QR: "Tải xuống" \| "Tuỳ chỉnh" \| "Chia sẻ" | `features/momo-shell` / `patterns` | Thêm variant (hành động QR) | Chiều cao: 48 pt; Rộng: 370 pt; Bo góc: 12 pt; Nền trắng; 3 cột chia đều bằng divider dọc xám; Font: 13 pt bold `#1C1C1E` |
| **QrThemeSelector** | `nhan_tien/2,3` | Hàng ngang chọn theme trang trí QR: "Tất cả", theme hồng viền check, vàng, cây tiền, cá koi, kỳ lân | `features/momo-shell` | Tạo mới (chọn theme QR) | Hàng cuộn ngang h: 60 pt; Nút "Tất cả": 52 × 52 pt; Thumbnail theme: 52 × 52 pt, bo góc 10 pt; Theme active: viền hồng `--color-brand-border` 2 pt + icon check góc |
| **VoucherCard** | `nhan_tien/2,3` | Thẻ voucher đổi quà bằng xu: icon dịch vụ, tiêu đề ưu đãi, điều kiện áp dụng, đường gạch đứt + khía chữ U, giá xu | `features/momo-shell` | Có (mục 7.4) | Rộng: 160 pt, Cao: 175 pt; Bo góc: 14 pt; Nền trắng; Vết khía bán nguyệt 2 bên bán kính 7 pt; Đường gạch đứt: 1 pt; Giá xu cam: 14 pt bold (.tabular) |
| **Chip filter** | `nhan_tien/4` | Chip lọc danh mục giao dịch: "Tất cả" (active viền hồng), "Nhận qua QR", "Link nhận tiền", "Nhắc trả tiền" (inactive) | `ui` | Có (mục 7.1) | Chiều cao: 32 pt; Padding x: 14 pt; Bo góc: rounded-full (9999px); Active: nền `--color-brand-soft` (`#FFF4FA`), **viền `--color-brand-border` (`#E962A5`)**, chữ hồng; Inactive: nền `#F7F7F7`, chữ `#1C1C1E` |
| **SearchPill** | `home/1`, `nhan_tien/4` | Ô tìm kiếm dạng con nhộng: kính lúp + placeholder ("MoMo mới - Trợ thủ Tài chính", "Tìm giao dịch") | `ui` | Có (mục 7.1) | Chiều cao: 36-40 pt; Bo góc: rounded-full (9999px); Placeholder text: `--color-text-subtle` (`#8E8E93`); `home/1`: nền trắng, icon sparkle; `nhan_tien/4`: nền `#FFFFFF`, viền xám |
| **EmptyState** | `nhan_tien/4` | Trạng thái rỗng màn Lịch sử nhận tiền: minh hoạ hộp quà mở nắp ánh sao + câu thông báo | `ui` | Có (mục 7.1) | Minh hoạ: 114 × 100 pt (căn giữa); Tiêu đề: 16 pt bold `#1C1C1E`, max-width 326 pt, căn giữa; Khoảng cách trên: 40 pt |
| **VipLevelBanner** | `nhan_tien/5` | Khối định danh thành viên VIP Club: huy hiệu khối 3D lục giác, tên người dùng, tag "TIÊU CHUẨN", link "Xem ưu đãi mỗi hạng ›" | `features/momo-shell` | Thêm variant (banner VIP) | Chiều cao: 60 pt; Huy hiệu lục giác: 38 × 38 pt; Tag "TIÊU CHUẨN": pill h=22 pt, nền hồng phấn, chữ trắng 12 pt; Link: 13 pt bold hồng brand |
| **ProgressBar milestone** | `nhan_tien/5` | Thanh mốc tiến độ tích luỹ thăng hạng VIP Club (0 – 1tr – 7tr – 10tr): bóng chat "0đ" cam chỉ mốc, 4 node mốc thưởng, thanh ray | `ui` | Có (mục 7.1) | Thanh ray: h=7 pt, bo góc full, nền `#F2F1F7`; Bóng mốc "0đ": h=24 pt, w=24 pt cam có chóp trỏ; Node mốc: hộp quà 16 × 16 pt; Label mốc: 12 pt bold (.tabular) |
| **Switch** | `nhan_tien/5` | Nút gạt bật/tắt tính năng "Nhận tiền tự động về Túi Thần Tài" (trạng thái tắt - off) | `ui` | Có (mục 7.1) | Chiều cao: 24 pt (48 px); Chiều rộng: 38 pt (76 px); Bo góc: rounded-full; Track (off): xám `#CCCCCC`; Thumb (tròn): trắng/xám `#ECECEC` d=20 pt |
| **VipClubCard** | `nhan_tien/5` | Thẻ kích hoạt gia nhập VIP Club: nền gradient vàng kim, vương miện hồng, tiêu đề, mô tả sinh lời 4%/năm, switch gạt | `features/momo-shell` / `ui` | Có (`Card gold-gradient` mục 7.1) | Chiều cao: 72 pt; Rộng: 389 pt; Bo góc: 16 pt (radius-lg); **Nền: `--card-gold` (`bg-card-gold`)**; Icon vương miện: 28 × 28 pt |
| **Badge "Mới"** | `nhan_tien/1` | Nhãn gắn nổi bật tính năng mới bên cạnh tiêu đề "Nhận tiền từ ngân hàng qua số MoMo" | `ui` | Có (mục 7.1) | Chiều cao: 16 pt (32 px); Chiều rộng: 26 pt (52 px); Bo góc: rounded-full; Nền: cam rực `#FB5300`; Chữ: 10 pt bold trắng `#FFFFFF` |
| **PaginationDots** | `nap_rut/3` | Chấm chỉ báo trang trong carousel chuyển tiền ngân hàng | `ui` | Có (mục 7.1) | Active: dạng pill w=11 pt, h=3 pt, màu hồng `#EE2B93`; Inactive: hình tròn d=3 pt, màu xám `#E7E7E7`; Gap: 4 pt |
| **IconButton có badge** | `home/1` | Nút tròn chuông thông báo có chấm đỏ số lượng tin chưa đọc | `ui` | Có (mục 7.1) | Nút tròn: d=36 pt, nền tối mờ rgba(0,0,0,0.3) trên nền lime; Icon bell: 20 pt trắng; Badge đỏ: tròn d=14 pt, nền `#FF3B30`, số "1" trắng 10 pt |

---

## 2. Danh mục Icon cần vẽ SVG (Icon Set)

Theo Luật 10 & 10b của spec: Toàn bộ icon tiện ích, icon tab bar, huy hiệu và logo thương hiệu hiển thị trên giao diện phải được **vẽ lại bằng SVG vector** trong `frontend/src/ui/icons/` theo đúng hình dáng trong screenshot (không crop ảnh raster, không dùng dữ liệu/logo chứa thông tin cá nhân).

| STT | Tên icon SVG | Ảnh tham chiếu | Mô tả hình dạng SVG | Màu sắc chuẩn | Sử dụng tại |
|---|---|---|---|---|---|
| 1 | `IconSearchSparkle` | `home/1` | Kính lúp có 4 góc cánh sao lấp lánh (sparkle) nằm bên trái tròng kính | Hồng brand `#EC2F95` | Ô tìm kiếm AppHeader home |
| 2 | `IconBell` | `home/1` | Quả chuông viền nét đơn giản kèm con lắc bên dưới | Trắng `#FFFFFF` / Xám `#1C1C1E` | IconButton thông báo AppHeader |
| 3 | `IconChatDots` | `home/1` | Bong bóng thoại bo tròn có 3 dấu chấm tròn thẳng hàng bên trong | Trắng `#FFFFFF` / Xám `#1C1C1E` | IconButton chat AppHeader |
| 4 | `IconWalletTopup` | `home/1`, `nap_rut/1` | Khung ví tiền hình chữ nhật đứng, có mũi tên góc 45° trỏ vào lòng ví | Hồng brand `#F1289A` | TopActions "Nạp/Rút", Tabs folder |
| 5 | `IconReceiveMoney` | `home/1`, `loading` | Khung chữ nhật tiền tệ nằm ngang, ký hiệu "$" trung tâm và mũi tên đi vào | Hồng brand `#EC2F95` | TopActions "Nhận tiền", Splash |
| 6 | `IconQrScan` | `home/1` | Khung 4 góc vuông quét mã, bên trong có 3 ô vuông định vị QR | Hồng brand `#EC2F95` | TopActions "QR Thanh toán" |
| 7 | `IconUtilityWallet` | `home/1` | Chiếc ví gập có mép cài thẻ và ngăn đựng tiền | Hồng brand `#EC2F95` | TopActions "Ví tiện ích" |
| 8 | `IconEye` / `IconEyeOff` | `home/1`, `nhan_tien/1` | Hình con mắt mở và con mắt có nét gạch chéo ẩn số dư / STK | Đen `#1C1C1E` / Xám `--color-text-subtle` | WalletStrip, ReceiveMoneyCard |
| 9 | `IconMomoLogo` | `home/1`, `nap_rut/1`, `nhan_tien/1` | 2 chữ "mo" lồng trong hình vuông bo góc đặc trưng của MoMo | Trắng trên nền magenta `#BC2479` | Logo thẻ, tab bar, header |
| 10 | `IconVoucherTicket` | `home/1` | Tấm vé ưu đãi 2 đầu khía răng cưa, hình sao trang trí | Cam hồng `#FF6A13` | WalletStrip "Ví Trả Sau" |
| 11 | `IconGoldPouch` | `home/1` | Túi vải thắt nơ đỏ đựng đầy vàng tài lộc | Vàng kim `#FF7F0D` & Đỏ `#FF3B30` | WalletStrip "Túi Thần Tài" |
| 12 | `IconFinancialShield` | `home/1` | Khiên bảo vệ kết hợp túi tiền ngân hàng | Xanh dương `#077CE5` | Dòng "Trung Tâm Tài Chính" |
| 13 | `IconTransferMoney` | `home/1` | Đồng xu ký hiệu "$" có 2 mũi tên xoay tròn xung quanh | Đỏ cam `#FF283A` | Lưới tiện ích "Chuyển tiền" |
| 14 | `IconBankBuilding` | `home/1`, `nap_rut/3` | Mặt tiền toà nhà ngân hàng cổ điển có 4 cột trụ và mái tam giác | Xanh dương `#2788FD` | "Chuyển tiền Ngân hàng" |
| 15 | `IconReceiptBill` | `home/1` | Tờ hoá đơn ziczac đáy có các dòng kẻ ngang mô phỏng văn bản | Xanh ngọc `#00C8C2` | "Thanh toán hoá đơn" |
| 16 | `IconPhoneTopup` | `home/1` | Điện thoại di động có mũi tên trỏ vào và ký hiệu "$" | Xanh dương `#0084FF` | "Nạp tiền điện thoại" |
| 17 | `IconSimCard` | `home/1` | Chiếc SIM vát một góc có biểu tượng 4 cột sóng phát thanh | Xanh cyan `#00A3FF` | "Data 4G/5G" |
| 18 | `IconCommunity` | `home/1` | Màn hình máy tính hiển thị nhóm người tương tác | Hồng tím `#E02F87` | "Cộng đồng" |
| 19 | `IconHouseLoan` | `home/1` | Mái nhà che chở có đồng xu "$" bên trong | Cam gạch `#FF7A00` | "Thanh toán khoản vay" |
| 20 | `IconPopcorn` | `home/1` | Bắp rang bơ trong ly sọc kẻ kèm vé xem phim | Nâu vàng `#B87B2E` | "Mua vé xem phim" |
| 21 | `IconSuitcase` | `home/1` | Chiếc vali kéo du lịch có tay cầm và bánh xe | Xanh dương đậm `#1A73E8` | "Du lịch - Đi lại" |
| 22 | `IconGridMore` | `home/1` | Lưới 4 biểu tượng hình học (tròn, vuông, tam giác, thoi) | Xám `--color-text-subtle` (`#8E8E93`) | "Xem thêm dịch vụ" |
| 23 | `IconTabMomo` | `home/1,2,3` | Biểu tượng logo 2 chữ "mo mo" vuông tròn bo góc cho TabBar | Hồng brand `#EC2F95` | TabBar main (tab 1) |
| 24 | `IconTabDiscount` | `home/1,2,3` | Hộp quà thắt nơ ruy băng có dấu phần trăm "%" | Xám `--color-text-subtle` / Hồng khi active | TabBar main (tab 2) |
| 25 | `IconTabQrFloating` | `home/1,2,3` | Khung quét QR 4 góc vuông bo nét dày màu trắng | Trắng `#FFFFFF` trên nền tròn hồng | TabBar main (nút giữa) |
| 26 | `IconTabHistory` | `home/1,2,3` | Tờ biên lai kèm mặt đồng hồ kim ở góc dưới | Xám `--color-text-subtle` / Hồng khi active | TabBar main (tab 4) |
| 27 | `IconTabProfile` | `home/1,2,3` | Vòng tròn chân dung bán thân tối giản (user avatar outline) | Xám `--color-text-subtle` / Hồng khi active | TabBar main (tab 5) |
| 28 | `IconHeadsetSupport` | `nap_rut/1`, `nhan_tien/1` | Tai nghe tổng đài viên CSKH có micro cong ra miệng thoại | Đen xám `#1C1C1E` | ActionCapsule (AppHeader sub) |
| 29 | `IconHeaderHome` | `nap_rut/1`, `nhan_tien/1`, `loading` | Ngôi nhà mái nhọn có cửa chính chữ nhật | Đen xám `#1C1C1E` | ActionCapsule, AppHeader loading |
| 30 | `IconArrowBack` | `nap_rut/1`, `nhan_tien/1`, `loading` | Mũi tên đơn mảnh trỏ sang trái | Đen xám `#1C1C1E` | Nút back AppHeader sub |
| 31 | `IconShieldSecurity` | `home/3`, `nap_rut/1` | Tấm khiên bảo vệ viền hồng 3D có dấu tích kiểm định trung tâm | Hồng brand `#D35D80` / `#EB2F8B` | SecurityNotice |
| 32 | `IconPciDss` | `home/3`, `nap_rut/1` | Khối chữ nhật logo chứng nhận PCI DSS bảo mật thẻ quốc tế | Xanh lục `#00875A` & Xám | SecurityNotice footer |
| 33 | `IconSslGlobalSign` | `home/3`, `nap_rut/1` | Biểu tượng ổ khoá bảo mật chứng chỉ SSL GlobalSign | Xanh dương `#0073B7` & Vàng | SecurityNotice footer |
| 34 | `IconCopy` | `nhan_tien/1` | Hai hình chữ nhật lồng xếp so le biểu thị lệnh sao chép | Hồng brand `#EC2F95` | Sao chép SĐT / STK |
| 35 | `IconVietQrLogo` | `nhan_tien/1` | Logo chữ VietQR cách điệu cờ đỏ sao vàng và khối xanh | Đỏ `#DA251D` & Xanh `#005BAC` | Header thẻ QR nhận tiền |
| 36 | `IconNapasLogo` | `nhan_tien/1` | Logo chữ napas 247 nét nghiêng năng động | Xanh navy `#004B87` & Xanh lá | Header thẻ QR nhận tiền |
| 37 | `IconQrDownload` | `nhan_tien/2` | Mũi tên thẳng đứng trỏ xuống khay ngang tải file | Đen xám `#1C1C1E` | QrActionRow "Tải xuống" |
| 38 | `IconQrSettings` | `nhan_tien/2` | Bánh răng cơ khí 6 cánh biểu thị tuỳ biến cấu hình | Đen xám `#1C1C1E` | QrActionRow "Tuỳ chỉnh" |
| 39 | `IconQrShare` | `nhan_tien/2` | Mũi tên cong góc 45° trỏ ra ngoài biểu thị chia sẻ mạng xã hội | Đen xám `#1C1C1E` | QrActionRow "Chia sẻ" |
| 40 | `IconCoinMomo` | `nhan_tien/2` | Đồng xu tròn màu cam viền nổi có chữ "m" MoMo cách điệu | Cam vàng `#FF6A13` | Giá trị Xu đổi thưởng |
| 41 | `IconVoucherBulb` | `nhan_tien/2` | Bóng đèn sợi đốt phát sáng ý tưởng | Đỏ cam `#FF5A00` | Voucher điện nước |
| 42 | `IconVoucherBill` | `nhan_tien/2` | Cuộn giấy biên lai có dấu gạch ngang thanh toán | Hồng đậm `#F53689` | Voucher hoá đơn |
| 43 | `IconEmptyBox` | `nhan_tien/4` | Chiếc hộp các-tông mở nắp hé lộ luồng hạt ánh sáng toả ra | Xám bạc `#C0C4CC` & Xanh nhạt | EmptyState rỗng lịch sử |
| 44 | `IconVipHexagon` | `nhan_tien/5` | Khối lập phương 3D góc nhìn lục giác mở nắp màu hồng phấn | Hồng phấn `#F9CFE3` & Trắng | Huy hiệu hạng VIP Club |
| 45 | `IconMilestoneGift` | `nhan_tien/5` | Hộp quà nơ vuông 3 biến thể màu (vàng 1tr, bạc 7tr, tím 10tr) | Vàng `#FFB300` / Bạc `#90A4AE` / Tím `#8E24AA` | ProgressBar milestone |
| 46 | `IconVipCrown` | `nhan_tien/5` | Vương miện hoàng gia 3 đỉnh nạm ngọc | Hồng magenta `#BC2479` | Thẻ kích hoạt VIP Club |
| 47 | `IconTabSubHome` | `nhan_tien/1..5` | Ngôi nhà mái đơn giản cho thanh tab miniapp | Hồng `#EC2F95` (active) / Xám | TabBar sub-app (tab 1) |
| 48 | `IconTabSubHistory` | `nhan_tien/1..5` | Mặt đồng hồ kim có mũi tên tròn quay ngược thời gian | Hồng `#EC2F95` (active) / Xám | TabBar sub-app (tab 2) |
| 49 | `IconTabSubCrown` | `nhan_tien/1..5` | Vương miện 3 chóp uốn cong cho tab VIP Club | Hồng `#EC2F95` (active) / Xám | TabBar sub-app (tab 3) |
| 50 | `IconKeypadDelete` | `nap_rut/1` | Khung mũi tên lùi xoá ký tự có dấu nhân "✕" bên trong | Xám đậm `#3C3C43` | Bàn phím số NumericKeypad |

---

## 3. Đo Token từ Pixel thật của Screenshot (Đã duyệt cập nhật)

### 3.1 Bảng kết quả lấy mẫu toạ độ thực tế

Đo đạc bằng Pillow trên Python từ ảnh 828 × 1792 px:

| Tên biến CSS | Ảnh nguồn | Toạ độ (x, y) | Hex đo được | RGB đo được | Đối tượng trên ảnh |
|---|---|---|---|---|---|
| `--t-brand` | `home/1` | (414, 1625) | `#EC2F95` | rgb(236, 47, 149) | Nút QR nổi tròn giữa TabBar main |
| `--t-brand` | `home_2` | (603, 964) | `#E42A8F` | rgb(228, 42, 143) | Nền nút "Vào xem" trên PromoBanner |
| `--t-brand` | `loading` | (350, 798) | `#ED459D` | rgb(237, 69, 157) | Thanh tiến độ hồng trên splash mở miniapp |
| `--t-brand` | `nap_rut_3` | (405, 842) | `#EE2B93` | rgb(238, 43, 147) | Dấu chấm pagination active (pill hồng) |
| `--t-brand-soft` | `nhan_tien_4` | (50, 375) | `#FFF4FA` | rgb(255, 244, 250) | Nền chip lọc "Tất cả" đang chọn (selected) |
| `--t-brand-surface` | `nhan_tien_1` | (100, 1000) | `#FEEBF1` | rgb(254, 235, 241) | Nền hồng nhạt khối nhận tiền sau thẻ QR |
| `--t-brand-border` | `nhan_tien_1` | (25, 550) | `#E962A5` | rgb(233, 98, 165) | Viền hồng thẻ AccountSelectCard/BankAccountCard/chip active |
| `--t-brand-strong` | `nhan_tien_1` | (400, 340) | `#BC2479` | rgb(188, 36, 121) | Nền magenta đậm header thẻ "Ngân hàng nhận" |
| `--t-accent` | `nhan_tien_1` | (636, 267) | `#FB5300` | rgb(251, 83, 0) | Nền cam badge "Mới" cạnh dòng nhận tiền |
| `--t-accent` | `nhan_tien_5` | (75, 450) | `#FA5422` | rgb(250, 84, 34) | Badge cam "0đ" mốc tiến độ VIP |
| `--t-accent` | `home_1` | (630, 450) | `#F18B37` | rgb(241, 139, 55) | Chữ cam "Mở Túi ngay" trong WalletStrip |
| `--t-link` | `home_1` | (350, 550) | `#077CE5` | rgb(7, 124, 229) | Chữ xanh "Trung Tâm Tài Chính của bạn" |
| `--t-link` | `nhan_tien_1` | (468, 1602) | `#1F6FEB` | rgb(31, 111, 235) | Chữ xanh dương "+ Thêm số tiền" dưới QR |
| `--t-bg` | `nap_rut_1` | (20, 320) | `#F2F1F7` | rgb(242, 241, 247) | Nền xám-tím nhạt chuẩn hệ thống iOS |
| `--t-bg` | `home_1` | (20, 1500) | `#F2F1F7` | rgb(242, 241, 247) | Nền app phía sau các khối thẻ card |
| `--t-bg-brand-tint` | `loading` | (20, 600) | `#FDF8FE` | rgb(253, 248, 254) | Nền trắng-hồng nhạt màn splash mở miniapp loading |
| `--t-surface` | `home_1` | (414, 500) | `#FFFFFF` | rgb(255, 255, 255) | Mặt thẻ trắng WalletStrip |
| `--t-text` | `nhan_tien_4` | (400, 645) | `#1C1C1E` | rgb(28, 28, 30) | Chữ tiêu đề chính (iOS text-primary) |
| `--t-text-muted` | `home_3` | (151, 872) | `#6B6B70` | rgb(107, 107, 112) | Chữ phụ subtitle checklist '4 bước đơn giản...', mô tả |
| `--t-text-subtle` | `home_1` | (240, 1729) | `#8E8E93` | rgb(142, 142, 147) | Chữ tab inactive 'Ưu đãi', placeholder input, disclaimer |
| `--t-border` | `nap_rut_2` | (100, 690) | `#E5E5EA` | rgb(229, 229, 234) | Viền xám ô nhập tiền khi chưa focus, divider |
| `--t-danger` | `home_1` | (715, 120) | `#FF3B30` | rgb(255, 59, 48) | Badge đỏ chuông thông báo (iOS system-red) |
| `--t-header-home` (start) | `home_1` | (20, 40) | `#E1F49A` | rgb(225, 244, 154) | Đỉnh gradient xanh lime trang chủ |
| `--t-header-home` (mid) | `home_1` | (20, 480) | `#E7F0C1` | rgb(231, 240, 193) | Chân gradient xanh lime chuyển sang nền xám |
| `--t-header-sub` (start) | `nap_rut_1` | (20, 20) | `#FCCDE1` | rgb(252, 205, 225) | Đỉnh gradient hồng nhạt màn con |
| `--t-header-sub` (mid) | `nap_rut_1` | (20, 270) | `#F8DEEB` | rgb(248, 222, 235) | Vùng chuyển tiếp gradient màn con |
| `--t-card-gold` | `nhan_tien_5` | (200, 840) | `#FFE69B` → `#FEECC8` | rgb(255, 230, 155) | Gradient vàng kim thẻ kích hoạt VIP Club |

### 3.2 Chuẩn hoá Token theo chỉ đạo của Coordinator

1. **Tách token viền xám và viền hồng**:
   - `--t-border: #E5E5EA;` (viền xám trung tính cho card, ô input unfocused, divider).
   - `--t-brand-border: #E962A5;` (viền hồng nổi bật cho thẻ `AccountSelectCard`, thân thẻ `BankAccountCard`, chip filter active).
   - Ánh xạ `--color-brand-border: var(--t-brand-border);` trong `tokens.css`.
   - Trong `neutral.css`: gán `--t-brand-border: #93C5FD;`.

2. **Phân tách cấp bậc màu chữ phụ**:
   - `--t-text-muted: #6B6B70;` (đo trực tiếp tại subtitle checklist `home/3` x=120–420, y=860–890: màu chữ phụ sắc nét, dễ đọc cho subtitle, mô tả nghiệp vụ).
   - `--t-text-subtle: #8E8E93;` (màu xám mờ hơn cho icon/nhãn tab inactive, placeholder ô tìm kiếm, timestamp, thông báo miễn trừ trách nhiệm).
   - Ánh xạ `--color-text-muted` và `--color-text-subtle` trong `tokens.css`.

3. **Phân tách nền màn Splash và nền khối QR**:
   - `--t-bg-brand-tint: #FDF8FE;` (đo tại x=20, y=600 trên màn `loading/`: nền trắng phớt hồng rất tinh tế cho toàn màn hình splash).
   - `--t-brand-surface: #FEEBF1;` (đo tại x=100, y=1000 trên `nhan_tien_1`: nền hồng nhạt rõ nét làm container cho khối nhận tiền QR).
   - Ánh xạ `--color-brand-surface: var(--t-brand-surface);` trong `tokens.css`.

4. **Thẻ VIP Club vàng kim**:
   - `--t-card-gold: linear-gradient(135deg, #FFE69B 0%, #FEE89E 50%, #FEECC8 100%);`
   - Utility: `@utility bg-card-gold { background: var(--card-gold); }`.

5. **Đo đạc chính xác chiều cao SecurityNotice**:
   - Kết quả quét pixel: card bắt đầu tại y=712–720 px, kết thúc tại y=902–911 px.
   - Chiều cao thực tế: **180–182 px = ~90 pt** (không phải 74 pt ước lượng trước đó).

---

## 4. Typography System (Chốt Phương án C + Inter)

Theo chỉ đạo của Coordinator, dự án chính thức chốt **Phương án C kết hợp Inter**:

### 4.1 Cấu hình Font
1. **Gói cài đặt**: Đã cài `@fontsource/inter` phiên bản 5.3.0 hỗ trợ đầy đủ các subset `latin` và `vietnamese`.
2. **Import trong Entry Theme (`theme/index.css`)**:
   ```css
   @import "@fontsource/inter/400.css";
   @import "@fontsource/inter/500.css";
   @import "@fontsource/inter/600.css";
   @import "@fontsource/inter/700.css";
   @import "@fontsource/be-vietnam-pro/400.css";
   @import "@fontsource/be-vietnam-pro/500.css";
   @import "@fontsource/be-vietnam-pro/600.css";
   @import "@fontsource/be-vietnam-pro/700.css";
   ```
3. **Chuỗi Font-Family (`tokens.css`)**:
   ```css
   --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Be Vietnam Pro", system-ui, sans-serif;
   ```
   - *Trên thiết bị Apple (iPhone, iPad, macOS)*: Hệ thống kích hoạt trực tiếp font **Apple SF Pro** nguyên bản của MoMo.
   - *Trên máy tính Windows / Android*: Hệ thống ưu tiên **Inter** (Neo-Grotesque tương đồng SF Pro tới 95%), fallback an toàn qua **Be Vietnam Pro** cho các ký tự tiếng Việt đặc thù.

### 4.2 Hiển thị số tiền chuyên nghiệp (Tabular Numbers)
Đã cấu hình utility trong `tokens.css`:
```css
@utility tabular {
  font-variant-numeric: tabular-nums;
}
```
Mọi con số tiền tệ, phần trăm delta, số lượng đơn hàng và giá trị voucher sẽ được hiển thị với `font-variant-numeric: tabular-nums` (chiều rộng chữ số đồng đều, thẳng cột khi đặt trong bảng hoặc danh sách).
