import { AppHeader } from './AppHeader';
import { TabBar } from './TabBar';
import { MiniAppSplash } from './MiniAppSplash';
import { StickyBottomAction } from './StickyBottomAction';
import {
  IconWalletTopup,
  IconReceiveMoney,
  IconQrScan,
  IconUtilityWallet,
  IconTabSubHome,
  IconTabSubHistory,
  IconTabSubCrown,
} from '@/ui/icons';

export function T3CompareGallery() {
  return (
    <div className="flex flex-col gap-8 p-4 bg-bg text-text">
      <div>
        <h2 className="text-heading font-bold text-text">T3 Verification Targets</h2>
        <p className="text-caption text-text-muted">
          Render các component chuẩn bị cho việc chụp so sánh @2x với screenshot app MoMo
        </p>
      </div>

      {/* Target 1: Header Home */}
      <div>
        <span className="text-caption font-bold text-text-muted mb-1 block">1. Header Home (414px)</span>
        <div id="t3-header-home" style={{ width: 414 }} className="bg-header-home shadow-card overflow-hidden">
          <AppHeader variant="home" searchPlaceholder="MoMo mới - Trợ thủ Tài chính" bellBadge={1}>
            <div className="grid grid-cols-4 gap-2 pt-1 pb-3 text-center select-none px-2">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-md bg-surface border border-brand-border/60 shadow-xs flex items-center justify-center text-brand">
                  <IconWalletTopup size={22} />
                </div>
                <span className="text-caption font-semibold text-text">Nạp/Rút</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-md bg-surface border border-brand-border/60 shadow-xs flex items-center justify-center text-brand">
                  <IconReceiveMoney size={22} />
                </div>
                <span className="text-caption font-semibold text-text">Nhận tiền</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-md bg-surface border border-brand-border/60 shadow-xs flex items-center justify-center text-brand">
                  <IconQrScan size={22} />
                </div>
                <span className="text-caption font-semibold text-text">QR Thanh toán</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-md bg-surface border border-brand-border/60 shadow-xs flex items-center justify-center text-brand">
                  <IconUtilityWallet size={22} />
                </div>
                <span className="text-caption font-semibold text-text">Ví tiện ích</span>
              </div>
            </div>
          </AppHeader>
        </div>
      </div>

      {/* Target 2: Header Sub */}
      <div>
        <span className="text-caption font-bold text-text-muted mb-1 block">2. Header Sub (414px)</span>
        <div id="t3-header-sub" style={{ width: 414 }} className="bg-header-sub shadow-card overflow-hidden">
          <AppHeader variant="sub" title="Nạp/Rút tiền" />
        </div>
      </div>

      {/* Target 3: TabBar Main */}
      <div>
        <span className="text-caption font-bold text-text-muted mb-1 block">3. TabBar Main (414px)</span>
        <div id="t3-tabbar-main" style={{ width: 414 }} className="bg-surface shadow-card overflow-visible pt-6">
          <TabBar variant="main" activePath="/" />
        </div>
      </div>

      {/* Target 4: TabBar Sub-app */}
      <div>
        <span className="text-caption font-bold text-text-muted mb-1 block">4. TabBar Sub-app (414px)</span>
        <div id="t3-tabbar-sub" style={{ width: 414 }} className="bg-surface shadow-card overflow-hidden">
          <TabBar
            variant="sub-app"
            activePath="/history"
            items={[
              { id: 'home', label: 'Trang chủ', to: '/', icon: <IconTabSubHome size={22} /> },
              { id: 'history', label: 'Lịch sử nhận tiền', to: '/history', icon: <IconTabSubHistory size={22} /> },
              { id: 'vip', label: 'VIP Club', to: '/vip', icon: <IconTabSubCrown size={22} /> },
            ]}
          />
        </div>
      </div>

      {/* Target 5: MiniAppSplash */}
      <div>
        <span className="text-caption font-bold text-text-muted mb-1 block">5. MiniAppSplash (414 × 896 pt)</span>
        <div id="t3-splash" style={{ width: 414, height: 896 }} className="relative shadow-card overflow-hidden">
          <MiniAppSplash
            appName="Nhận tiền"
            appDescription="Nhận tiền tức thì từ MoMo và tất cả ngân hàng Việt Nam hoàn toàn miễn phí"
            progress={70}
          />
        </div>
      </div>

      {/* Target 6: StickyBottomAction */}
      <div>
        <span className="text-caption font-bold text-text-muted mb-1 block">6. StickyBottomAction (414px)</span>
        <div id="t3-sticky-bottom" style={{ width: 414 }} className="bg-surface shadow-card overflow-hidden">
          <StickyBottomAction label="Tiếp tục" disabled={true} />
        </div>
      </div>
    </div>
  );
}

export default T3CompareGallery;
