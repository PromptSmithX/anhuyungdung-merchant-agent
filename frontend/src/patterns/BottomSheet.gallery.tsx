import { useState } from 'react';
import { BottomSheet } from './BottomSheet';
import { Button } from '@/ui/Button';

export function BottomSheetGallery() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">BottomSheet</h3>
        <p className="text-caption text-text-muted">
          Hộp thoại trượt từ dưới lên (Radix Dialog), bo góc trên 16pt, tay nắm kéo, tiêu đề và nút đóng.
        </p>
      </div>

      <div className="p-4 bg-surface rounded-lg border border-border shadow-xs max-w-mobile">
        <Button onClick={() => setOpen(true)}>Mở BottomSheet Demo</Button>

        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          title="Chọn nguồn tiền thanh toán"
          description="Các tài khoản liên kết khả dụng"
          footer={
            <Button
              className="w-full"
              onClick={() => setOpen(false)}
            >
              Xác nhận
            </Button>
          }
        >
          <div className="flex flex-col gap-3 py-2">
            {['Ví MoMo (0đ)', 'Ngân hàng Vietcombank (•••• 1234)', 'Túi Thần Tài (Sinh lời 4%/năm)'].map(
              (src, i) => (
                <div
                  key={i}
                  className="p-3 bg-bg hover:bg-brand-soft rounded-md border border-border flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="text-body font-semibold text-text">{src}</span>
                  <span className="text-caption text-link font-medium">Chọn</span>
                </div>
              )
            )}
          </div>
        </BottomSheet>
      </div>
    </div>
  );
}

export default BottomSheetGallery;
