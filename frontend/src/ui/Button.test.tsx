import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button component', () => {
  it('renders button with label and responds to props', () => {
    render(<Button variant="primary">Thử ngay</Button>);
    const btn = screen.getByRole('button', { name: 'Thử ngay' });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toContain('bg-brand');
  });
});
