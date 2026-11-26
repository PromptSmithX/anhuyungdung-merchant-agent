import { Skeleton } from './Skeleton';
import { Card } from './Card';

export function SkeletonGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-md">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Skeleton Variants</h3>
        <div className="flex flex-col gap-3">
          <Skeleton variant="text" />
          <Skeleton variant="text" width="60%" />
          <div className="flex items-center gap-3">
            <Skeleton variant="circular" width={44} height={44} />
            <div className="flex flex-col gap-2 flex-1">
              <Skeleton variant="text" width="40%" />
              <Skeleton variant="text" width="80%" />
            </div>
          </div>
          <Skeleton variant="rectangular" height={100} />
        </div>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Card Skeleton Preset</h3>
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Skeleton variant="text" width={120} height={20} />
            <Skeleton variant="circular" width={24} height={24} />
          </div>
          <Skeleton variant="text" width="100%" height={16} />
          <Skeleton variant="text" width="75%" height={16} />
          <div className="flex gap-2 pt-2">
            <Skeleton variant="rectangular" height={36} className="flex-1" />
            <Skeleton variant="rectangular" height={36} className="flex-1" />
          </div>
        </Card>
      </div>
    </div>
  );
}

export default SkeletonGallery;
