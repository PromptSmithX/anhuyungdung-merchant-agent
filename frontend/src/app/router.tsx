import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';

const HomeScreen = lazy(() => import('@/screens/HomeScreen'));
const AssistantSplashScreen = lazy(() => import('@/screens/AssistantSplashScreen'));
const ChatScreen = lazy(async () => {
  const [{ ChatScreen: Component }, { toolRegistry }, { ToolRegistryProvider }] = await Promise.all([
    import('@/screens/ChatScreen'),
    import('@/app/toolRegistry'),
    import('@/features/chat'),
  ]);
  const LazyChatScreen = (props: React.ComponentProps<typeof Component>) => (
    <ToolRegistryProvider value={toolRegistry}>
      <Component {...props} />
    </ToolRegistryProvider>
  );
  return { default: LazyChatScreen };
});
const RecommendationDetailScreen = lazy(() => import('@/screens/RecommendationDetailScreen'));
const CampaignDetailScreen = lazy(() => import('@/screens/CampaignDetailScreen'));
const InsightsScreen = lazy(() => import('@/screens/InsightsScreen'));
const CustomersScreen = lazy(() => import('@/screens/CustomersScreen'));
const ReceiveMoneySplashScreen = lazy(() => import('@/screens/ReceiveMoneySplashScreen'));
const ReceiveMoneyHomeScreen = lazy(() => import('@/screens/ReceiveMoneyHomeScreen'));
const ReceiveMoneyHistoryScreen = lazy(() => import('@/screens/ReceiveMoneyHistoryScreen'));
const ReceiveMoneyVipScreen = lazy(() => import('@/screens/ReceiveMoneyVipScreen'));
const NapRutScreen = lazy(() => import('@/screens/NapRutScreen'));
const PartnerSplashScreen = lazy(() => import('@/screens/PartnerSplashScreen'));
const PartnerOverviewScreen = lazy(() => import('@/screens/PartnerOverviewScreen'));
const PartnerLedgerScreen = lazy(() => import('@/screens/PartnerLedgerScreen'));
const PartnerFinanceScreen = lazy(() => import('@/screens/PartnerFinanceScreen'));
const PartnerAccountScreen = lazy(() => import('@/screens/PartnerAccountScreen'));
const GalleryPage = lazy(() => import('@/dev/gallery/GalleryPage'));

function wrapSuspense(Component: React.ComponentType) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-bg text-text-muted text-body">
          Đang tải...
        </div>
      }
    >
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: wrapSuspense(HomeScreen),
  },
  {
    path: '/assistant',
    element: wrapSuspense(AssistantSplashScreen),
  },
  {
    path: '/chat',
    element: wrapSuspense(ChatScreen),
  },
  {
    path: '/recommendations/:id',
    element: wrapSuspense(RecommendationDetailScreen),
  },
  {
    path: '/campaigns/:id',
    element: wrapSuspense(CampaignDetailScreen),
  },
  {
    path: '/insights',
    element: wrapSuspense(InsightsScreen),
  },
  {
    path: '/customers',
    element: wrapSuspense(CustomersScreen),
  },
  {
    path: '/nap-rut',
    element: wrapSuspense(NapRutScreen),
  },
  {
    path: '/nhan-tien',
    element: wrapSuspense(ReceiveMoneySplashScreen),
  },
  {
    path: '/nhan-tien/home',
    element: wrapSuspense(ReceiveMoneyHomeScreen),
  },
  {
    path: '/nhan-tien/lich-su',
    element: wrapSuspense(ReceiveMoneyHistoryScreen),
  },
  {
    path: '/nhan-tien/vip',
    element: wrapSuspense(ReceiveMoneyVipScreen),
  },
  {
    path: '/doi-tac',
    element: wrapSuspense(PartnerSplashScreen),
  },
  {
    path: '/doi-tac/tong-quan',
    element: wrapSuspense(PartnerOverviewScreen),
  },
  {
    path: '/doi-tac/so-thu-chi',
    element: wrapSuspense(PartnerLedgerScreen),
  },
  {
    path: '/doi-tac/tai-chinh',
    element: wrapSuspense(PartnerFinanceScreen),
  },
  {
    path: '/doi-tac/tai-khoan',
    element: wrapSuspense(PartnerAccountScreen),
  },
  {
    path: '/dev/gallery',
    element: wrapSuspense(GalleryPage),
  },
]);
