import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MiniAppSplash } from '@/patterns/MiniAppSplash';
import { MobileFrame } from '@/patterns/MobileFrame';
import { IconSearchSparkle } from '@/ui/icons';

/**
 * AssistantSplashScreen: Màn hình splash chuyển tiếp ~700ms vào miniapp Trợ lý AI (/chat)
 */
export function AssistantSplashScreen() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(25);

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(65), 250);
    const t2 = setTimeout(() => setProgress(100), 500);
    const t3 = setTimeout(() => {
      navigate('/chat', { replace: true });
    }, 700);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [navigate]);

  return (
    <MobileFrame contentClassName="p-0 overflow-hidden">
      <MiniAppSplash
        appName="Trợ lý AI"
        headerTitle="Trợ lý AI"
        appDescription="Trợ thủ thông minh đồng hành cùng kinh doanh"
        icon={<IconSearchSparkle size={36} className="text-brand" />}
        progress={progress}
        statusBar
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
      />
    </MobileFrame>
  );
}

export default AssistantSplashScreen;
