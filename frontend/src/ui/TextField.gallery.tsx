import { useState } from 'react';
import { TextField } from './TextField';

export function TextFieldGallery() {
  const [moneyVal, setMoneyVal] = useState('100000');
  const [textVal, setTextVal] = useState('');

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Money Variant (nap_rut/1,2 style)</h3>
        <p className="text-caption text-text-muted mb-3">
          Giá trị hiển thị liền "0đ" (placeholder xám) / "100.000đ", không có chữ đ tách rời bên phải; label floating nhỏ xám ~13pt; giá trị ~24pt semi-bold.
        </p>
        <div className="flex flex-col gap-4">
          <div data-shot="textfield_money">
            <TextField
              variant="money"
              label="Số tiền cần nạp"
              value={moneyVal}
              onChangeValue={setMoneyVal}
              helperText="Tối thiểu 10.000 đ, tối đa 50.000.000 đ"
            />
          </div>

          <TextField
            variant="money"
            label="Số tiền cần rút"
            value=""
          />

          <TextField
            variant="money"
            label="Số tiền cần nạp"
            value="5000"
            error="Số tiền nạp tối thiểu là 10.000 đ"
          />
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Default Outlined Variant</h3>
        <div className="flex flex-col gap-4">
          <TextField
            label="Họ và tên"
            value={textVal}
            onChangeValue={setTextVal}
            placeholder="Nhập họ và tên"
          />

          <TextField
            label="Số điện thoại"
            defaultValue="0901234567"
            disabled
          />
        </div>
      </div>
    </div>
  );
}

export default TextFieldGallery;
