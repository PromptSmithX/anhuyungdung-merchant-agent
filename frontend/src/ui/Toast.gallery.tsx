import { useState } from 'react';
import { ToastProvider, Toast, ToastTitle, ToastDescription, ToastViewport } from './Toast';
import { Button } from './Button';

export function ToastGallery() {
  const [openDefault, setOpenDefault] = useState(false);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openBrand, setOpenBrand] = useState(false);

  return (
    <ToastProvider swipeDirection="up">
      <div className="flex flex-col gap-6 p-4">
        <div>
          <h3 className="text-title font-bold text-text mb-2">Toast Notifications (Radix)</h3>
          <p className="text-caption text-text-muted mb-3">
            Thông báo popup xuất hiện đỉnh màn hình với hiệu ứng trượt êm ái.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button size="sm" variant="secondary" onClick={() => setOpenDefault(true)}>
              Hiện Toast Mặc định
            </Button>
            <Button size="sm" variant="primary" onClick={() => setOpenSuccess(true)}>
              Hiện Toast Thành công
            </Button>
            <Button size="sm" variant="primary" shape="pill" onClick={() => setOpenBrand(true)}>
              Hiện Toast Brand
            </Button>
          </div>

          <Toast open={openDefault} onOpenChange={setOpenDefault}>
            <ToastTitle>Tính năng minh hoạ</ToastTitle>
            <ToastDescription>Tính năng này đang trong quá trình phát triển.</ToastDescription>
          </Toast>

          <Toast open={openSuccess} onOpenChange={setOpenSuccess} variant="success">
            <ToastTitle>Nạp tiền thành công</ToastTitle>
            <ToastDescription>Đã nạp 500.000 ₫ vào Ví MoMo.</ToastDescription>
          </Toast>

          <Toast open={openBrand} onOpenChange={setOpenBrand} variant="brand">
            <ToastTitle>Đã áp dụng ưu đãi</ToastTitle>
            <ToastDescription>Mã giảm 20.000 ₫ đã được lưu vào ví.</ToastDescription>
          </Toast>

          <ToastViewport />
        </div>
      </div>
    </ToastProvider>
  );
}

export default ToastGallery;
