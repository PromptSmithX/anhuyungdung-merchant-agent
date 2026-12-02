import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MessageList } from './MessageList';
import { AgentAvatar } from './AgentAvatar';

describe('MessageList & AgentAvatar (Moni Mascot)', () => {
  it('shows thinking Moni mascot in the "Moni đang phân tích…" row while sending', () => {
    const { container } = render(<MessageList items={[]} thinking={true} />);

    expect(screen.getByText('Moni đang phân tích…')).toBeInTheDocument();
    const thinkingAvatar = container.querySelector('[data-expression="thinking"]');
    expect(thinkingAvatar).toBeInTheDocument();
    expect(container.querySelector('.moni-brows-thinking')).toBeInTheDocument();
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
