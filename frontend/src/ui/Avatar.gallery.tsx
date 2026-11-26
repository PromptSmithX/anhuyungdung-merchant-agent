import { Avatar } from './Avatar';
import { Badge } from './Badge';

export function AvatarGallery() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Sizes (Initials)</h3>
        <div className="flex items-center gap-4">
          <Avatar size="sm" name="Cà phê Chiều Tà" />
          <Avatar size="md" name="Cà phê Chiều Tà" />
          <Avatar size="lg" name="Mây Beauty Spa" />
          <Avatar size="xl" name="Tiệm Bánh An Nhiên" />
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">With Badge</h3>
        <div className="flex items-center gap-4">
          <Avatar
            size="lg"
            name="Cà phê Chiều Tà"
            badge={<Badge variant="dot" />}
          />
          <Avatar
            size="xl"
            name="MoMo VIP"
            badge={<Badge variant="accent">VIP</Badge>}
          />
        </div>
      </div>
    </div>
  );
}

export default AvatarGallery;
