import { MobileFrame } from '@/patterns/MobileFrame';

export function InsightsScreen() {
  return (
    <MobileFrame>
      <div className="p-4 flex flex-col gap-4">
        <header className="border-b border-border pb-3">
          <h1 className="text-heading font-bold text-text">Tổng quan kinh doanh</h1>
          <p className="text-caption text-text-muted">Dữ liệu mô phỏng</p>
        </header>
        <div className="bg-surface rounded-md p-4 shadow-card border border-border">
          <p className="text-body text-text">KPI, heatmap, dự báo doanh thu</p>
        </div>
      </div>
    </MobileFrame>
  );
}

export default InsightsScreen;
