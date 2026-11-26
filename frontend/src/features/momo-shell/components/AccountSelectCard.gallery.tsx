import { AccountSelectCard } from './AccountSelectCard';

export function AccountSelectCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-surface max-w-mobile">
      <AccountSelectCard balance={0} />
      <AccountSelectCard balance={1250000} />
      <AccountSelectCard balance={0} selected={false} />
    </div>
  );
}

export default AccountSelectCardGallery;
