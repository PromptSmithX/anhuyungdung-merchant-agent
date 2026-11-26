import { HorizontalCarousel } from './HorizontalCarousel';

export function HorizontalCarouselGallery() {
  const cards = [
    { title: 'Phim A', badge: '16+', rating: '★ 9.2', bg: 'bg-brand-soft' },
    { title: 'Phim B', badge: '18+', rating: '★ 8.8', bg: 'bg-surface' },
    { title: 'Phim C', badge: 'P', rating: '★ 9.5', bg: 'bg-brand-surface' },
    { title: 'Phim D', badge: '13+', rating: '★ 8.4', bg: 'bg-surface' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">HorizontalCarousel</h3>
        <p className="text-caption text-text-muted">
          Băng chuyền cuộn ngang scroll-snap, gap 12pt, item cuối bị cắt để kích thích cuộn, có PaginationDots.
        </p>
      </div>

      <div className="max-w-mobile border border-border rounded-lg py-4 bg-bg">
        <HorizontalCarousel showPagination paginationTotal={cards.length}>
          {cards.map((c, i) => (
            <div
              key={i}
              className={`w-36 h-48 rounded-md p-3 border border-border shadow-card flex flex-col justify-between ${c.bg}`}
            >
              <div className="flex justify-between items-center">
                <span className="text-caption font-bold px-1.5 py-0.5 rounded-sm bg-black/70 text-white">
                  {c.badge}
                </span>
                <span className="text-caption font-bold text-accent">{c.rating}</span>
              </div>
              <div>
                <p className="text-body font-bold text-text">{c.title}</p>
                <p className="text-caption text-text-muted">Cuộn để xem tiếp</p>
              </div>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </div>
  );
}

export default HorizontalCarouselGallery;
