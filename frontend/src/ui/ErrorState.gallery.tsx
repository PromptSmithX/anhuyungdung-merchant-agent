import { ErrorState } from './ErrorState';

export function ErrorStateGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">ErrorState Component</h3>
        <p className="text-caption text-text-muted mb-3">
          Thông báo lỗi rõ ràng, không giật gân, kèm nút thử lại hành động.
        </p>
        <div className="border border-border rounded-lg bg-surface max-w-md">
          <ErrorState
            title="Mất kết nối máy chủ"
            message="Đường truyền không ổn định. Vui lòng kiểm tra lại kết nối mạng của bạn."
            onRetry={() => alert('Thử lại')}
          />
        </div>
      </div>
    </div>
  );
}

export default ErrorStateGallery;
