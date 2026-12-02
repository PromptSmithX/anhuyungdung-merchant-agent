import { COMMUNITY_GROUP, COMMUNITY_POSTS, COMMUNITY_TOPICS } from './data';
import { CommunityGroupCard } from './CommunityGroupCard';
import { CommunityTopicsList } from './CommunityTopicsList';
import { CommunityPostCard } from './CommunityPostCard';

export function PartnerCommunityGallery() {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile bg-bg min-h-screen">
      <div>
        <h2 className="text-heading font-bold text-text">Partner Community Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Các component thẻ nhóm, chủ đề nổi bật và bài viết tab Cộng đồng
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. CommunityGroupCard</span>
        <CommunityGroupCard group={COMMUNITY_GROUP} />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. CommunityTopicsList</span>
        <CommunityTopicsList topics={COMMUNITY_TOPICS} />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">3. CommunityPostCard</span>
        <div className="flex flex-col gap-3">
          {COMMUNITY_POSTS.map((post) => (
            <CommunityPostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default PartnerCommunityGallery;
