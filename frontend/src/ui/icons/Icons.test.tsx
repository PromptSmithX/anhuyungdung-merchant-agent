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

  it('renders IconTabDiscount, IconTabHistory, IconTabProfile visibly with non-empty paths in both active and inactive states', () => {
    const tabIcons = [
      { name: 'TabDiscount', Component: Icons.TabDiscount },
      { name: 'TabHistory', Component: Icons.TabHistory },
      { name: 'TabProfile', Component: Icons.TabProfile },
    ];

    for (const { name, Component } of tabIcons) {
      // Inactive state (default)
      const { container: inactiveBox } = render(<Component active={false} />);
      const inactiveSvg = inactiveBox.querySelector('svg');
      expect(inactiveSvg, `${name} inactive svg should exist`).toBeTruthy();
      expect(inactiveSvg?.getAttribute('stroke')).toBe('var(--icon-tab-inactive)');

      const inactiveElements = inactiveSvg?.querySelectorAll('path, rect, circle, line, polyline');
      expect(inactiveElements?.length, `${name} should have visible paths`).toBeGreaterThan(0);

      // Active state
      const { container: activeBox } = render(<Component active={true} />);
      const activeSvg = activeBox.querySelector('svg');
      expect(activeSvg, `${name} active svg should exist`).toBeTruthy();
      expect(activeSvg?.getAttribute('stroke')).toBe('var(--icon-brand)');
    }
  });

  it('ensures all icons contain visible graphical elements (not blank)', () => {
    iconList.forEach(([name, IconComponent]) => {
      const { container } = render(<IconComponent />);
      const svg = container.querySelector('svg');
      const visualElements = svg?.querySelectorAll('path, rect, circle, line, polygon, polyline, text');
      expect(
        visualElements && visualElements.length > 0,
        `Icon ${name} must contain at least 1 visual SVG element (not blank)`
      ).toBe(true);

      // Verify that svg has non-zero viewBox or width/height
      const viewBox = svg?.getAttribute('viewBox');
      const width = svg?.getAttribute('width');
      const height = svg?.getAttribute('height');
      expect(viewBox || (width && height), `Icon ${name} must specify viewBox or width/height`).toBeTruthy();
    });
  });
});
