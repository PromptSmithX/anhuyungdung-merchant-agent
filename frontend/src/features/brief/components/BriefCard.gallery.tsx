import { MorningBriefOutputSchema } from '@/contracts';
import raw from '@/data/mock/fixtures/tiem-banh-an-nhien/morning_brief.json';
import { BriefCard, BriefCardSkeleton, BriefCardEmpty, BriefCardError } from './BriefCard';

const data = MorningBriefOutputSchema.parse(raw);

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-caption font-bold text-text-muted uppercase mt-2">{children}</h3>;
}

export function BriefCardGallery() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-bg">
      <Label>BriefCard — đầy đủ</Label>
      <BriefCard data={data} />
      <Label>BriefCard — compact (trong chat)</Label>
      <div className="w-72">
        <BriefCard data={data} compact />
      </div>
      <Label>Loading</Label>
      <BriefCardSkeleton />
      <Label>Empty</Label>
      <BriefCardEmpty />
      <Label>Error</Label>
      <BriefCardError onRetry={() => undefined} />
    </div>
  );
}

export default BriefCardGallery;
