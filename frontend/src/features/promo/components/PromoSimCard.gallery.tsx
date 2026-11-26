import { toolSchemas } from '@/contracts';
import p5 from '@/data/mock/fixtures/tiem-banh-an-nhien/simulate_promo_5.json';
import p15 from '@/data/mock/fixtures/tiem-banh-an-nhien/simulate_promo_15.json';
import p20 from '@/data/mock/fixtures/tiem-banh-an-nhien/simulate_promo_20.json';
import { PromoSimCard } from './PromoSimCard';

const parse = (raw: unknown) => toolSchemas.simulate_promo.output.parse(raw);
const profit = parse(p15);
const breakeven = parse(p20);
// Fixture hiện chưa có mức lỗ thật: dùng mức 5% với verdict "loss" chỉ để xem giao diện.
const loss = { ...parse(p5), verdict: 'loss' as const, netProfit: -180000 };

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide">{title}</h4>
      {children}
    </section>
  );
}

export function PromoSimCardGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 bg-bg">
      <Block title="Full · Có lời (15%)">
        <PromoSimCard data={profit} />
      </Block>
      <Block title="Full · Hoà vốn (20%)">
        <PromoSimCard data={breakeven} />
      </Block>
      <Block title="Full · Lỗ (demo giao diện)">
        <PromoSimCard data={loss} />
      </Block>
      <Block title="Compact (trong chat)">
        <div className="max-w-[300px]">
          <PromoSimCard data={profit} compact onViewDetails={() => undefined} />
        </div>
      </Block>
      <Block title="Loading">
        <PromoSimCard loading />
      </Block>
      <Block title="Empty">
        <PromoSimCard />
      </Block>
      <Block title="Error">
        <PromoSimCard error={new Error('x')} onRetry={() => undefined} />
      </Block>
    </div>
  );
}

export default PromoSimCardGallery;
