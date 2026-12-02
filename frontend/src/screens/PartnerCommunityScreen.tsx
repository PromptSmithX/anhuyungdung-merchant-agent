import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { useFrameToast } from '@/patterns/useFrameToast';
import { EmptyState, ErrorState, Skeleton } from '@/ui';
import {
  PartnerLayout,
  PartnerHeader,
  COMMUNITY_GROUP,
  COMMUNITY_POSTS,
  COMMUNITY_TOPICS,
  CommunityGroupCard,
  CommunityTopicsList,
  CommunityPostCard,
  MoniFloatingButton,
  chatHref,
  type CommunityPost,
} from '@/features/partner';

const DEFAULT_ARTIFACT_VERSION = 'snap-2026-11-30-v1';

export interface PartnerCommunityScreenProps {
  posts?: CommunityPost[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/**
 * Tab "Cộng đồng" miniapp Đối tác MoMo (`/doi-tac/cong-dong`).
 */
export function PartnerCommunityScreen({
  posts = COMMUNITY_POSTS,
  loading = false,
  error = null,
  onRetry,
}: PartnerCommunityScreenProps) {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, show: showToast, host: toastHost } = useFrameToast();

  return (
    <PartnerLayout
      activePath="/doi-tac/cong-dong"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
      overlay={
        <MoniFloatingButton
          to={chatHref(
            { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
            undefined,
            'hkd_link'
          )}
          onNavigate={navigate}
        />
      }
      header={
        <PartnerHeader
          mode="title"
          title="Cộng đồng"
          gradient="pink"
          scrollContainerRef={scrollRef}
          onBack={() => navigate('/doi-tac/tong-quan')}
          onHome={() => navigate('/')}
          onSupport={() =>
            navigate(
              chatHref(
                { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
                undefined,
                'golden_hour'
              )
            )
          }
        />
      }
    >
      <div className="px-3 pt-2 pb-20 flex flex-col gap-3">
        <CommunityGroupCard
          group={COMMUNITY_GROUP}
          onDetailClick={() => comingSoon('Chi tiết nhóm')}
          onShareClick={() => comingSoon('Chia sẻ nhóm')}
          onComposerSubmit={() => showToast('Đăng bài viết: Sắp ra mắt')}
        />

        <CommunityTopicsList
          topics={COMMUNITY_TOPICS}
          onTopicClick={(topic) => comingSoon(topic.title)}
        />

        {loading ? (
          <div aria-busy="true" aria-label="Đang tải bài viết" className="flex flex-col gap-3">
            <Skeleton height={160} />
            <Skeleton height={120} />
          </div>
        ) : error ? (
          <ErrorState
            title="Không tải được bảng tin cộng đồng"
            message={error}
            onRetry={onRetry}
          />
        ) : posts.length === 0 ? (
          <EmptyState
            title="Chưa có bài viết nào"
            description="Hãy quay lại sau để xem chia sẻ mới từ cộng đồng Đối tác."
          />
        ) : (
          posts.map((post) => (
            <CommunityPostCard
              key={post.id}
              post={post}
              onCommentClick={() => comingSoon('Bình luận')}
              onShareClick={() => comingSoon('Chia sẻ bài viết')}
            />
          ))
        )}

        <div className="flex justify-center py-2">
          <SimulatedDataBadge />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerCommunityScreen;
