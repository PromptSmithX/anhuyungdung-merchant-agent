import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ChatStep, ChatTurn } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { ChatTurnSchema } from '@/contracts';
import { MessageList } from './MessageList';
import { AgentAvatar } from './AgentAvatar';
import { AgentSteps } from './AgentSteps';

const fixtureTurn: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[0].turn);
const promoFixtureTurn: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[2].turn);

const SAMPLE_STEPS: ChatStep[] = [
  {
    stepId: 's1',
    toolName: 'get_kpis',
    label: 'Xem tiền khách trả qua MoMo · 30/11',
    detail: '8.793.000 đ · 66 lượt trả',
    status: 'done',
    durationMs: 2100,
  },
  {
    stepId: 's2',
    toolName: 'detect_anomaly',
    label: 'Kiểm tra ngày 30/11 có gì bất thường',
    detail: 'Cao hơn 8,1% so với trung vị',
    status: 'done',
    durationMs: 2100,
  },
];

describe('MessageList & AgentAvatar (Moni Mascot)', () => {
  it('shows thinking Moni mascot with "Moni đang phân tích…" spinner before first step arrives', () => {
    const { container } = render(<MessageList items={[]} thinking={true} />);

    expect(screen.getByText('Moni đang phân tích…')).toBeInTheDocument();
    const thinkingAvatar = container.querySelector('[data-expression="thinking"]');
    expect(thinkingAvatar).toBeInTheDocument();
    expect(container.querySelector('.moni-brows-thinking')).toBeInTheDocument();
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
    expect(screen.queryByLabelText('Moni đang trả lời')).toBeNull();
  });

  it('renders happy Moni mascot for answers by default and supports explicit expressions', () => {
    const { container, rerender } = render(<AgentAvatar variant="moni" size="xs" />);
    expect(container.querySelector('[data-expression="happy"]')).toBeInTheDocument();

    rerender(<AgentAvatar variant="moni" size="lg" expression="thinking" />);
    const thinkingEl = container.querySelector('[data-expression="thinking"]');
    expect(thinkingEl).toBeInTheDocument();
    expect(thinkingEl).toHaveStyle({ width: '56px', height: '56px' });
  });
});

describe('AgentSteps', () => {
  it('renders live rows for running, done, failed, and checking without English tool names', () => {
    const steps: ChatStep[] = [
      SAMPLE_STEPS[0],
      {
        stepId: 's2',
        toolName: 'simulate_promo',
        label: 'Tính thử khuyến mãi giảm 10%',
        detail: null,
        status: 'running',
        durationMs: null,
      },
      {
        stepId: 's3',
        toolName: 'customers_at_risk',
        label: 'Tìm khách lâu chưa quay lại',
        detail: null,
        status: 'failed',
        durationMs: 300,
      },
      {
        stepId: 's4',
        toolName: 'read_store_guide',
        label: 'Đọc hướng dẫn đặc quyền tài chính',
        detail: 'Đặc quyền tài chính cho cửa hàng',
        status: 'done',
        durationMs: 420,
      },
    ];

    const { container } = render(<AgentSteps mode="live" steps={steps} checking={true} />);

    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();
    expect(screen.getByText('8.793.000 đ · 66 lượt trả')).toBeInTheDocument();
    expect(screen.getByText('Tính thử khuyến mãi giảm 10%')).toBeInTheDocument();
    expect(screen.getByText('Tìm khách lâu chưa quay lại')).toBeInTheDocument();
    expect(screen.getByText('chưa lấy được')).toBeInTheDocument();
    expect(screen.getByText('Đọc hướng dẫn đặc quyền tài chính')).toBeInTheDocument();
    expect(screen.getByText('Đặc quyền tài chính cho cửa hàng')).toBeInTheDocument();
    expect(screen.getByText('Moni đang kiểm tra lại số liệu…')).toBeInTheDocument();
    expect(screen.getByLabelText('Đang xử lý')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Đã xong')).toHaveLength(2);

    for (const rawName of ['get_kpis', 'simulate_promo', 'customers_at_risk', 'detect_anomaly', 'read_store_guide']) {
      expect(container.textContent).not.toContain(rawName);
    }
  });

  it('shows "Moni đang phân tích…" with spinner when no steps yet, "Moni đang soạn câu trả lời…" when all steps are done, only checking row when checking=true, and hides phase rows once text starts', () => {
    const { container, rerender } = render(
      <AgentSteps mode="live" steps={[]} checking={false} hasText={false} />
    );

    expect(screen.getByText('Moni đang phân tích…')).toBeInTheDocument();
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();

    // All steps done/failed, checking=false, no text -> composing answer row
    rerender(
      <AgentSteps
        mode="live"
        steps={[
          SAMPLE_STEPS[0],
          {
            stepId: 's3',
            toolName: 'customers_at_risk',
            label: 'Tìm khách lâu chưa quay lại',
            detail: null,
            status: 'failed',
            durationMs: 300,
          },
        ]}
        checking={false}
        hasText={false}
      />
    );
    expect(screen.getByText('Moni đang soạn câu trả lời…')).toBeInTheDocument();
    expect(screen.queryByText('Moni đang kiểm tra lại số liệu…')).toBeNull();
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();

    // Checking=true -> only checking row (no composing row)
    rerender(
      <AgentSteps mode="live" steps={SAMPLE_STEPS} checking={true} hasText={false} />
    );
    expect(screen.getByText('Moni đang kiểm tra lại số liệu…')).toBeInTheDocument();
    expect(screen.queryByText('Moni đang soạn câu trả lời…')).toBeNull();

    // Once live text starts -> hide both phase rows
    rerender(
      <AgentSteps mode="live" steps={SAMPLE_STEPS} checking={true} hasText={true} />
    );
    expect(screen.queryByText('Moni đang kiểm tra lại số liệu…')).toBeNull();
    expect(screen.queryByText('Moni đang soạn câu trả lời…')).toBeNull();
  });

  it('renders folded summary with elapsedMs (17200 -> 17 giây, 4200 -> 4,2 giây) and toggles step details', () => {
    const { rerender } = render(
      <AgentSteps mode="folded" steps={SAMPLE_STEPS} elapsedMs={17200} />
    );

    const toggle17 = screen.getByRole('button', {
      name: 'Moni đã dùng 2 công cụ · 17 giây',
    });
    expect(toggle17).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Xem tiền khách trả qua MoMo · 30/11')).toBeNull();

    fireEvent.click(toggle17);
    expect(toggle17).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();
    expect(screen.getByText('8.793.000 đ · 66 lượt trả')).toBeInTheDocument();

    rerender(<AgentSteps mode="folded" steps={SAMPLE_STEPS} elapsedMs={4200} />);
    expect(
      screen.getByRole('button', { name: 'Moni đã dùng 2 công cụ · 4,2 giây' })
    ).toBeInTheDocument();
  });

  it('omits duration when elapsedMs is absent or rounds to 0s (never uses step durationMs or shows 0 giây), and renders nothing when steps is empty', () => {
    const { container, rerender } = render(
      <AgentSteps mode="folded" steps={SAMPLE_STEPS} />
    );
    expect(screen.getByRole('button', { name: 'Moni đã dùng 2 công cụ' })).toBeInTheDocument();

    rerender(<AgentSteps mode="folded" steps={SAMPLE_STEPS} elapsedMs={20} />);
    expect(screen.getByRole('button', { name: 'Moni đã dùng 2 công cụ' })).toBeInTheDocument();
    expect(container.textContent).not.toContain('0 giây');

    rerender(<AgentSteps mode="folded" steps={[]} elapsedMs={5000} />);
    expect(container.firstChild).toBeNull();
  });
});

describe('MessageList live steps, streaming text & folded history', () => {
  it('shows live steps in thinking area, then streams answer text with caret above without cards, shows elapsedMs on live turn, and omits duration on history turns', () => {
    const { rerender } = render(
      <MessageList
        items={[]}
        thinking={true}
        live={{ steps: [SAMPLE_STEPS[0]], checking: true, text: '' }}
      />
    );

    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();
    expect(screen.getByText('Moni đang kiểm tra lại số liệu…')).toBeInTheDocument();
    expect(screen.queryByLabelText('Moni đang trả lời')).toBeNull();

    // Streaming text starts
    rerender(
      <MessageList
        items={[]}
        agentLabel="Moni AI · Khung giờ tăng trưởng"
        thinking={true}
        live={{ steps: SAMPLE_STEPS, checking: false, text: 'Hôm nay cửa hàng bán tốt.' }}
      />
    );

    expect(screen.getByText('Hôm nay cửa hàng bán tốt.')).toBeInTheDocument();
    expect(screen.getByLabelText('Đang trả lời')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Moni đã dùng 2 công cụ' })).toBeInTheDocument();
    expect(screen.queryByText('8,79 tr')).toBeNull();

    // Live final assistant turn with elapsedMs
    rerender(
      <MessageList
        items={[
          {
            kind: 'assistant',
            id: 'live-1',
            turn: { ...fixtureTurn, steps: SAMPLE_STEPS },
            isFresh: true,
            wasStreamed: true,
            elapsedMs: 17200,
          },
        ]}
        thinking={false}
        live={null}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Moni đã dùng 2 công cụ · 17 giây' })
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Đang trả lời')).toBeNull();

    // History turn with steps (no elapsedMs) renders folded line without duration
    rerender(
      <MessageList
        items={[
          {
            kind: 'assistant',
            id: 'hist-1',
            turn: { ...fixtureTurn, steps: SAMPLE_STEPS },
            isFresh: false,
          },
        ]}
        thinking={false}
        live={null}
      />
    );

    expect(screen.getByRole('button', { name: 'Moni đã dùng 2 công cụ' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Đang trả lời')).toBeNull();
  });

  it('renders no "Giả định:" pills and renders limitations as one italic line (hidden when empty)', () => {
    const { container, rerender } = render(
      <MessageList
        items={[
          {
            kind: 'assistant',
            id: 'a-promo',
            turn: {
              ...promoFixtureTurn,
              limitations: ['Kết quả tính thử.', 'Chưa tính chi phí nhân sự.'],
            },
            isFresh: false,
          },
        ]}
      />
    );

    expect(screen.queryByText(/Giả định:/)).toBeNull();
    const listItems = Array.from(container.querySelectorAll('ul li'));
    expect(listItems.some((li) => li.textContent?.includes('Kết quả tính thử.'))).toBe(false);
    const limLine = screen.getByText('Kết quả tính thử. Chưa tính chi phí nhân sự.');
    expect(limLine.tagName).toBe('P');
    expect(limLine).toHaveClass('italic', 'text-caption', 'text-text-muted');

    rerender(
      <MessageList
        items={[
          {
            kind: 'assistant',
            id: 'a-promo-empty',
            turn: {
              ...promoFixtureTurn,
              limitations: [],
            },
            isFresh: false,
          },
        ]}
      />
    );
    expect(screen.queryByText('Kết quả tính thử. Chưa tính chi phí nhân sự.')).toBeNull();
  });
});
