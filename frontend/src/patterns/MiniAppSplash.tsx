import React from 'react';
import { cn } from '@/lib/utils';
import { ProgressBar } from '@/ui/ProgressBar';
import { IconReceiveMoney } from '@/ui/icons';
import { AppHeader } from './AppHeader';

export interface MiniAppSplashProps {
  appName?: string;
  headerTitle?: string;
  appDescription?: string;
  icon?: React.ReactNode;
  progress?: number;
  onBack?: () => void;
  onHome?: () => void;
  /** Chừa 44pt đầu cho status bar (giả lập). */
  statusBar?: boolean;
  className?: string;
}

/**
 * 2 lớp sóng đáy splash (loading_1): bắt đầu ~70-75% chiều cao, lớp sau nhạt, lớp trước hồng đặc (#F9D7E8)
 * lấp kín tới đáy. Co giãn theo bề ngang (preserveAspectRatio none).
 */
function SplashBottomWaves() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-7/22 pointer-events-none select-none z-10" aria-hidden="true">
      {/* Lớp sau: nhạt */}
      <svg viewBox="0 0 414 285" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <path
          d="M0 12 C 50 4, 110 0, 150 0 C 220 0, 260 14, 300 10 S 380 8, 414 10 L414 285 L0 285 Z"
          className="fill-splash-wave-back"
        />
        {/* Lớp trước: hồng đặc */}
        <path
          d="M0 18 C 40 30, 90 36, 150 36 C 210 36, 250 9, 300 9 C 340 9, 380 28, 414 36 L414 285 L0 285 Z"
          className="fill-splash-wave"
        />
      </svg>
    </div>
  );
}

/**
 * MiniAppSplash: màn chờ mở miniapp, mô phỏng loading_1.
 * - Nền bg-brand-tint, header splash (back tròn + tiêu đề + home tròn)
 * - Khối nội dung tâm ~37% chiều cao: icon tile 60pt, tên 18pt bold, mô tả 16pt muted, progress 118×7pt
 * - 2 lớp sóng hồng ở đáy bắt đầu ở ~70-75% chiều cao
 */
export function MiniAppSplash({
  appName = 'Nhận tiền',
  headerTitle,
  appDescription = 'Nhận tiền từ mọi Ví điện tử và Ngân hàng',
  icon,
  progress = 44,
  onBack,
  onHome,
  statusBar = false,
  className,
}: MiniAppSplashProps) {
  const displayHeaderTitle = headerTitle !== undefined ? headerTitle : appName;

  return (
    <div
      className={cn(
        'relative w-full h-full min-h-screen bg-bg-brand-tint flex flex-col overflow-hidden select-none',
        className
      )}
    >
      <div className="relative z-20 w-full">
        <AppHeader
          variant="splash"
          title={displayHeaderTitle}
          statusBar={statusBar}
          onBack={onBack}
          onHome={onHome}
        />
      </div>

      <div className="flex-4" />

      <div className="relative z-20 flex flex-col items-center px-14">
        <div className="w-15 h-15 rounded-lg bg-surface flex items-center justify-center text-brand shrink-0">
          {icon || <IconReceiveMoney size={40} />}
        </div>

        <h1 className="mt-2.5 text-subheading font-bold text-text text-center leading-6">{appName}</h1>

        <p className="mt-2 text-title text-text-muted text-center leading-snug">{appDescription}</p>

        <div className="mt-3 w-splash-progress">
          <ProgressBar value={progress} max={100} className="h-splash-progress" />
        </div>
      </div>

      <div className="flex-9" />

      <SplashBottomWaves />
    </div>
  );
}
