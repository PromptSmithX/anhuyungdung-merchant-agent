import { Button } from './Button';

export function ButtonGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Variants (size md)</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Nạp tiền</Button>
          <Button variant="secondary">Chi tiết</Button>
          <Button variant="outline-brand">Thử ngay</Button>
          <Button variant="ghost">Bỏ qua</Button>
          <Button variant="danger">Huỷ bỏ</Button>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Shapes & CTA Pills</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" shape="pill" size="sm">
            Vào xem
          </Button>
          <Button variant="primary" shape="pill" size="md">
            Tạo Quỹ ngay
          </Button>
          <Button variant="outline-brand" shape="pill" size="sm">
            Khám phá
          </Button>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Sizes</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small (sm 32px)</Button>
          <Button size="md">Medium (md 40px)</Button>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Full-width (size lg - 48pt)</h3>
        <div className="flex flex-col gap-3 max-w-sm">
          <Button size="lg" variant="primary">
            Nạp tiền (48pt)
          </Button>
          <div data-shot="button_disabled">
            <Button size="lg" variant="primary" disabled>
              Nạp tiền
            </Button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">States: Loading & Disabled</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" loading>
            Đang xử lý...
          </Button>
          <Button variant="outline-brand" loading>
            Đang tải
          </Button>
          <Button variant="primary" disabled>
            Disabled Primary
          </Button>
          <Button variant="secondary" disabled>
            Disabled Secondary
          </Button>
          <Button variant="outline-brand" disabled>
            Disabled Outline
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ButtonGallery;
