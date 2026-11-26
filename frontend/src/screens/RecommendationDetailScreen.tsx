import { useParams } from 'react-router';
import { MobileFrame } from '@/patterns/MobileFrame';

export function RecommendationDetailScreen() {
  const { id } = useParams<{ id: string }>();

  return (
    <MobileFrame>
      <div className="p-4 flex flex-col gap-4">
        <header className="border-b border-border pb-3">
          <h1 className="text-heading font-bold text-text">Chi tiết đề xuất #{id}</h1>
          <p className="text-caption text-text-muted">Dữ liệu mô phỏng</p>
        </header>
        <div className="bg-surface rounded-md p-4 shadow-card border border-border">
          <p className="text-body text-text">Nội dung đề xuất #{id}</p>
        </div>
      </div>
    </MobileFrame>
  );
}

export default RecommendationDetailScreen;
