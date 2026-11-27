import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MiniAppSplash } from '@/patterns/MiniAppSplash';
import { MobileFrame } from '@/patterns/MobileFrame';
import { IconMomoBusiness } from '@/ui/icons';

/** /doi-tac: splash miniapp Đối tác MoMo ~800ms rồi chuyển tiếp vào /doi-tac/tong-quan */
export function PartnerSplashScreen() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(44);

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(65), 300);
    const t2 = setTimeout(() => setProgress(100), 600);
    const t3 = setTimeout(() => navigate('/doi-tac/tong-quan', { replace: true }), 800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [navigate]);

  return (
    <MobileFrame className="bg-bg-brand-tint" contentClassName="p-0 overflow-hidden -mt-11 z-0">
      <MiniAppSplash
        appName="Đối tác MoMo"
        headerTitle="Đối tác MoMo"
        appDescription="Nền tảng quản lý kinh doanh & tài chính toàn diện"
        icon={<IconMomoBusiness size={60} />}
        progress={progress}
        statusBar
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
      />
    </MobileFrame>
  );
}

export default PartnerSplashScreen;
