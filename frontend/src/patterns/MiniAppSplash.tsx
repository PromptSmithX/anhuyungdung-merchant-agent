import React from 'react';
import { cn } from '@/lib/utils';
import { ProgressBar } from '@/ui/ProgressBar';
import { IconReceiveMoney } from '@/ui/icons';
import { AppHeader } from './AppHeader';

export interface MiniAppSplashProps {
  appName?: string;
  appDescription?: string;
  icon?: React.ReactNode;
  progress?: number;
  onBack?: () => void;
  onHome?: () => void;
  className?: string;
}

/**
 * 2 Lớp sóng trang trí SVG ở đáy màn hình splash (loading/)
 */
function SplashBottomWaves() {
  return (
    <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden pointer-events-none select-none z-10">
      <svg
        viewBox="0 0 414 160"
        className="w-full h-36"
        preserveAspectRatio="none"
        fill="none"
      >
        {/* Lớp sóng 1 (phía sau): Hồng nhạt brand-surface */}
        <path
          d="M 0 55 C 80 20, 160 85, 250 45 C 330 15, 380 50, 414 30 L 414 160 L 0 160 Z"
          fill="var(--color-brand-surface)"
        />

        {/* Lớp sóng 2 (phía trước): Hồng dịu brand-soft */}
        <path
          d="M 0 85 C 95 60, 190 110, 290 80 C 355 55, 390 85, 414 70 L 414 160 L 0 160 Z"
          fill="var(--color-brand-soft)"
          opacity="0.95"
        />
      </svg>
    </div>
  );
}

/**
 * MiniAppSplash: Màn hình chờ mở miniapp mô phỏng chính xác screenshot `loading/`
 * - Toàn màn hình nền `--color-bg-brand-tint` (`#FDF8FE`)
 * - Header splash với nút back và home tròn riêng biệt
 * - Icon ứng dụng trong ô vuông trắng bo góc có bóng đổ nhẹ
 * - Tên app 20pt bold (`text-heading font-bold text-text`)
 * - Mô tả 2 dòng muted căn giữa
 * - ProgressBar hồng brand chạy
 * - 2 lớp sóng hồng SVG mềm mại ở đáy
 */
export function MiniAppSplash({
  appName = 'Nhận tiền',
  appDescription = 'Giải pháp nhận tiền thanh toán tức thì qua mã QR ngân hàng hoặc MoMo',
  icon,
  progress = 70,
  onBack,
  onHome,
  className,
}: MiniAppSplashProps) {
  return (
    <div
      className={cn(
        'relative w-full h-full min-h-screen bg-bg-brand-tint flex flex-col justify-between overflow-hidden select-none',
        className
      )}
    >
      {/* Top Header with separate round Back and Home buttons */}
      <div className="relative z-20 w-full">
        <AppHeader variant="splash" onBack={onBack} onHome={onHome} />
      </div>

      {/* Center Hero Information */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 -mt-10">
        {/* App Icon Container */}
        <div className="w-16 h-16 rounded-md bg-surface border border-border/60 shadow-card flex items-center justify-center mb-5 text-brand shrink-0">
          {icon || <IconReceiveMoney size={36} />}
        </div>

        {/* App Name */}
        <h1 className="text-heading font-bold text-text text-center tracking-tight mb-2">
          {appName}
        </h1>

        {/* 2-line Description */}
        <p className="text-body text-text-muted text-center max-w-xs leading-relaxed mb-6">
          {appDescription}
        </p>

        {/* Brand Pink Progress Bar */}
        <div className="w-32 mx-auto">
          <ProgressBar value={progress} max={100} className="h-1.5" />
        </div>
      </div>

      {/* Bottom Decorative Pink Waves */}
      <SplashBottomWaves />
    </div>
  );
}
