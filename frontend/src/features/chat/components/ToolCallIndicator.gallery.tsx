import type { ReactNode } from 'react';
import { ToolCallIndicator } from './ToolCallIndicator';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
        {title}
      </h4>
      <div className="bg-bg rounded-lg p-3 border border-border/50 flex flex-col gap-3">
        {children}
      </div>
    </section>
  );
}

export function ToolCallIndicatorGallery() {
  return (
    <div className="flex flex-col gap-5 p-4 bg-bg max-w-md mx-auto">
      <Block title="Đang chạy (Spinner + Nhãn tiếng Việt)">
        <ToolCallIndicator name="customers_at_risk" status="running" className="pl-0" />
        <ToolCallIndicator name="simulate_promo" status="running" className="pl-0" />
        <ToolCallIndicator name="forecast" status="running" className="pl-0" />
        <ToolCallIndicator name="morning_brief" status="running" className="pl-0" />
      </Block>

      <Block title="Đã hoàn thành (Check icon)">
        <ToolCallIndicator name="customers_at_risk" status="done" className="pl-0" />
        <ToolCallIndicator name="simulate_promo" status="done" className="pl-0" />
        <ToolCallIndicator name="get_kpis" status="done" className="pl-0" />
      </Block>
    </div>
  );
}

export default ToolCallIndicatorGallery;
