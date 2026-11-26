import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Delta } from './Delta';

describe('Delta component', () => {
  it('renders positive delta with success color and up arrow', () => {
    const { container } = render(<Delta value={15.4} />);
    expect(screen.getByText(/15,4%/)).toBeInTheDocument();
    expect(screen.getByText('▲')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('text-success');
  });

  it('renders negative delta with danger color and down arrow', () => {
    const { container } = render(<Delta value={-8.5} />);
    expect(screen.getByText(/-8,5%/)).toBeInTheDocument();
    expect(screen.getByText('▼')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('text-danger');
  });

  it('renders zero delta with neutral color', () => {
    const { container } = render(<Delta value={0} />);
    expect(screen.getByText(/0%/)).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('text-text-muted');
  });
});
