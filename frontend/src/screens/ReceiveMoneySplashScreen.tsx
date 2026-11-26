import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MiniAppSplash } from '@/patterns/MiniAppSplash';
import { MobileFrame } from '@/patterns/MobileFrame';

/** /nhan-tien: splash chuyển tiếp ~800ms rồi vào /nhan-tien/home (loading/0). */
export function ReceiveMoneySplashScreen() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(44);

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(65), 300);
    const t2 = setTimeout(() => setProgress(100), 600);
    const t3 = setTimeout(() => navigate('/nhan-tien/home', { replace: true }), 800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [navigate]);

  return (
    <MobileFrame className="bg-bg-brand-tint" contentClassName="p-0 overflow-hidden -mt-11 z-0">
      <MiniAppSplash
        appName="Nhận tiền"
        progress={progress}
        statusBar
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
      />
    </MobileFrame>
  );
}

export default ReceiveMoneySplashScreen;
