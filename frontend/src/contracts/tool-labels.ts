import type { AgentToolName } from './merchant-api';
import type { ToolName } from './tools';

export type AnyToolName = ToolName | AgentToolName;

export interface ToolLabelConfig {
  displayName: string;
  indicator: string;
  description: string;
}

export const toolLabels: Record<AnyToolName, ToolLabelConfig> = {
  morning_brief: {
    displayName: 'Bản tin sáng',
    indicator: 'Đang tạo bản tin sáng…',
    description: 'Tóm tắt tình hình kinh doanh và gợi ý hành động đầu ngày',
  },
  get_kpis: {
    displayName: 'Chỉ số kinh doanh',
    indicator: 'Đang tổng hợp chỉ số kinh doanh…',
    description: 'Doanh thu, số đơn, giá trị đơn trung bình và giờ cao điểm',
  },
  segment_customers: {
    displayName: 'Phân nhóm khách hàng',
    indicator: 'Đang phân nhóm khách hàng…',
    description: 'Phân loại khách hàng theo hành vi và đóng góp doanh thu',
  },
  customers_at_risk: {
    displayName: 'Khách sắp rời bỏ',
    indicator: 'Đang tìm khách hàng có nguy cơ rời bỏ…',
    description: 'Khách VIP hoặc khách quen lâu ngày chưa quay lại',
  },
  customer_value: {
    displayName: 'Giá trị khách hàng (CLV)',
    indicator: 'Đang tính toán giá trị khách hàng…',
    description: 'Dự báo giá trị trọn đời và mức độ chi tiêu của khách',
  },
  forecast: {
    displayName: 'Dự báo doanh thu',
    indicator: 'Đang chạy mô hình dự báo doanh thu…',
    description: 'Dự báo doanh thu tương lai kèm dải khoảng tin cậy',
  },
  detect_anomaly: {
    displayName: 'Phát hiện bất thường',
    indicator: 'Đang kiểm tra bất thường dữ liệu…',
    description: 'Cảnh báo đột biến doanh thu, sụt giảm đơn hàng bất thường',
  },
  simulate_promo: {
    displayName: 'Tính thử khuyến mãi',
    indicator: 'Đang tính thử hiệu quả khuyến mãi…',
    description: 'Dự đoán số đơn thêm, điểm hoà vốn và lợi nhuận ròng',
  },
  draft_campaign: {
    displayName: 'Đề xuất chiến dịch',
    indicator: 'Đang soạn thảo đề xuất chiến dịch…',
    description: 'Chiến dịch gửi ưu đãi cá nhân hoá cho phân khúc khách hàng',
  },
  measure_campaign: {
    displayName: 'Đo lường chiến dịch',
    indicator: 'Đang đo lường hiệu quả chiến dịch…',
    description: 'So sánh nhóm nhận ưu đãi và nhóm đối chứng để đo hiệu quả thực',
  },
  read_store_guide: {
    displayName: 'Đọc hướng dẫn',
    indicator: 'Đang đọc hướng dẫn cho cửa hàng…',
    description: 'Tra cứu hướng dẫn quản lý cửa hàng, phân quyền và tài chính',
  },
};

export function getToolDisplayName(name: AnyToolName): string {
  return toolLabels[name]?.displayName ?? name;
}

export function getToolIndicator(name: AnyToolName): string {
  return toolLabels[name]?.indicator ?? 'Đang xử lý dữ liệu…';
}
