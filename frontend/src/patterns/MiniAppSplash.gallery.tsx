import { MiniAppSplash } from './MiniAppSplash';

export function MiniAppSplashGallery() {
  return (
    <div className="w-full max-w-mobile">
      <div id="gal-splash" className="relative w-full h-screen">
        <MiniAppSplash
          statusBar
          appName="Nhận tiền"
          appDescription="Nhận tiền từ mọi Ví điện tử và Ngân hàng"
          progress={44}
          onBack={() => undefined}
          onHome={() => undefined}
        />
      </div>
    </div>
  );
}

export default MiniAppSplashGallery;
