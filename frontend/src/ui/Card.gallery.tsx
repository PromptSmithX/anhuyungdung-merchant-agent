import { Card } from './Card';
import { Button } from './Button';

export function CardGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Variants</h3>
        <div className="grid grid-cols-1 gap-4 max-w-md">
          <Card variant="default">
            <h4 className="font-semibold text-text">Default Card</h4>
            <p className="text-caption text-text-muted mt-1">
              Nền trắng, đổ bóng nhẹ, bo góc 16px chuẩn MoMo.
            </p>
          </Card>

          <Card variant="highlight">
            <h4 className="font-semibold text-brand">Highlight Card (Brand soft)</h4>
            <p className="text-caption text-text-muted mt-1">
              Thẻ nổi bật có nền hồng phấn nhẹ và viền hồng subtle.
            </p>
          </Card>

          <Card variant="outline">
            <h4 className="font-semibold text-text">Outline Card</h4>
            <p className="text-caption text-text-muted mt-1">
              Thẻ viền xám không đổ bóng.
            </p>
          </Card>

          <Card variant="brand-outline">
            <h4 className="font-semibold text-brand">Brand Outline Card</h4>
            <p className="text-caption text-text-muted mt-1">
              Thẻ viền hồng nổi bật giống thẻ chọn nguồn tiền nạp/rút.
            </p>
          </Card>

          <Card variant="gold-gradient">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-text">VIP Club Card</h4>
                <p className="text-caption text-text mt-1 opacity-90">
                  Sinh lời 4%/năm, tích luỹ thăng hạng đặc quyền.
                </p>
              </div>
              <Button size="sm" variant="primary" shape="pill">
                Khám phá
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">With Header and Footer</h3>
        <div className="max-w-md">
          <Card
            header={<span className="font-semibold text-body">Tiêu đề Thẻ</span>}
            footer={
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost">Bỏ qua</Button>
                <Button size="sm" variant="primary">Xác nhận</Button>
              </div>
            }
          >
            <p className="text-body text-text">
              Nội dung chính nằm trong phần thân của Card với padding chuẩn.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default CardGallery;
