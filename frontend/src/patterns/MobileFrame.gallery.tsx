import { MobileFrame } from './MobileFrame';

export function MobileFrameGallery() {
  return (
    <div className="p-4">
      <h2 className="text-title font-semibold text-text mb-4">Mobile Frame Demo</h2>
      <MobileFrame>
        <div className="p-4">
          <p className="text-body text-text">Nội dung bên trong MobileFrame (max 430px)</p>
        </div>
      </MobileFrame>
    </div>
  );
}

export default MobileFrameGallery;
