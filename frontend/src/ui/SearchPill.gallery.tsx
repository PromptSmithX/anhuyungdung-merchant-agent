import { SearchPill } from './SearchPill';
import { Sparkles, SlidersHorizontal } from 'lucide-react';

export function SearchPillGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-md">
      <div>
        <h3 className="text-title font-bold text-text mb-2">On Header Variant (home/1 style)</h3>
        <p className="text-caption text-text-muted mb-3">
          Nền trắng nổi bật trên nền header gradient xanh lime hoặc hồng, có slot icon sparkle.
        </p>
        <div className="p-4 bg-gradient-to-r from-lime-200 to-lime-100 rounded-lg">
          <SearchPill
            variant="on-header"
            icon={<Sparkles className="w-4 h-4 text-brand" />}
            placeholder="MoMo mới - Trợ thủ Tài chính"
          />
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Outlined Variant (nhan_tien/4 style)</h3>
        <p className="text-caption text-text-muted mb-3">
          Nền trắng viền xám nhẹ, dùng trong màn Lịch sử giao dịch.
        </p>
        <SearchPill
          variant="outlined"
          placeholder="Tìm giao dịch"
          trailing={
            <button className="text-text-muted hover:text-text p-1">
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          }
        />
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Disabled State</h3>
        <SearchPill variant="outlined" placeholder="Không thể tìm kiếm" disabled />
      </div>
    </div>
  );
}

export default SearchPillGallery;
