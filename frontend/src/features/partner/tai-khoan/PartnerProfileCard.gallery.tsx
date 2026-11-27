import { PartnerProfileCard } from './PartnerProfileCard';
import { MOCK_MERCHANT } from '../shell/merchant';

export function PartnerProfileCardGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile bg-bg min-h-screen">
      <div>
        <h2 className="text-heading font-bold text-text">PartnerProfileCard Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Thẻ hồ sơ thương nhân Đối tác MoMo với thông tin mã, số ví, hạn mức và hotline
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. Mặc định (Mock Merchant)</span>
        <PartnerProfileCard
          merchant={MOCK_MERCHANT}
          onProfileClick={() => console.log('profile clicked')}
          onWithdrawalLimitClick={() => console.log('limit clicked')}
          onHotlineClick={() => console.log('hotline clicked')}
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. Biến thể hạn mức 0đ</span>
        <PartnerProfileCard
          merchant={{
            ...MOCK_MERCHANT,
            name: 'TRẦN VĂN AN',
            role: 'Quản lý cửa hàng',
            partnerCode: 'MOMOTNA20269999',
            withdrawalLimit: 0,
            kybStatus: 'Chờ duyệt',
          }}
        />
      </div>
    </div>
  );
}

export default PartnerProfileCardGallery;
