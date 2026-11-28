import { useState } from 'react';
import { FINANCE_PRODUCTS } from './data';
import { FinanceProductCard } from './FinanceProductCard';
import { LoanSimulator } from './LoanSimulator';
import { PayLaterSimulator } from './PayLaterSimulator';
import { ProfitSimulator } from './ProfitSimulator';
import { PrivilegeConditions } from './PrivilegeConditions';
import { FeedbackCard } from './FeedbackCard';
import { FinanceDisclaimer } from './FinanceDisclaimer';
import { SimChip } from './SimChip';

export function FinanceTabGallery() {
  const [activeChip, setActiveChip] = useState('12 tháng');

  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile">
      <div>
        <h2 className="text-heading font-bold text-text">Partner Finance Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Các component thẻ sản phẩm, mô phỏng và tiện ích tab Tài chính
        </p>
      </div>

      {/* 1. Chips */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. SimChip</span>
        <div className="flex gap-2">
          {['12 tháng', '24 tháng'].map((chip) => (
            <SimChip
              key={chip}
              label={chip}
              active={activeChip === chip}
              onClick={() => setActiveChip(chip)}
            />
          ))}
        </div>
      </div>

      {/* 2. Thẻ sản phẩm */}
      <div className="flex flex-col gap-4">
        <span className="text-caption font-semibold text-text">2. FinanceProductCard</span>
        {FINANCE_PRODUCTS.map((prod) => (
          <FinanceProductCard key={prod.id} product={prod} />
        ))}
      </div>

      {/* 3. Mô phỏng */}
      <div className="flex flex-col gap-4">
        <span className="text-caption font-semibold text-text">3. Simulators</span>
        <LoanSimulator />
        <PayLaterSimulator />
        <ProfitSimulator />
      </div>

      {/* 4. Điều kiện sở hữu đặc quyền */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          4. PrivilegeConditions
        </span>
        <PrivilegeConditions />
      </div>

      {/* 5. Khảo sát */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">5. FeedbackCard</span>
        <FeedbackCard />
      </div>

      {/* 6. Disclaimer */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">6. FinanceDisclaimer</span>
        <FinanceDisclaimer />
      </div>
    </div>
  );
}

export default FinanceTabGallery;
