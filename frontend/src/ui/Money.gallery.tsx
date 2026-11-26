import { Money } from './Money';

export function MoneyGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Sizes (tabular numbers)</h3>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-caption text-text-muted">Caption:</span>
            <Money value={50000} size="caption" />
          </div>
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-caption text-text-muted">Body:</span>
            <Money value={250000} size="body" />
          </div>
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-caption text-text-muted">Title:</span>
            <Money value={1250000} size="title" />
          </div>
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-caption text-text-muted">Subheading:</span>
            <Money value={5000000} size="subheading" />
          </div>
          <div className="flex items-center justify-between border-b border-border/40 py-1">
            <span className="text-caption text-text-muted">Display:</span>
            <Money value={150000000} size="display" />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Compact & Colored</h3>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between py-1">
            <span className="text-body text-text">Doanh thu (rút gọn):</span>
            <Money value={1250000000} compact size="title" />
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-body text-text">Lợi nhuận (tăng):</span>
            <Money value={3500000} colored sign size="title" />
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-body text-text">Chi phí phát sinh:</span>
            <Money value={-1200000} colored size="title" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default MoneyGallery;
