import type { StoreGuideId } from '../api/dto';

export const STORE_GUIDES_VERSION = 'guides-2026-12-v1';

export interface StoreGuideEntry {
  title: string;
  content: string;
}

export const STORE_GUIDES: Record<StoreGuideId, StoreGuideEntry> = {
  finance_perks: {
    title: 'Đặc quyền tài chính dành cho cửa hàng',
    content: `Đặc quyền tài chính dành cho cửa hàng trên MoMo Đối tác gồm 3 phần.

1) Vay Nhanh Kinh Doanh
- Khoản vay dựa trên dòng tiền nhận thanh toán QR MoMo của cửa hàng, không cần tài sản đảm bảo.
- Giải ngân trong khoảng 3 phút sau khi hồ sơ được duyệt.
- Lãi suất ưu đãi từ 1,2%/tháng; mức cụ thể tuỳ hồ sơ và được hiển thị rõ trong phần Tính thử khoản vay trước khi chị xác nhận.
- Kỳ hạn có thể chọn trong phần Tính thử khoản vay (ví dụ 12 hoặc 24 tháng).

2) Ví Trả Sau Cửa Hàng
- Hạn mức dự phòng đến 20 triệu đồng để xoay vòng vốn nhập hàng, trả tiền điện nước và nhà cung cấp.
- Miễn lãi đến 45 ngày cho mỗi kỳ thanh toán nếu trả đúng hạn.
- Phí và lãi (nếu có) khi trả trễ được hiển thị trong mục Ví Trả Sau trước khi chị xác nhận sử dụng; Moni không tự nêu con số phí khác.
- Điều kiện mở: tài khoản Đối tác đã xác thực chính chủ bằng CCCD, cửa hàng đang nhận thanh toán qua MoMo, và đồng ý điều khoản của đối tác tài chính. Kết quả xét duyệt hiển thị trong mục Tài khoản → Ví Trả Sau.

3) Nâng hạng hạn mức tự động
- Hạn mức Vay Nhanh và Ví Trả Sau được xét lại định kỳ dựa trên dòng tiền của cửa hàng, không có mức cố định cho mọi cửa hàng.
- Để được xét hạn mức cao hơn: nhận thanh toán MoMo đều ít nhất 15 ngày mỗi tháng, liên kết tài khoản ngân hàng đứng tên Hộ Kinh Doanh, và trả các khoản đúng hạn.
- MoMo không cam kết một mức hạn mức cụ thể; hạn mức mới (nếu có) sẽ được thông báo trong ứng dụng.

Lưu ý: đây là thông tin tham khảo về sản phẩm, không phải đề nghị cho vay. Quyết định vay thuộc về chủ cửa hàng. Câu hỏi ngoài nội dung này: vào Tài khoản → Trung tâm trợ giúp.`,
  },
  hkd_link: {
    title: 'Liên kết tài khoản Hộ Kinh Doanh',
    content: `Liên kết tài khoản ngân hàng đứng tên Hộ Kinh Doanh (HKD) giúp tiền bán hàng qua MoMo rút thẳng về tài khoản của hộ kinh doanh.

Các bước (4 bước):
1. Vào tab Tài khoản → mục "Liên kết tài khoản ngân hàng / HKD" → Quản lý liên kết.
2. Chọn "Thêm tài khoản HKD", rồi chọn ngân hàng đang mở tài khoản đứng tên Hộ Kinh Doanh.
3. Nhập số tài khoản HKD và mã số thuế hoặc số Giấy phép kinh doanh. Thông tin phải trùng khớp với thông tin chủ hộ trên CCCD.
4. Nhập mã OTP ngân hàng gửi về để xác thực và hoàn tất.

Giấy tờ cần chuẩn bị:
- CCCD của chủ hộ (đã dùng để xác thực tài khoản MoMo Đối tác).
- Mã số thuế hoặc Giấy chứng nhận đăng ký Hộ Kinh Doanh.
- Tài khoản ngân hàng đứng tên Hộ Kinh Doanh, đang hoạt động và nhận được OTP.

Phí: liên kết tài khoản HKD không mất phí; rút doanh thu MoMo về tài khoản HKD đã liên kết miễn phí.

Thời gian: liên kết có hiệu lực ngay sau khi xác thực OTP thành công. Tiền được rút về tài khoản HKD theo lịch rút tiền chị cài trong Tài khoản → Cài đặt nhận tiền.

Lợi ích thêm: liên kết tài khoản HKD là một trong các điều kiện để được xét nâng hạn mức tài chính.

Mẹo: nếu chưa kịp mở tài khoản đứng tên HKD, chị vẫn có thể dùng tài khoản cá nhân chính chủ trước và bổ sung tài khoản HKD sau bất kỳ lúc nào.

Nếu thông tin không khớp hoặc không nhận được OTP: kiểm tra lại tên chủ hộ, mã số thuế, số điện thoại đăng ký với ngân hàng; nếu vẫn lỗi, vào Tài khoản → Trung tâm trợ giúp → Gửi yêu cầu hỗ trợ nhanh.`,
  },
  store_account: {
    title: 'Quản lý cửa hàng, phân quyền và tài khoản',
    content: `Hướng dẫn quản lý cửa hàng trong tab Tài khoản của MoMo Đối tác.

1) Quản lý tài khoản nhân viên (thêm nhân viên, phân quyền)
- Vào Tài khoản → Quản lý tài khoản nhân viên → Thêm nhân viên, nhập số điện thoại MoMo của nhân viên và chọn vai trò.
- Vai trò Thu ngân: nhận tiền tại quầy, xem giao dịch nhận tiền trong ca của mình; không xem được doanh thu tổng và không rút tiền.
- Vai trò Quản lý: xem doanh thu, Sổ thu chi và báo cáo của cửa hàng; không rút tiền và không đổi tài khoản nhận tiền.
- Chỉ chủ cửa hàng được rút tiền, đổi tài khoản nhận tiền và thêm hoặc xoá nhân viên.
- Nhân viên nhận lời mời trên ứng dụng MoMo của họ; chủ cửa hàng có thể đổi vai trò hoặc xoá nhân viên bất kỳ lúc nào trong cùng mục.

2) Cài đặt nhận tiền (đổi tài khoản nhận tiền)
- Vào Tài khoản → Cài đặt nhận tiền để chọn nơi nhận tiền: Ví MoMo hoặc tài khoản ngân hàng đã liên kết (cá nhân chính chủ hoặc Hộ Kinh Doanh).
- Muốn đổi sang tài khoản ngân hàng mới: liên kết tài khoản đó trước ở mục Liên kết tài khoản ngân hàng / HKD, rồi chọn lại trong Cài đặt nhận tiền. Việc đổi cần xác thực bằng mật khẩu hoặc OTP.

3) Đăng nhập và bảo mật
- Vào Tài khoản → Đăng nhập và bảo mật để đổi mật khẩu, bật đăng nhập bằng vân tay hoặc khuôn mặt, và xem các thiết bị đang đăng nhập.
- Không chia sẻ mật khẩu hoặc mã OTP cho ai, kể cả nhân viên; nhân viên dùng tài khoản riêng theo vai trò.

4) Quản lý cửa hàng
- Vào Tài khoản → Quản lý cửa hàng để sửa tên hiển thị, địa chỉ, giờ mở cửa và in lại mã QR nhận tiền của cửa hàng.

5) Hồ sơ doanh nghiệp
- Vào Tài khoản → Hồ sơ doanh nghiệp để cập nhật thông tin Hộ Kinh Doanh (mã số thuế, giấy phép kinh doanh). Hồ sơ đầy đủ giúp liên kết tài khoản HKD và xét đặc quyền tài chính nhanh hơn.

Câu hỏi ngoài nội dung này: vào Tài khoản → Trung tâm trợ giúp → Câu hỏi thường gặp hoặc Gửi yêu cầu hỗ trợ nhanh.`,
  },
};

export function getStoreGuide(id: StoreGuideId): StoreGuideEntry;
export function getStoreGuide(id: string): StoreGuideEntry | null;
export function getStoreGuide(id: string): StoreGuideEntry | null {
  return Object.hasOwn(STORE_GUIDES, id) ? STORE_GUIDES[id as StoreGuideId] : null;
}
