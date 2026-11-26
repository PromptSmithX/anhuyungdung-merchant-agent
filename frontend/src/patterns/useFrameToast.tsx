import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Toast, ToastProvider, ToastTitle, ToastViewport } from '@/ui/Toast';

export interface FrameToastApi {
  /** Hiện toast với nội dung tuỳ ý. */
  show: (message: string) => void;
  /** Toast chuẩn cho nút chưa có màn: "<Tên>: Sắp ra mắt". */
  comingSoon: (label: string) => void;
  /** Đặt vào prop `overlay` của MobileFrame. */
  host: ReactNode;
}

/**
 * useFrameToast: helper toast chung, nằm trọn trong khung điện thoại (host đặt ở slot `overlay`).
 */
export function useFrameToast(): FrameToastApi {
  const [message, setMessage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const show = useCallback((msg: string) => {
    setMessage(msg);
    setOpen(false);
    setTimeout(() => setOpen(true), 10);
  }, []);

  const comingSoon = useCallback((label: string) => show(`${label}: Sắp ra mắt`), [show]);

  const host = useMemo(
    () => (
      <ToastProvider swipeDirection="up">
        {message && (
          <Toast variant="dark" open={open} onOpenChange={setOpen} duration={2200}>
            <ToastTitle>{message}</ToastTitle>
          </Toast>
        )}
        <ToastViewport />
      </ToastProvider>
    ),
    [message, open]
  );

  return { show, comingSoon, host };
}
