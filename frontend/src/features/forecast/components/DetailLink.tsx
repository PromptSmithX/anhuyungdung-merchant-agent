import { useInRouterContext, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface DetailLinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  /** Ghi đè điều hướng mặc định (vd. trong test hoặc ngoài router). */
  onNavigate?: (to: string) => void;
}

function DetailButton({
  className,
  onClick,
  children,
}: {
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1 min-h-11 text-body font-semibold text-brand cursor-pointer active:opacity-70',
        className
      )}
    >
      {children}
      <span aria-hidden="true">›</span>
    </button>
  );
}

function RouterDetailLink({ to, children, className, onNavigate }: DetailLinkProps) {
  const navigate = useNavigate();
  return (
    <DetailButton className={className} onClick={() => (onNavigate ? onNavigate(to) : navigate(to))}>
      {children}
    </DetailButton>
  );
}

/** Liên kết "Xem chi tiết": dùng router khi có, nếu không thì chỉ gọi onNavigate. */
export function DetailLink(props: DetailLinkProps) {
  const inRouter = useInRouterContext();
  if (inRouter) return <RouterDetailLink {...props} />;
  return (
    <DetailButton className={props.className} onClick={() => props.onNavigate?.(props.to)}>
      {props.children}
    </DetailButton>
  );
}
