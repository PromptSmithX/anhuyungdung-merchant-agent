import { useState, useEffect } from 'react';

type GalleryModule = {
  default?: React.ComponentType;
  [key: string]: unknown;
};

// Lazy glob import: không eager trong production để tách các file gallery ra chunk độc lập
const galleryLoaders = import.meta.glob<GalleryModule>(
  '../../**/*.gallery.tsx'
);

export function GalleryPage() {
  const [theme, setTheme] = useState<string>('momo');
  const [loadedEntries, setLoadedEntries] = useState<[string, GalleryModule][]>([]);
  const [loading, setLoading] = useState(true);

  const searchParams = new URLSearchParams(window.location.search);
  const only = searchParams.get('only');
  const bare = searchParams.get('bare') === '1';
  const isDev = import.meta.env.DEV;
  const isDevParam = searchParams.get('dev') === '1';

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme') || 'momo';
    setTheme(current);
  }, []);

  useEffect(() => {
    // Chỉ nạp các module được yêu cầu hoặc toàn bộ khi bật
    if (!isDev && !isDevParam && !bare) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    async function load() {
      setLoading(true);
      const allFilePaths = Object.keys(galleryLoaders);
      const targetPaths = only
        ? allFilePaths.filter((p) => p.replace('../../', '').replace('.gallery.tsx', '').endsWith(only))
        : allFilePaths;

      const results = await Promise.all(
        targetPaths.map(async (path) => {
          const mod = await galleryLoaders[path]();
          return [path, mod] as [string, GalleryModule];
        })
      );

      if (isMounted) {
        setLoadedEntries(results);
        setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, [only, bare, isDev, isDevParam]);

  const toggleTheme = () => {
    const next = theme === 'momo' ? 'neutral' : 'momo';
    document.documentElement.setAttribute('data-theme', next);
    setTheme(next);
  };

  // Gallery chỉ bật khi dev hoặc ?dev=1 (hoặc bare mode chụp ảnh)
  if (!isDev && !isDevParam && !bare) {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-heading font-bold text-text mb-2">Dev Gallery</h1>
        <p className="text-body text-text-muted mb-4 max-w-sm">
          Trang gallery chỉ khả dụng ở môi trường dev hoặc khi thêm tham số <code>?dev=1</code> trên URL.
        </p>
        <a
          href="/"
          className="px-4 py-2 rounded-md bg-brand text-brand-fg font-medium hover:opacity-90 transition-opacity text-body"
        >
          Về trang chủ
        </a>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg text-text-muted flex items-center justify-center text-body">
        Đang tải component gallery...
      </div>
    );
  }

  if (bare) {
    // Chế độ chụp ảnh: render đúng gallery được chọn, không padding/khung, rộng bằng viewport.
    return (
      <div className="min-h-screen bg-bg" data-gallery-bare>
        {loadedEntries.map(([filePath, mod]) => {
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
        {loadedEntries.length === 0 ? (
          <div className="bg-surface rounded-md p-6 border border-border text-center text-text-muted">
            Chưa tìm thấy file *.gallery.tsx nào.
          </div>
        ) : (
          loadedEntries.map(([filePath, mod]) => {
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
