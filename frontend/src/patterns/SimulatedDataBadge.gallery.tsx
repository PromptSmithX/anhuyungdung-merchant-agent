import { SimulatedDataBadge } from './SimulatedDataBadge';

export function SimulatedDataBadgeGallery() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">SimulatedDataBadge</h3>
        <p className="text-caption text-text-muted">
          Nhãn định danh dữ liệu mô phỏng nhỏ gọn ở góc màn hình.
        </p>
      </div>

      <div className="p-4 bg-surface rounded-lg border border-border shadow-xs flex flex-wrap gap-4 items-center">
        <SimulatedDataBadge label="Dữ liệu mô phỏng" dotColor="accent" />
        <SimulatedDataBadge label="Demo Mock Data" dotColor="brand" />
        <SimulatedDataBadge label="Chế độ kiểm thử" dotColor="warning" />
      </div>
    </div>
  );
}

export default SimulatedDataBadgeGallery;
