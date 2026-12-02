import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ChatStep, ChatTurn } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { ChatTurnSchema } from '@/contracts';
import { MessageList } from './MessageList';
import { AgentAvatar } from './AgentAvatar';
import { AgentSteps } from './AgentSteps';

const fixtureTurn: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[0].turn);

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
  it('shows thinking Moni mascot in the "Moni đang phân tích…" row while sending', () => {
    const { container } = render(<MessageList items={[]} thinking={true} />);

    expect(screen.getByText('Moni đang phân tích…')).toBeInTheDocument();
    const thinkingAvatar = container.querySelector('[data-expression="thinking"]');
    expect(thinkingAvatar).toBeInTheDocument();
    expect(container.querySelector('.moni-brows-thinking')).toBeInTheDocument();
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
    ];

    const { container } = render(<AgentSteps mode="live" steps={steps} checking={true} />);

    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();
    expect(screen.getByText('8.793.000 đ · 66 lượt trả')).toBeInTheDocument();
    expect(screen.getByText('Tính thử khuyến mãi giảm 10%')).toBeInTheDocument();
    expect(screen.getByText('Tìm khách lâu chưa quay lại')).toBeInTheDocument();
    expect(screen.getByText('chưa lấy được')).toBeInTheDocument();
    expect(screen.getByText('Moni đang kiểm tra lại số liệu…')).toBeInTheDocument();
    expect(screen.getByLabelText('Đang xử lý')).toBeInTheDocument();
    expect(screen.getByLabelText('Đã xong')).toBeInTheDocument();

    for (const rawName of ['get_kpis', 'simulate_promo', 'customers_at_risk', 'detect_anomaly']) {
      expect(container.textContent).not.toContain(rawName);
    }
  });

  it('renders folded summary "Moni đã dùng 2 công cụ · 4,2 giây" and toggles step details', () => {
    render(<AgentSteps mode="folded" steps={SAMPLE_STEPS} />);

    const toggleBtn = screen.getByRole('button', {
      name: /Moni đã dùng 2 công cụ · 4,2 giây/,
    });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Xem tiền khách trả qua MoMo · 30/11')).toBeNull();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();
    expect(screen.getByText('8.793.000 đ · 66 lượt trả')).toBeInTheDocument();
  });

  it('omits duration when unknown and renders nothing when steps is empty', () => {
    const { container, rerender } = render(
      <AgentSteps
        mode="folded"
        steps={[{ ...SAMPLE_STEPS[0], durationMs: null }]}
      />
    );
    expect(screen.getByRole('button', { name: 'Moni đã dùng 1 công cụ' })).toBeInTheDocument();

    rerender(<AgentSteps mode="folded" steps={[]} />);
    expect(container.firstChild).toBeNull();
  });
});

describe('MessageList live steps, streaming text & folded history', () => {
  it('shows live steps in thinking area, then streams answer text with caret above without cards, and shows folded steps on history turns', () => {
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
    expect(screen.getByRole('button', { name: /Moni đã dùng 2 công cụ · 4,2 giây/ })).toBeInTheDocument();
    expect(screen.queryByText('8,79 tr')).toBeNull();

    // History turn with steps renders folded line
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

    expect(screen.getByRole('button', { name: /Moni đã dùng 2 công cụ · 4,2 giây/ })).toBeInTheDocument();
    expect(screen.queryByLabelText('Đang trả lời')).toBeNull();
  });
});
