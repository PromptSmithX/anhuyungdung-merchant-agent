import { describe, it, expect } from 'vitest';
import { ESLint } from 'eslint';
import path from 'path';

describe('Architecture boundaries and lint rules', () => {
  const eslint = new ESLint();

  it('chặn ui import tầng data (boundaries/element-types)', async () => {
    const results = await eslint.lintText("import { DataSource } from '@/data';", {
      filePath: path.resolve('src/ui/TestBadButton.tsx'),
    });
    const errorIds = results[0].messages.map((m) => m.ruleId);
    expect(errorIds).toContain('boundaries/element-types');
  });

  it('chặn feature import feature khác (boundaries/element-types)', async () => {
    const results = await eslint.lintText("import { kpiRenderers } from '@/features/kpis';", {
      filePath: path.resolve('src/features/promo/TestCard.tsx'),
    });
    const errorIds = results[0].messages.map((m) => m.ruleId);
    expect(errorIds).toContain('boundaries/element-types');
  });

  it('chặn deep import feature (boundaries/entry-point)', async () => {
    const results = await eslint.lintText("import { PromoCard } from '@/features/promo/components/PromoCard';", {
      filePath: path.resolve('src/screens/TestScreen.tsx'),
    });
    const errorIds = results[0].messages.map((m) => m.ruleId);
    expect(errorIds).toContain('boundaries/entry-point');
  });

  it('chặn literal màu hex/rgb trong ui/patterns/features/screens (no-restricted-syntax)', async () => {
    const results = await eslint.lintText("export const badColor = '#EB2F8B';", {
      filePath: path.resolve('src/ui/BadColorComponent.tsx'),
    });
    const errorIds = results[0].messages.map((m) => m.ruleId);
    expect(errorIds).toContain('no-restricted-syntax');
  });

  it('chặn arbitrary Tailwind values trong ui/patterns/features/screens (no-restricted-syntax)', async () => {
    const results = await eslint.lintText("export const badClass = 'p-[13px] text-[#E0157E]';", {
      filePath: path.resolve('src/ui/BadTailwindComponent.tsx'),
    });
    const errorIds = results[0].messages.map((m) => m.ruleId);
    expect(errorIds).toContain('no-restricted-syntax');
  });
});
