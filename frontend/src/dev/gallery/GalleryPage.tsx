import { useState, useEffect } from 'react';

type GalleryModule = {
  default?: React.ComponentType;
  [key: string]: unknown;
};

const galleryModules = import.meta.glob<GalleryModule>(
  '../../**/*.gallery.tsx',
  { eager: true }
);

export function GalleryPage() {
  const [theme, setTheme] = useState<string>('momo');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme') || 'momo';
    setTheme(current);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'momo' ? 'neutral' : 'momo';
    document.documentElement.setAttribute('data-theme', next);
    setTheme(next);
  };

  const params = new URLSearchParams(window.location.search);
  const only = params.get('only');
  const bare = params.get('bare') === '1';
  const allEntries = Object.entries(galleryModules) as [string, GalleryModule][];
  const entries = only
    ? allEntries.filter(([p]) => p.replace('../../', '').replace('.gallery.tsx', '').endsWith(only))
    : allEntries;

  if (bare) {
    // Chế độ chụp ảnh: render đúng gallery được chọn, không padding/khung, rộng bằng viewport.
    return (
      <div className="min-h-screen bg-bg" data-gallery-bare>
        {entries.map(([filePath, mod]) => {
          const Component = (mod.default ||
            Object.values(mod).find((v) => typeof v === 'function')) as React.ComponentType | undefined;
          return Component ? <Component key={filePath} /> : null;
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text p-6">
      <header className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4 mb-6">
        <div>
          <h1 className="text-display font-bold text-text">Component Gallery</h1>
          <p className="text-caption text-text-muted mt-1">
            Tổng hợp các UI primitive & patterns cho dự án
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-body text-text font-medium">
            Theme hiện tại: <strong className="text-brand uppercase">{theme}</strong>
          </span>
          <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded-md bg-brand text-brand-fg font-medium hover:opacity-90 transition-opacity cursor-pointer text-body shadow-card"
          >
            Đổi sang theme {theme === 'momo' ? 'Neutral' : 'MoMo'}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto flex flex-col gap-8">
        {entries.length === 0 ? (
          <div className="bg-surface rounded-md p-6 border border-border text-center text-text-muted">
            Chưa tìm thấy file *.gallery.tsx nào.
          </div>
        ) : (
          entries.map(([filePath, mod]) => {
            const Component = mod.default || Object.values(mod).find(
              (v) => typeof v === 'function'
            ) as React.ComponentType | undefined;

            const name = filePath.replace('../../', '').replace('.gallery.tsx', '');

            return (
              <section
                key={filePath}
                className="bg-surface rounded-lg border border-border shadow-card overflow-hidden"
              >
                <div className="bg-bg-brand-tint border-b border-border px-4 py-2 flex justify-between items-center">
                  <span className="text-caption font-semibold text-text tracking-wide">
                    {name}
                  </span>
                  <span className="text-caption text-text-muted">{filePath}</span>
                </div>
                <div className="p-4">
                  {Component ? <Component /> : <p className="text-danger text-caption">No component exported</p>}
                </div>
              </section>
            );
          })
        )}
      </main>
    </div>
  );
}

export default GalleryPage;
