import { toolSchemas } from '@/contracts';
import raw from '@/data/mock/fixtures/tiem-banh-an-nhien/measure_campaign.json';
import { CampaignResultCard } from './CampaignResultCard';

const data = toolSchemas.measure_campaign.output.parse(raw);

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide">{title}</h4>
      {children}
    </section>
  );
}

export function CampaignResultCardGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 bg-bg">
      <Block title="Full">
        <CampaignResultCard data={data} />
      </Block>
      <Block title="Compact (trong chat)">
        <div className="max-w-[300px]">
          <CampaignResultCard data={data} compact onViewDetails={() => undefined} />
        </div>
      </Block>
      <Block title="Loading">
        <CampaignResultCard loading />
      </Block>
      <Block title="Empty">
        <CampaignResultCard />
      </Block>
      <Block title="Error">
        <CampaignResultCard error={new Error('x')} onRetry={() => undefined} />
      </Block>
    </div>
  );
}

export default CampaignResultCardGallery;
