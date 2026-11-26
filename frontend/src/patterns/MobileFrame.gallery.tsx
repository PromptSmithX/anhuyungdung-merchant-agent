import { MobileFrame } from './MobileFrame';

export function MobileFrameGallery() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">MobileFrame</h3>
        <p className="text-caption text-text-muted">
          Khung mô phỏng màn hình thiết bị di động (max 430px, căn giữa, status bar 44pt, QR đồng hành trên desktop).
        </p>
      </div>

      <div className="border border-border rounded-lg overflow-hidden p-4 bg-bg">
        <MobileFrame
          showCompanionQr={true}
          companionQrTitle="Mở MoMo Merchant"
          companionQrSubtitle="Quét mã QR để kiểm tra trên điện thoại thật"
        >
          <div className="p-4 flex flex-col gap-3">
            <div className="p-3 bg-surface rounded-md border border-border shadow-card">
              <h4 className="text-body font-bold text-text">Khung ứng dụng di động</h4>
              <p className="text-caption text-text-muted mt-1">
                Kích thước chuẩn 414 × 896 pt. Hỗ trợ hiển thị status bar giả lập trên desktop và padding safe-area trên thiết bị thật.
              </p>
            </div>
            <div className="p-3 bg-brand-soft border border-brand-border rounded-md text-caption text-brand font-medium">
              Phần thân màn hình có scroll riêng biệt, không tràn ra nền desktop.
            </div>
          </div>
        </MobileFrame>
      </div>
    </div>
  );
}

export default MobileFrameGallery;
