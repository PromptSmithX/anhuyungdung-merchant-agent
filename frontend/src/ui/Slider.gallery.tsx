import { useState } from 'react';
import { Slider } from './Slider';

export function SliderGallery() {
  const [val, setVal] = useState([15]);

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Slider (Radix)</h3>
        <p className="text-caption text-text-muted mb-3">
          Thanh trượt điều chỉnh % giảm giá trong BottomSheet Đề xuất khuyến mãi.
        </p>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-body">
            <span className="text-text">Mức giảm:</span>
            <span className="font-bold text-brand">{val[0]}%</span>
          </div>
          <Slider
            value={val}
            onValueChange={setVal}
            min={5}
            max={50}
            step={5}
          />
        </div>
      </div>
    </div>
  );
}

export default SliderGallery;
