import { FinancePerksIntroCard } from './FinancePerksIntroCard';

export function FinancePerksIntroCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <section className="flex flex-col gap-2">
        <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
          Đặc quyền tài chính (ep06 static intro)
        </h4>
        <FinancePerksIntroCard onNavigate={() => undefined} />
      </section>
    </div>
  );
}

export default FinancePerksIntroCardGallery;
