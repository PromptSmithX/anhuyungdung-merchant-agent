import { useState } from 'react';
import { PartnerLayout } from './PartnerLayout';
import { PartnerHeader } from './PartnerHeader';

export function PartnerLayoutGallery() {
  const [activeTab, setActiveTab] = useState('/doi-tac/tong-quan');

  return (
    <div className="w-full flex justify-center p-4">
      <div className="w-full max-w-mobile h-mobile-screen border border-border rounded-2xl overflow-hidden shadow-card">
        <PartnerLayout activePath={activeTab}>
          <PartnerHeader
            mode={activeTab === '/doi-tac/tong-quan' ? 'merchant' : 'title'}
            title={
              activeTab === '/doi-tac/so-thu-chi'
                ? 'Sổ thu chi'
                : activeTab === '/doi-tac/tai-chinh'
                  ? 'Hỗ trợ tài chính'
                  : 'Tài khoản'
            }
            merchant={{ name: 'NGUYỄN MINH THƯ', role: 'Chủ cửa hàng' }}
            gradient={
              activeTab === '/doi-tac/tong-quan'
                ? 'overview'
                : activeTab === '/doi-tac/so-thu-chi'
                  ? 'blue'
                  : activeTab === '/doi-tac/tai-chinh'
                    ? 'orange'
                    : 'pink'
            }
          />
          <div className="p-4 flex flex-col gap-3">
            <div className="p-4 rounded-xl bg-surface border border-border shadow-xs">
              <h3 className="text-title font-bold text-text">Khung miniapp Đối tác MoMo</h3>
              <p className="text-caption text-text-muted mt-1">
                Đang ở tab: <code className="text-brand">{activeTab}</code>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('/doi-tac/tong-quan')}
                  className="px-2.5 py-1 text-caption rounded-md bg-bg text-text border border-border cursor-pointer"
                >
                  Tab Tổng quan
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('/doi-tac/so-thu-chi')}
                  className="px-2.5 py-1 text-caption rounded-md bg-bg text-text border border-border cursor-pointer"
                >
                  Tab Sổ thu chi
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('/doi-tac/tai-chinh')}
                  className="px-2.5 py-1 text-caption rounded-md bg-bg text-text border border-border cursor-pointer"
                >
                  Tab Tài chính
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('/doi-tac/tai-khoan')}
                  className="px-2.5 py-1 text-caption rounded-md bg-bg text-text border border-border cursor-pointer"
                >
                  Tab Tài khoản
                </button>
              </div>
            </div>
          </div>
        </PartnerLayout>
      </div>
    </div>
  );
}

export default PartnerLayoutGallery;
