import { Divider } from './Divider';

export function DividerGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-md">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Horizontal Dividers</h3>
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-caption text-text-muted mb-1">Standard solid line</p>
            <Divider />
          </div>
          <div>
            <p className="text-caption text-text-muted mb-1">Dashed line (Voucher tear line)</p>
            <Divider dashed />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Vertical Dividers</h3>
        <div className="flex items-center gap-4 h-10 p-2 bg-surface rounded-md border border-border">
          <span className="text-body text-text">Ví MoMo</span>
          <Divider orientation="vertical" />
          <span className="text-body text-text">Ví Trả Sau</span>
          <Divider orientation="vertical" dashed />
          <span className="text-body text-text">Túi Thần Tài</span>
        </div>
      </div>
    </div>
  );
}

export default DividerGallery;
