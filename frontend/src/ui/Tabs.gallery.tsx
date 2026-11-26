import { Tabs, TabsList, TabsTrigger, TabsContent } from './Tabs';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export function TabsGallery() {
  return (
    <div className="flex flex-col gap-8 p-4 max-w-md">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Folder Variant (nap_rut style)</h3>
        <p className="text-caption text-text-muted mb-3">
          Tab có cạnh chuyển tiếp CONG mềm dạng sóng giữa tab active và inactive, icon trong ô vuông bo góc (nền hồng khi active / viền xám khi inactive), chữ active hồng semi-bold, inactive đen regular.
        </p>

        <div data-shot="tabs_folder">
          <Tabs defaultValue="nap" variant="folder">
            <TabsList>
              <TabsTrigger
                value="nap"
                position="left"
                icon={<ArrowDownLeft className="w-4 h-4 text-brand" />}
              >
                Nạp tiền
              </TabsTrigger>
              <TabsTrigger
                value="rut"
                position="right"
                icon={<ArrowUpRight className="w-4 h-4" />}
              >
                Rút tiền
              </TabsTrigger>
            </TabsList>
            <TabsContent value="nap">
              <h4 className="font-bold text-body text-text">Nội dung tab Nạp tiền</h4>
              <p className="text-caption text-text-muted mt-1">
                Thẻ nội dung trắng nối liền mạch với tab Nạp tiền đang active.
              </p>
            </TabsContent>
            <TabsContent value="rut">
              <h4 className="font-bold text-body text-text">Nội dung tab Rút tiền</h4>
              <p className="text-caption text-text-muted mt-1">
                Thẻ nội dung trắng nối liền mạch với tab Rút tiền đang active.
              </p>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Underline Variant</h3>
        <p className="text-caption text-text-muted mb-3">
          Vạch chỉ báo màu hồng brand dưới chân tab active.
        </p>

        <Tabs defaultValue="tab1" variant="underline">
          <TabsList>
            <TabsTrigger value="tab1">Tất cả (12)</TabsTrigger>
            <TabsTrigger value="tab2">Đang xử lý</TabsTrigger>
            <TabsTrigger value="tab3">Đã xong</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">
            <p className="text-body text-text">Danh sách tất cả các mục.</p>
          </TabsContent>
          <TabsContent value="tab2">
            <p className="text-body text-text">Danh sách đang xử lý.</p>
          </TabsContent>
          <TabsContent value="tab3">
            <p className="text-body text-text">Danh sách đã hoàn tất.</p>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default TabsGallery;
