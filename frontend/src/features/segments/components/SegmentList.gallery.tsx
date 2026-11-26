import { SegmentCustomersOutputSchema } from '@/contracts';
import raw from '@/data/mock/fixtures/tiem-banh-an-nhien/segment_customers.json';
import { SegmentList, SegmentListSkeleton, SegmentListEmpty, SegmentListError } from './SegmentList';

const data = SegmentCustomersOutputSchema.parse(raw);

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-caption font-bold text-text-muted uppercase mt-2">{children}</h3>;
}

export function SegmentListGallery() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-bg">
      <Label>SegmentList — đầy đủ</Label>
      <SegmentList data={data} />
      <Label>SegmentList — compact</Label>
      <div className="w-72">
        <SegmentList data={data} compact />
      </div>
      <Label>Loading</Label>
      <SegmentListSkeleton />
      <Label>Empty</Label>
      <SegmentListEmpty />
      <Label>Error</Label>
      <SegmentListError onRetry={() => undefined} />
    </div>
  );
}

export default SegmentListGallery;
