import { SectionCard } from './SectionCard';
import { SectionHeader } from './SectionHeader';

export function SectionCardGallery() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">SectionCard</h3>
        <p className="text-caption text-text-muted">
          Thẻ trắng bo góc 16 (rounded-lg), padding 16, đổ bóng card chuẩn, có header tùy chọn.
        </p>
      </div>

      <div className="flex flex-col gap-4 max-w-mobile">
        <SectionCard
          header={
            <SectionHeader
              title="Phim rạp hot"
              action="all"
              onActionClick={() => alert('Xem tất cả phim')}
            />
          }
          footer={
            <p className="text-caption text-text-muted">Cập nhật mỗi thứ Năm hàng tuần</p>
          }
        >
          <div className="py-2">
            <p className="text-body text-text font-medium">Nội dung thẻ SectionCard</p>
            <p className="text-caption text-text-muted mt-1">
              Thẻ được dùng để bọc toàn bộ một nhóm tính năng trên trang chủ và miniapp.
            </p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

export default SectionCardGallery;
