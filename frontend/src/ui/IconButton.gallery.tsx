import { IconButton } from './IconButton';
import { Bell, ArrowLeft, Headphones, Home, Search, MessageSquare } from 'lucide-react';

export function IconButtonGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Variants (Plain, Light, Glass)</h3>
        <div className="flex flex-wrap items-center gap-4">
          <IconButton variant="plain" aria-label="Tìm kiếm">
            <Search className="w-5 h-5" />
          </IconButton>
          <IconButton variant="light" aria-label="Quay lại">
            <ArrowLeft className="w-5 h-5" />
          </IconButton>
          <div className="p-3 bg-gradient-to-r from-brand to-brand-strong rounded-lg flex items-center gap-3">
            <IconButton variant="glass" aria-label="Hỗ trợ">
              <Headphones className="w-5 h-5" />
            </IconButton>
            <IconButton variant="glass" aria-label="Trang chủ">
              <Home className="w-5 h-5" />
            </IconButton>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">With Badge (Chấm đỏ có số)</h3>
        <div className="flex flex-wrap items-center gap-4">
          <IconButton variant="light" badge={1} aria-label="Thông báo (1)">
            <Bell className="w-5 h-5" />
          </IconButton>
          <IconButton variant="light" badge={12} aria-label="Tin nhắn (12)">
            <MessageSquare className="w-5 h-5" />
          </IconButton>
          <IconButton variant="light" badge={150} aria-label="Thông báo (150)">
            <Bell className="w-5 h-5" />
          </IconButton>
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Sizes (sm, md, lg)</h3>
        <div className="flex flex-wrap items-center gap-4">
          <IconButton size="sm" variant="light" aria-label="Small">
            <Search className="w-4 h-4" />
          </IconButton>
          <IconButton size="md" variant="light" aria-label="Medium">
            <Search className="w-5 h-5" />
          </IconButton>
          <IconButton size="lg" variant="light" aria-label="Large">
            <Search className="w-6 h-6" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}

export default IconButtonGallery;
