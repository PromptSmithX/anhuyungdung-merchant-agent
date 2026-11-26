import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Icons } from './index';

describe('MoMo SVG Icon Set', () => {
  const iconList = Object.entries(Icons).filter(([name]) => name !== 'Sparkle');

  it('contains at least 50 distinct icons', () => {
    expect(iconList.length).toBeGreaterThanOrEqual(50);
  });

  iconList.forEach(([name, IconComponent]) => {
    it(`renders ${name} without crashing and has default aria-hidden="true"`, () => {
      const { container } = render(<IconComponent />);
      const svg = container.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.getAttribute('role')).toBeNull();
    });

    it(`renders ${name} with title and accessible role="img"`, () => {
      const { container } = render(<IconComponent title={`Test ${name}`} />);
      const svg = container.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(svg?.getAttribute('role')).toBe('img');
      expect(svg?.getAttribute('aria-hidden')).toBeNull();
      const titleEl = svg?.querySelector('title');
      expect(titleEl?.textContent).toBe(`Test ${name}`);
    });

    it(`supports custom size and className on ${name}`, () => {
      const { container } = render(<IconComponent size={42} className="custom-test-class" />);
      const svg = container.querySelector('svg');
      expect(svg?.getAttribute('width')).toBe('42');
      expect(svg?.classList.contains('custom-test-class')).toBe(true);
    });
  });

  it('renders IconMilestoneGift with variants gold, silver, purple', () => {
    const { container: goldContainer } = render(<Icons.MilestoneGift variant="gold" />);
    expect(goldContainer.querySelector('svg')).toBeTruthy();

    const { container: silverContainer } = render(<Icons.MilestoneGift variant="silver" />);
    expect(silverContainer.querySelector('svg')).toBeTruthy();

    const { container: purpleContainer } = render(<Icons.MilestoneGift variant="purple" />);
    expect(purpleContainer.querySelector('svg')).toBeTruthy();
  });

  it('renders IconMomoLogo with variants square, round, outline', () => {
    const { container: square } = render(<Icons.MomoLogo variant="square" />);
    expect(square.querySelector('svg')).toBeTruthy();

    const { container: round } = render(<Icons.MomoLogo variant="round" />);
    expect(round.querySelector('svg')).toBeTruthy();

    const { container: outline } = render(<Icons.MomoLogo variant="outline" />);
    expect(outline.querySelector('svg')).toBeTruthy();
  });

  it('renders IconTabMomo with active and inactive state', () => {
    const { container: active } = render(<Icons.TabMomo active />);
    expect(active.querySelector('svg')).toBeTruthy();

    const { container: inactive } = render(<Icons.TabMomo active={false} />);
    expect(inactive.querySelector('svg')).toBeTruthy();
  });
});
