import { Delta } from './Delta';

export function DeltaGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Delta (▲▼ % với màu ngữ nghĩa)</h3>
        <p className="text-caption text-text-muted mb-3">
          Tăng trưởng màu success (xanh lá), giảm màu danger (đỏ), không đổi màu xám.
        </p>

        <div className="flex flex-col gap-3 max-w-xs">
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-body text-text">Doanh thu tuần này:</span>
            <Delta value={15.4} />
          </div>
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-body text-text">Lượng khách rời bỏ:</span>
            <Delta value={-8.2} />
          </div>
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-body text-text">Giá trị đơn TB:</span>
            <Delta value={0} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeltaGallery;
