import { AppShell } from './AppShell';
import { AppHeader } from './AppHeader';
import { TabBar } from './TabBar';
import { SectionCard } from './SectionCard';
import { SectionHeader } from './SectionHeader';

export function AppShellGallery() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">AppShell</h3>
        <p className="text-caption text-text-muted">
          Khung tổng hợp cấu trúc màn hình: Header + Vùng cuộn + TabBar + SimulatedDataBadge góc.
        </p>
      </div>

      <div className="border border-border rounded-lg overflow-hidden bg-bg max-w-mobile shadow-card">
        <AppShell
          useMobileFrame={false}
          header={<AppHeader variant="sub" title="Trợ thủ kinh doanh" />}
          tabBar={<TabBar variant="sub-app" activePath="/" />}
          showSimulatedBadge={true}
          style={{ height: 500 }}
        >
          <div className="p-4 flex flex-col gap-4">
            <SectionCard
              header={<SectionHeader title="Hiệu quả kinh doanh" action="all" />}
            >
              <p className="text-body text-text">
                Khối nội dung cuộn bên trong AppShell.
              </p>
              <p className="text-caption text-text-muted mt-1">
                TabBar và Header được giữ cố định (sticky). Góc dưới có nhãn Dữ liệu mô phỏng.
              </p>
            </SectionCard>

            <SectionCard header={<SectionHeader title="Đề xuất hôm nay" />}>
              <div className="p-3 bg-brand-soft rounded-md border border-brand-border text-caption text-brand">
                12 khách VIP có nguy cơ rời bỏ. Nhấn để tạo chiến dịch chăm sóc.
              </div>
            </SectionCard>
          </div>
        </AppShell>
      </div>
    </div>
  );
}

export default AppShellGallery;
