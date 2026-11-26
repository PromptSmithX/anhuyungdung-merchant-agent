import { useState } from 'react';
import { MovieCarousel } from './MovieCarousel';

export function MovieCarouselGallery() {
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">MovieCarousel Gallery</h3>
        <p className="text-caption text-text-muted">
          Băng chuyền phim Đáng xem tuần này 🔥 với poster vector tự tạo và rating sao.
        </p>
      </div>

      <MovieCarousel
        onMovieClick={(id, title) => setSelectedMovie(`${title} (${id})`)}
        onAllClick={() => setSelectedMovie('Xem tất cả phim')}
      />

      {selectedMovie && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm phim: {selectedMovie} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default MovieCarouselGallery;
