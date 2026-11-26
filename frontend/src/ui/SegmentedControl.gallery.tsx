import { useState } from 'react';
import { SegmentedControl } from './SegmentedControl';

export function SegmentedControlGallery() {
  const [val1, setVal1] = useState('day');
  const [val2, setVal2] = useState('all');

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      <div>
        <h3 className="text-title font-bold text-text mb-2">SegmentedControl (iOS style)</h3>
        <SegmentedControl
          value={val1}
          onChange={setVal1}
          options={[
            { value: 'day', label: 'Hôm nay' },
            { value: 'week', label: 'Tuần này' },
            { value: 'month', label: 'Tháng này' },
          ]}
        />
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Small Size</h3>
        <SegmentedControl
          size="sm"
          value={val2}
          onChange={setVal2}
          options={[
            { value: 'all', label: 'Tất cả' },
            { value: 'in', label: 'Tiền vào' },
            { value: 'out', label: 'Tiền ra' },
          ]}
        />
      </div>
    </div>
  );
}

export default SegmentedControlGallery;
