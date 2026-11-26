import { toolSchemas } from '@/contracts';
import draftRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/draft_campaign.json';
import { RecommendationCard } from './RecommendationCard';

const draft = toolSchemas.draft_campaign.output.parse(draftRaw);
const noop = () => undefined;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide">{title}</h4>
      {children}
    </section>
  );
}

export function RecommendationCardGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 bg-bg">
      <Block title="Full · Chờ duyệt">
        <RecommendationCard data={draft} onApprove={noop} onEdit={noop} onDismiss={noop} />
      </Block>
      <Block title="Full · Đã duyệt">
        <RecommendationCard data={draft} status="approved" />
      </Block>
      <Block title="Compact (trong chat)">
        <div className="max-w-[300px]">
          <RecommendationCard data={draft} compact onApprove={noop} onEdit={noop} onDismiss={noop} onViewDetails={noop} />
        </div>
      </Block>
      <Block title="Loading">
        <RecommendationCard loading />
      </Block>
      <Block title="Empty">
        <RecommendationCard />
      </Block>
      <Block title="Error">
        <RecommendationCard error={new Error('x')} onRetry={noop} />
      </Block>
    </div>
  );
}

export default RecommendationCardGallery;
