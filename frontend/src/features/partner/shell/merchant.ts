export interface MerchantProfile {
  name: string;
  role: string;
  storeName: string;
  partnerCode: string;
  walletNumber: string;
  withdrawalLimit: number;
  kybStatus: string;
  supportHotline: string;
}

/**
 * Hồ sơ mock hư cấu cho Đối tác MoMo (tuân thủ luật bảo mật thông tin, không dùng dữ liệu người thật).
 */
export const MOCK_MERCHANT: MerchantProfile = {
  name: 'NGUYỄN MINH THƯ',
  role: 'Chủ cửa hàng',
  storeName: 'Tiệm Bánh An Nhiên',
  partnerCode: 'MOMOFWUR20261124',
  walletNumber: '0975 711 403',
  withdrawalLimit: 49972500,
  kybStatus: 'Đã duyệt',
  supportHotline: '1900 636 652',
};
