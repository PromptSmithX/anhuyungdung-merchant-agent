import { SectionHeader } from './SectionHeader';

export function SectionHeaderGallery() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">SectionHeader</h3>
        <p className="text-caption text-text-muted">
          Tiêu đề khối nội dung chuẩn MoMo (18–20pt bold, chevron tròn xám, menu "…" hoặc link "Xem tất cả").
        </p>
      </div>

      <div className="p-4 bg-surface rounded-lg border border-border shadow-xs flex flex-col gap-4">
        {/* With Xem tất cả */}
        <SectionHeader
          title="Đáng xem tuần này"
          action="all"
          actionLabel="Xem tất cả ›"
          onActionClick={() => alert('Xem tất cả')}
        />

        {/* With menu dots */}
        <SectionHeader
          title="Dịch vụ yêu thích"
          subtitle="Các tính năng được sử dụng nhiều nhất"
          action="menu"
          onActionClick={() => alert('Menu clicked')}
        />

        {/* Simple without action */}
        <SectionHeader
          title="Bắt đầu cùng MoMo"
          subtitle="4 bước đơn giản để trải nghiệm trọn vẹn"
          action="none"
        />
      </div>
    </div>
  );
}

export default SectionHeaderGallery;
