import { z } from 'zod';

export const CommunityGroupSchema = z.object({
  name: z.string(),
  privacyLabel: z.string(),
  badgeLabel: z.string(),
});
export type CommunityGroupInfo = z.infer<typeof CommunityGroupSchema>;

export const CommunityTopicSchema = z.object({
  id: z.string(),
  title: z.string(),
  postCountLabel: z.string(),
});
export type CommunityTopic = z.infer<typeof CommunityTopicSchema>;

export const CommunityPostSchema = z.object({
  id: z.string(),
  author: z.string(),
  initials: z.string().optional(),
  verified: z.boolean(),
  timeLabel: z.string(),
  content: z.string(),
  illustration: z.enum(['einvoice']).optional(),
  ctaLabel: z.string().optional(),
  ctaTo: z.string().optional(),
  likesCount: z.number().int().nonnegative(),
  commentsCount: z.number().int().nonnegative(),
});
export type CommunityPost = z.infer<typeof CommunityPostSchema>;

export const COMMUNITY_GROUP: CommunityGroupInfo = CommunityGroupSchema.parse({
  name: 'Cộng đồng Kinh Doanh Hiệu Quả',
  privacyLabel: 'Nhóm công khai · 36.5k thành viên',
  badgeLabel: 'Mở cửa hàng 0đ',
});

export const COMMUNITY_TOPICS: CommunityTopic[] = z.array(CommunityTopicSchema).parse([
  {
    id: 'bi-kip',
    title: 'Bí kíp kinh doanh',
    postCountLabel: '145 bài đăng',
  },
  {
    id: 'doi-tac-az',
    title: 'Đối tác MoMo A-Z',
    postCountLabel: '62 bài đăng',
  },
  {
    id: 'tin-moi',
    title: 'Tin mới cho Đối tác',
    postCountLabel: '69 bài đăng',
  },
]);

export const COMMUNITY_POSTS: CommunityPost[] = z.array(CommunityPostSchema).parse([
  {
    id: 'post-official-einvoice',
    author: 'Đối tác MoMo',
    verified: true,
    timeLabel: '2d · Công khai',
    content:
      'MIỄN PHÍ HÓA ĐƠN ĐIỆN TỬ & CHỮ KÝ SỐ 1 NĂM — Dành riêng cho chủ cửa hàng đang kinh doanh trên MoMo.',
    illustration: 'einvoice',
    ctaLabel: 'Xem Sổ Doanh Thu',
    ctaTo: '/doi-tac/so-thu-chi',
    likesCount: 140,
    commentsCount: 14,
  },
  {
    id: 'post-member-hkd',
    author: 'Võ Chí Hiếu',
    initials: 'VH',
    verified: false,
    timeLabel: '2d · Công khai',
    content:
      'Mình muốn liên kết thêm tài khoản Hộ kinh doanh vào MoMo để tách bạch dòng tiền cửa hàng. Anh chị em hướng dẫn giúp mình với nhé!',
    likesCount: 7,
    commentsCount: 3,
  },
]);
