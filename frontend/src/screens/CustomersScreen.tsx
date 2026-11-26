import { MobileFrame } from '@/patterns/MobileFrame';

export function CustomersScreen() {
  return (
    <MobileFrame>
      <div className="p-4 flex flex-col gap-4">
        <header className="border-b border-border pb-3">
          <h1 className="text-heading font-bold text-text">Khách hàng</h1>
          <p className="text-caption text-text-muted">Dữ liệu mô phỏng</p>
        </header>
        <div className="bg-surface rounded-md p-4 shadow-card border border-border">
          <p className="text-body text-text">Phân nhóm và khách hàng có nguy cơ rời bỏ</p>
        </div>
      </div>
    </MobileFrame>
  );
}

export default CustomersScreen;
