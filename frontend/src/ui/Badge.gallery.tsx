import { Badge } from './Badge';

export function BadgeGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Badge Variants</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="accent">Mới</Badge>
          <Badge variant="brand">Hot</Badge>
          <Badge variant="success">Hoàn thành</Badge>
          <Badge variant="warning">Đang chờ</Badge>
          <Badge variant="danger">Khẩn cấp</Badge>
          <Badge variant="neutral">Nhãn</Badge>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Dot & Count Badges</h3>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-body text-text">Chấm thông báo:</span>
            <Badge variant="dot" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-body text-text">Số lượng:</span>
            <Badge variant="count" count={5} />
            <Badge variant="count" count={99} />
            <Badge variant="count" count={128} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BadgeGallery;
