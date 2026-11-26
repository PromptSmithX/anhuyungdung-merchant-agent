import { EmptyState } from './EmptyState';
import { Button } from './Button';
import { Gift, Search } from 'lucide-react';

export function EmptyStateGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">nhan_tien/4 Empty State Style</h3>
        <p className="text-caption text-text-muted mb-3">
          Hộp quà / icon minh hoạ căn giữa, tiêu đề đậm tối màu, mô tả phụ và nút hành động.
        </p>
        <div className="border border-border rounded-lg bg-surface max-w-md">
          <EmptyState
            illustration={
              <div className="w-24 h-24 rounded-2xl bg-brand-soft text-brand flex items-center justify-center">
                <Gift className="w-12 h-12" />
              </div>
            }
            title="Chưa có giao dịch nhận tiền nào"
            description="Mọi khoản thanh toán nhận qua mã QR hoặc số MoMo sẽ hiển thị tại đây."
            action={
              <Button size="sm" variant="primary" shape="pill">
                Tạo mã nhận tiền ngay
              </Button>
            }
          />
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Search Empty State</h3>
        <div className="border border-border rounded-lg bg-surface max-w-md">
          <EmptyState
            illustration={
              <div className="w-16 h-16 rounded-full bg-bg text-text-muted flex items-center justify-center">
                <Search className="w-8 h-8" />
              </div>
            }
            title="Không tìm thấy kết quả"
            description="Vui lòng thử tìm kiếm với từ khoá hoặc điều kiện lọc khác."
          />
        </div>
      </div>
    </div>
  );
}

export default EmptyStateGallery;
