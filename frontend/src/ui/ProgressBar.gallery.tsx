import { ProgressBar } from './ProgressBar';

export function ProgressBarGallery() {
  return (
    <div className="flex flex-col gap-8 p-4 max-w-md">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Linear Progress</h3>
        <div className="flex flex-col gap-3">
          <ProgressBar value={25} />
          <ProgressBar value={60} />
          <ProgressBar value={100} />
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">
          Milestone Variant (nhan_tien/5 VIP style)
        </h3>
        <p className="text-caption text-text-muted mb-4">
          Không có node ở mốc 0, node là slot icon huy hiệu lục giác (vàng/bạc/tím), nhãn mốc "0 1tr 7tr 10tr" chữ đen đậm không khoảng trắng, bubble cam bo ~6px chóp nhọn trỏ xuống trên đầu ray xám dày ~8pt.
        </p>

        <div data-shot="progressbar_milestone" className="p-4 bg-surface rounded-lg border border-border">
          <ProgressBar
            variant="milestone"
            value={0}
            max={10_000_000}
            formatValue={() => '0đ'}
            milestones={[
              { value: 0, label: '0' },
              { value: 1_000_000, label: '1tr' },
              { value: 7_000_000, label: '7tr' },
              { value: 10_000_000, label: '10tr' },
            ]}
          />
        </div>

        <div className="p-4 bg-surface rounded-lg border border-border mt-6">
          <ProgressBar
            variant="milestone"
            value={3_500_000}
            max={10_000_000}
            formatValue={() => '3,5tr'}
            milestones={[
              { value: 0, label: '0' },
              { value: 1_000_000, label: '1tr' },
              { value: 7_000_000, label: '7tr' },
              { value: 10_000_000, label: '10tr' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

export default ProgressBarGallery;
