import { AccountMenuSection } from './AccountMenuSection';
import { ACCOUNT_MENU_SECTIONS } from './data';

export function AccountMenuSectionGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile bg-bg min-h-screen">
      <div>
        <h2 className="text-heading font-bold text-text">AccountMenuSection Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          5 nhóm menu của tab Tài khoản với icon nét hồng 24, chip vàng, badge cam và chấm đỏ
        </p>
      </div>

      {ACCOUNT_MENU_SECTIONS.map((section) => (
        <div key={section.id} className="flex flex-col gap-2">
          <span className="text-caption font-semibold text-text">Nhóm: {section.title}</span>
          <AccountMenuSection
            section={section}
            onItemClick={(item) => console.log('Item clicked:', item.title)}
          />
        </div>
      ))}
    </div>
  );
}

export default AccountMenuSectionGallery;
