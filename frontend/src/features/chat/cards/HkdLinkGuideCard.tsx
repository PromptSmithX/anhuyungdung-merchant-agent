import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/Button';

export interface HkdLinkGuideCardProps {
  onNavigate?: (path: string) => void;
  className?: string;
}

interface GuideStep {
  step: number;
  title: string;
  description: ReactNode;
}

const GUIDE_STEPS: readonly GuideStep[] = [
  {
    step: 1,
    title: 'Mở mục Quản lý liên kết',
    description: (
      <>
        Tại Chủ cửa hàng, vào tab <strong>Tài khoản</strong> → chọn{' '}
        <strong>Liên kết tài khoản ngân hàng / HKD</strong>.
      </>
    ),
  },
  {
    step: 2,
    title: 'Chọn Thêm tài khoản HKD',
    description: 'Chọn ngân hàng đang mở tài khoản đứng tên Hộ Kinh Doanh của chị.',
  },
  {
    step: 3,
    title: 'Nhập thông tin & đối chiếu',
    description: 'Nhập số tài khoản HKD, mã số thuế / GPKD trùng khớp thông tin chủ hộ trên CCCD.',
  },
  {
    step: 4,
    title: 'Xác thực OTP & hoàn tất',
    description:
      'Nhập mã OTP từ ngân hàng để kích hoạt. Doanh thu MoMo sẽ rút thẳng về TK HKD miễn phí.',
  },
];

/** Static intro card for the ep07 "Liên kết TK HKD" chat topic. */
export function HkdLinkGuideCard({ onNavigate, className }: HkdLinkGuideCardProps) {
  return (
    <div className={cn('w-full flex flex-col gap-3', className)}>
      <p className="text-body text-text leading-relaxed">
        Đây là hướng dẫn <strong>4 bước đơn giản</strong> để chị thêm liên kết tài khoản Hộ Kinh
        Doanh (HKD), giúp tách bạch dòng tiền và tăng hạn mức ưu đãi:
      </p>

      <article
        aria-label="Hướng dẫn liên kết tài khoản HKD"
        className="w-full bg-surface rounded-lg p-4 border border-border shadow-card flex flex-col gap-3 text-text"
      >
        {GUIDE_STEPS.map((item) => (
          <div key={item.step} className="flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-full bg-brand text-brand-fg text-caption font-bold flex items-center justify-center shrink-0 tabular-nums">
              {item.step}
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="text-body font-bold text-text">{item.title}</h2>
              <p className="text-caption text-text-muted mt-0.5 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </article>

      <div className="bg-brand-soft/60 border border-brand-border/30 rounded-lg p-3">
        <p className="text-caption text-text leading-relaxed">
          <strong className="text-brand">Mẹo từ Moni:</strong> Nếu chưa kịp mở tài khoản đứng tên
          HKD, chị vẫn có thể dùng tài khoản cá nhân chính chủ trước và bổ sung sau bất kỳ lúc nào.
        </p>
      </div>

      <Button
        type="button"
        variant="primary"
        size="lg"
        shape="pill"
        onClick={() => onNavigate?.('/doi-tac/tai-khoan')}
        className="gap-1.5 text-body cursor-pointer"
      >
        <span>Đi tới Tài khoản để liên kết</span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </Button>
    </div>
  );
}
