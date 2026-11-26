import { ListItem } from './ListItem';
import { Card } from './Card';
import { CreditCard, Shield, User, Bell } from 'lucide-react';

export function ListItemGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">ListItem Variants</h3>
        <Card padding="none" className="max-w-md divide-y divide-border/40">
          <ListItem
            leading={
              <div className="w-10 h-10 rounded-full bg-brand-soft text-brand flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
            }
            title="Ví MoMo"
            subtitle="Số dư: 500.000 ₫"
            trailing="0 ₫"
            chevron
            onClick={() => alert('Chọn ví')}
          />
          <ListItem
            leading={
              <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
            }
            title="Bảo mật tài khoản"
            subtitle="Đã xác thực CCCD"
            actionText="Xem ngay"
            onClick={() => alert('Xem bảo mật')}
          />
          <ListItem
            leading={
              <div className="w-10 h-10 rounded-full bg-border/40 text-text flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
            }
            title="Thông tin cá nhân"
            chevron
            onClick={() => alert('Thông tin')}
          />
          <ListItem
            leading={
              <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
            }
            title="Thông báo hệ thống"
            subtitle="Bạn có 2 ưu đãi mới chưa nhận"
            trailing={
              <span className="px-2 py-0.5 rounded-full bg-danger text-white text-caption font-bold">
                Mới
              </span>
            }
          />
        </Card>
      </div>
    </div>
  );
}

export default ListItemGallery;
