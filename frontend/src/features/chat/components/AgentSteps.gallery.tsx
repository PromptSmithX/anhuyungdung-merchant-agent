import type { ReactNode } from 'react';
import type { ChatStep } from '@/contracts';
import { AgentSteps } from './AgentSteps';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
        {title}
      </h4>
      <div className="bg-surface rounded-lg p-3 border border-border flex flex-col gap-3">
        {children}
      </div>
    </section>
  );
}

const LIVE_STEPS: ChatStep[] = [
  {
    stepId: 's1',
    toolName: 'get_kpis',
    label: 'Xem tiền khách trả qua MoMo · 30/11',
    detail: '8.793.000 đ · 66 lượt trả',
    status: 'done',
    durationMs: 1850,
  },
  {
    stepId: 's2',
    toolName: 'detect_anomaly',
    label: 'Kiểm tra ngày 30/11 có gì bất thường',
    detail: null,
    status: 'running',
    durationMs: null,
  },
];

const FOLDED_STEPS: ChatStep[] = [
  {
    stepId: 'f1',
    toolName: 'get_kpis',
    label: 'Xem tiền khách trả qua MoMo theo giờ · 30/11',
    detail: 'Cao nhất 16:00–17:00 · 14 lần trả',
    status: 'done',
    durationMs: 2100,
  },
  {
    stepId: 'f2',
    toolName: 'customers_at_risk',
    label: 'Tìm khách lâu chưa quay lại',
    detail: '48 khách cần quan tâm',
    status: 'done',
    durationMs: 2100,
  },
  {
    stepId: 'f3',
    toolName: 'read_store_guide',
    label: 'Đọc hướng dẫn đặc quyền tài chính',
    detail: 'Đặc quyền tài chính cho cửa hàng',
    status: 'done',
    durationMs: 850,
  },
];

const FAILED_STEPS: ChatStep[] = [
  {
    stepId: 'e1',
    toolName: 'simulate_promo',
    label: 'Tính thử khuyến mãi giảm 10%',
    detail: null,
    status: 'failed',
    durationMs: 500,
  },
];

export function AgentStepsGallery() {
  return (
    <div className="flex flex-col gap-5 p-4 bg-bg max-w-md mx-auto">
      <Block title="Live · Chưa có bước">
        <AgentSteps mode="live" steps={[]} />
      </Block>

      <Block title="Live · Đang chạy bước tiếp theo">
        <AgentSteps mode="live" steps={LIVE_STEPS} />
      </Block>

      <Block title="Live · Đã xong hết, đang soạn câu trả lời">
        <AgentSteps mode="live" steps={FOLDED_STEPS} />
      </Block>

      <Block title="Live · Đang kiểm tra lại số liệu">
        <AgentSteps mode="live" steps={FOLDED_STEPS} checking={true} />
      </Block>

      <Block title="Live · Có bước chưa lấy được">
        <AgentSteps mode="live" steps={FAILED_STEPS} />
      </Block>

      <Block title="Thu gọn (mặc định đóng)">
        <AgentSteps mode="folded" steps={FOLDED_STEPS} elapsedMs={17200} />
      </Block>

      <Block title="Thu gọn (mở chi tiết)">
        <AgentSteps mode="folded" steps={FOLDED_STEPS} elapsedMs={4200} defaultOpen={true} />
      </Block>
    </div>
  );
}

export default AgentStepsGallery;
