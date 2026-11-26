import { MobileFrame } from '@/patterns/MobileFrame';

export function HomeScreen() {
  return (
    <MobileFrame>
      <div className="p-4 flex flex-col gap-4">
        <header className="border-b border-border pb-3">
          <h1 className="text-heading font-bold text-brand">MoMo Merchant</h1>
          <p className="text-caption text-text-muted">Dữ liệu mô phỏng</p>
        </header>
        <div className="bg-surface rounded-md p-4 shadow-card border border-border">
          <p className="text-body font-semibold text-text">Trợ thủ kinh doanh MoMo</p>
          <p className="text-caption text-text-muted mt-1">
            Chào mừng bạn đến với miniapp đồng hành tiểu thương.
          </p>
        </div>
      </div>
    </MobileFrame>
  );
}

export default HomeScreen;
