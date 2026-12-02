## Frontend rules
0. Chỉ tạo/sửa file trong `frontend/`. `screenshot/` chỉ đọc. Không tạo `backend/` hay code server.
1. Style: chỉ dùng token (CSS variables / class Tailwind ánh xạ token). Cấm hex/rgb trong component,
   cấm arbitrary value kiểu `p-[13px]`, `text-[#E0157E]`.
2. Không tạo component mới khi đã có cái gần giống → thêm `variant`/prop. Tạo mới thì phải thêm vào gallery.
3. Tuân thủ luật import ở mục 3 (có ESLint chặn). Feature không import feature khác.
4. Chỉ import một feature qua `features/<name>/index.ts`, cấm deep import.
5. Component UI nhận dữ liệu qua props, không fetch. Chỉ hook trong `features/*/hooks` được gọi DataSource.
6. Mọi dữ liệu từ ngoài (mock JSON, API, stream) phải parse qua schema Zod trong `src/contracts`.
7. Mọi số tiền/ngày/phần trăm hiển thị qua `lib/format` (vi-VN). Không `toFixed` rải rác.
8. Mỗi component hiển thị dữ liệu phải có 3 trạng thái: loading (Skeleton), empty, error.
9. Code từ screenshot: liệt kê component sẽ dùng/tạo TRƯỚC, chờ người duyệt, rồi mới code.
10. Mục tiêu là GIỐNG app MoMo nhất có thể (bài dự thi cho MoMo): icon tiện ích, icon tab bar, logo "mo mo"
    được VẼ LẠI bằng SVG trong `src/ui/icons/` theo screenshot (không crop ảnh chụp). Không dùng tên cửa hàng thật.
    App không hiển thị nhãn 'Dữ liệu mô phỏng' (bản dự thi); không dùng từ mô phỏng/giả lập/demo trong UI.
10b. Screenshot chứa dữ liệu thật (họ tên, SĐT, mã QR, poster phim, logo MoMo/VietQR/napas/PCI).
    TUYỆT ĐỐI không chép tên/SĐT/QR/poster thật vào code, fixture hay asset: tên/SĐT dùng giá trị giả,
    QR dùng ảnh giả lập, poster dùng ảnh minh hoạ tự tạo. Logo (MoMo, VietQR, napas…) vẽ lại SVG theo luật 10.
11. Không chứa API key nào trong code frontend.
12. Xong mỗi task: `pnpm lint && pnpm typecheck && pnpm test` phải xanh.
