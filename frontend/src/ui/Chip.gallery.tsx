import { useState } from 'react';
import { Chip } from './Chip';
import { Sparkles, Check } from 'lucide-react';

export function ChipGallery() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Filter Chips (nhan_tien/4 style)</h3>
        <p className="text-caption text-text-muted mb-3">
          Trạng thái active: nền hồng phấn, viền hồng brand, chữ hồng. Inactive: nền xám nhạt.
        </p>
        <div data-shot="chip_filter" className="flex flex-wrap items-center gap-2">
          <Chip
            variant="filter"
            selected={selectedFilter === 'all'}
            onClick={() => setSelectedFilter('all')}
          >
            Tất cả
          </Chip>
          <Chip
            variant="filter"
            selected={selectedFilter === 'qr'}
            onClick={() => setSelectedFilter('qr')}
          >
            Nhận qua QR
          </Chip>
          <Chip
            variant="filter"
            selected={selectedFilter === 'link'}
            onClick={() => setSelectedFilter('link')}
          >
            Link nhận tiền
          </Chip>
          <Chip
            variant="filter"
            selected={selectedFilter === 'reminder'}
            onClick={() => setSelectedFilter('reminder')}
          >
            Nhắc trả tiền
          </Chip>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Status Variants</h3>
        <div data-shot="chip_filter" className="flex flex-wrap items-center gap-2">
          <Chip variant="neutral">Neutral</Chip>
          <Chip variant="brand" icon={<Sparkles className="w-3.5 h-3.5" />}>
            Brand
          </Chip>
          <Chip variant="success" icon={<Check className="w-3.5 h-3.5" />}>
            Thành công
          </Chip>
          <Chip variant="warning">Cảnh báo</Chip>
          <Chip variant="danger">Thất bại</Chip>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Deletable Chips</h3>
        <div data-shot="chip_filter" className="flex flex-wrap items-center gap-2">
          <Chip variant="neutral" onDelete={() => alert('Xoá chip')}>
            Bộ lọc 1
          </Chip>
          <Chip variant="brand" onDelete={() => alert('Xoá chip')}>
            Hà Nội
          </Chip>
        </div>
      </div>
    </div>
  );
}

export default ChipGallery;
