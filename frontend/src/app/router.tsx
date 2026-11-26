import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';

const HomeScreen = lazy(() => import('@/screens/HomeScreen'));
const AssistantSplashScreen = lazy(() => import('@/screens/AssistantSplashScreen'));
const ChatScreen = lazy(() => import('@/screens/ChatScreen'));
const RecommendationDetailScreen = lazy(() => import('@/screens/RecommendationDetailScreen'));
const CampaignDetailScreen = lazy(() => import('@/screens/CampaignDetailScreen'));
const InsightsScreen = lazy(() => import('@/screens/InsightsScreen'));
const CustomersScreen = lazy(() => import('@/screens/CustomersScreen'));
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
    path: '/dev/gallery',
    element: wrapSuspense(GalleryPage),
  },
]);
