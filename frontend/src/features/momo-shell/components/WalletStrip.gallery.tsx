import { useState } from 'react';
import { WalletStrip } from './WalletStrip';

export function WalletStripGallery() {
  const [clicked, setClicked] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">WalletStrip Gallery</h3>
        <p className="text-caption text-text-muted">
          Thẻ tóm tắt ví 3 cột nổi đè lên nền chuyển giao của Header xanh lime.
        </p>
      </div>

      <WalletStrip onActionClick={(sec) => setClicked(sec)} />

      {clicked && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm: {clicked} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default WalletStripGallery;
