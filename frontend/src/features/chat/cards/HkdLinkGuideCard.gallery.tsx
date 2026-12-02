import { HkdLinkGuideCard } from './HkdLinkGuideCard';

export function HkdLinkGuideCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <section className="flex flex-col gap-2">
        <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
          Hướng dẫn liên kết TK HKD (ep07 static intro)
        </h4>
        <HkdLinkGuideCard onNavigate={() => undefined} />
      </section>
    </div>
  );
}

export default HkdLinkGuideCardGallery;
