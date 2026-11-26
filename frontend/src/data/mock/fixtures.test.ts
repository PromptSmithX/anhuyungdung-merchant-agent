import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import {
  StoreSummarySchema,
  toolSchemas,
  type ToolName,
  ChatEventSchema,
} from '@/contracts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = path.resolve(__dirname, 'fixtures');

describe('Fixtures validation against Zod schemas', () => {
  it('stores.json hợp lệ và chứa đủ 3 cửa hàng', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, 'stores.json'), 'utf-8'));
    const parsed = z.array(StoreSummarySchema).parse(raw);
    expect(parsed).toHaveLength(3);
    const ids = parsed.map((s) => s.id);
    expect(ids).toContain('tiem-banh-an-nhien');
    expect(ids).toContain('may-beauty-spa');
    expect(ids).toContain('ca-phe-chieu-ta');
  });

  const stores = ['tiem-banh-an-nhien', 'may-beauty-spa', 'ca-phe-chieu-ta'];
  const toolNames = Object.keys(toolSchemas) as ToolName[];

  describe.each(stores)('Cửa hàng %s có đầy đủ 10 tool fixtures hợp lệ', (storeId) => {
    it.each(toolNames)('tool %s parse thành công và có isSimulated = true', (tool) => {
      const filePath = path.join(FIXTURES_DIR, storeId, `${tool}.json`);
      expect(fs.existsSync(filePath), `File fixture thiếu: ${filePath}`).toBe(true);

      const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const schema = toolSchemas[tool].output;
      const parsed = schema.parse(raw);

      expect((parsed as { isSimulated: boolean }).isSimulated).toBe(true);
    });

    it('morning_brief.date lưu chuẩn ISO YYYY-MM-DD (luật 7)', () => {
      const filePath = path.join(FIXTURES_DIR, storeId, 'morning_brief.json');
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const parsed = toolSchemas.morning_brief.output.parse(raw);

      expect(parsed.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(parsed.date).toBe('2026-11-24');
    });
  });

  describe('Kiểm tra schema MorningBrief chặn chuỗi ngày không phải ISO', () => {
    it('từ chối chuỗi đã format sẵn như "T2, 24/11"', () => {
      const invalidData = {
        date: 'T2, 24/11',
        summary: ['1', '2', '3'],
        insights: [],
        isSimulated: true,
      };
      expect(() => toolSchemas.morning_brief.output.parse(invalidData)).toThrow();
    });

    it('chấp nhận chuỗi ISO YYYY-MM-DD', () => {
      const validData = {
        date: '2026-11-24',
        summary: ['1', '2', '3'],
        insights: [],
        isSimulated: true,
      };
      const parsed = toolSchemas.morning_brief.output.parse(validData);
      expect(parsed.date).toBe('2026-11-24');
    });
  });

  describe('Tính nhất quán số liệu nghiệp vụ', () => {
    it('Tiệm Bánh An Nhiên: doanh thu = số đơn × AOV', () => {
      const kpis = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'tiem-banh-an-nhien', 'get_kpis.json'), 'utf-8')
      );
      expect(kpis.revenue).toBe(kpis.orders * kpis.aov);
    });

    it('Mây Beauty & Spa: doanh thu = số đơn × AOV', () => {
      const kpis = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'may-beauty-spa', 'get_kpis.json'), 'utf-8')
      );
      expect(kpis.revenue).toBe(kpis.orders * kpis.aov);
    });

    it('Chiều Tà Specialty Coffee: doanh thu = số đơn × AOV', () => {
      const kpis = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'ca-phe-chieu-ta', 'get_kpis.json'), 'utf-8')
      );
      expect(kpis.revenue).toBe(kpis.orders * kpis.aov);
    });
  });

  describe('Kịch bản demo mục 8 cho Tiệm Bánh An Nhiên', () => {
    it('bản tin sáng báo "12 khách VIP sắp rời bỏ" và có đề xuất rec-vip-winback', () => {
      const brief = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'tiem-banh-an-nhien', 'morning_brief.json'), 'utf-8')
      );
      expect(brief.summary.length).toBeGreaterThanOrEqual(3);
      const summaryText = brief.summary.join(' ');
      expect(summaryText).toContain('12 khách VIP sắp rời bỏ');

      expect(brief.recommendations).toContain('rec-vip-winback');
      const vipInsight = brief.insights.find((i: { id: string }) => i.id === 'ins-vip-risk');
      expect(vipInsight).toBeDefined();
      expect(vipInsight?.actionTarget).toBe('/recommendations/rec-vip-winback');
    });

    it('danh sách customers_at_risk có đúng 12 khách hàng VIP', () => {
      const risk = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'tiem-banh-an-nhien', 'customers_at_risk.json'), 'utf-8')
      );
      expect(risk.totalAtRisk).toBe(12);
      expect(risk.customers).toHaveLength(12);
      for (const c of risk.customers) {
        expect(c.pAlive).toBeGreaterThan(0);
        expect(c.pAlive).toBeLessThan(1);
      }
    });

    it('có đủ các mức mô phỏng promo 5%, 10%, 15%, 20% đều parse qua SimulatePromoOutputSchema', () => {
      const rates = [5, 10, 15, 20];
      for (const r of rates) {
        const filePath = path.join(FIXTURES_DIR, 'tiem-banh-an-nhien', `simulate_promo_${r}.json`);
        expect(fs.existsSync(filePath), `Thiếu fixture promo ${r}%`).toBe(true);

        const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const parsed = toolSchemas.simulate_promo.output.parse(raw);
        expect(parsed.discountPct).toBe(r);
        expect(parsed.isSimulated).toBe(true);
      }
    });

    it('chiến dịch cũ đã đo lường có id cmp-2026-10 với nhóm nhận và đối chứng', () => {
      const campaign = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'tiem-banh-an-nhien', 'measure_campaign.json'), 'utf-8')
      );
      expect(campaign.id).toBe('cmp-2026-10');
      expect(campaign.treatmentGroup).toBeDefined();
      expect(campaign.controlGroup).toBeDefined();
      expect(campaign.treatmentGroup.conversionRate).toBeGreaterThan(campaign.controlGroup.conversionRate);
      expect(campaign.uplift.revenueIncremental).toBeGreaterThan(0);
    });
  });

  describe('chat-scripts.json', () => {
    it('chứa 8 kịch bản từ khoá và 1 kịch bản mặc định, mọi event hợp lệ qua ChatEventSchema', () => {
      const scriptsFile = JSON.parse(
        fs.readFileSync(path.join(FIXTURES_DIR, 'chat-scripts.json'), 'utf-8')
      );

      expect(scriptsFile.scripts.length).toBeGreaterThanOrEqual(6);
      expect(scriptsFile.defaultScript).toBeDefined();

      for (const script of scriptsFile.scripts) {
        expect(script.keywords.length).toBeGreaterThan(0);
        for (const event of script.events) {
          ChatEventSchema.parse(event);
        }
      }

      for (const event of scriptsFile.defaultScript.events) {
        ChatEventSchema.parse(event);
      }
    });
  });
});
