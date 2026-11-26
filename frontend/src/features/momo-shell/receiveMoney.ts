// Dữ liệu GIẢ + tiện ích cho miniapp "Nhận tiền" (không dùng tên/SĐT/STK/QR thật).

export const RECEIVE_PROFILE = {
  fullName: 'NGUYỄN MINH AN',
  displayName: 'Nguyễn Minh An',
  initials: 'MA',
  phone: '0901234567',
  maskedAccount: '*******567',
  bankName: 'MoMo - CTCP DV Di động Trực tuyến',
} as const;

export interface QrThemeOption {
  id: string;
  label: string;
}

export const QR_THEMES: QrThemeOption[] = [
  { id: 'default', label: 'Mặc định' },
  { id: 'pouch', label: 'Túi lộc' },
  { id: 'plant', label: 'Cây tiền' },
  { id: 'koi', label: 'Cá koi' },
  { id: 'lion', label: 'Kỳ lân' },
];

export interface ReceiveVoucher {
  id: string;
  tag: string;
  tagIcon: 'bulb' | 'bill' | 'badge';
  title: string;
  desc: string;
  coins: number;
  original: string;
}

export const RECEIVE_VOUCHERS: ReceiveVoucher[] = [
  {
    id: 'v1',
    tag: 'Hóa đơn Điện',
    tagIcon: 'bulb',
    title: 'Ưu đãi 1K',
    desc: 'Cho đơn từ 100K',
    coins: 250,
    original: '1.000',
  },
  {
    id: 'v2',
    tag: 'Thanh toán hóa đơn',
    tagIcon: 'bill',
    title: 'Giảm 15K',
    desc: 'Cho hóa đơn điện, nước, internet từ 0đ',
    coins: 150,
    original: '15.000',
  },
  {
    id: 'v3',
    tag: 'Đồ uống',
    tagIcon: 'badge',
    title: 'Ưu đãi 5K',
    desc: 'Tối đa 20K cho đơn từ 0đ',
    coins: 190,
    original: '5.000',
  },
  {
    id: 'v4',
    tag: 'Di chuyển',
    tagIcon: 'badge',
    title: 'Giảm 10K',
    desc: 'Cho chuyến đi từ 30K',
    coins: 120,
    original: '10.000',
  },
];

export const RECEIVE_UTILITIES = [
  { id: 'split', label: 'Chia tiền' },
  { id: 'group', label: 'Quỹ nhóm' },
  { id: 'abroad', label: 'Nhận tiền quốc tế' },
  { id: 'link', label: 'Link nhận tiền' },
] as const;

export const RECEIVE_HISTORY_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'qr', label: 'Nhận qua QR' },
  { id: 'link', label: 'Link nhận tiền' },
  { id: 'remind', label: 'Nhắc trả tiền' },
] as const;

/** Mốc VIP: `pct` là vị trí hiển thị (%) trên thanh, tinh chỉnh theo ảnh gốc (không tuyến tính). */
export const VIP_MILESTONES = [
  { value: 0, label: '0', pct: 0, tone: 'gold' as const },
  { value: 1_000_000, label: '1tr', pct: 11, tone: 'gold' as const },
  { value: 7_000_000, label: '7tr', pct: 67, tone: 'silver' as const },
  { value: 10_000_000, label: '10tr', pct: 97, tone: 'purple' as const },
];

/** PRNG nhỏ, cố định seed để QR giả luôn giống nhau giữa các lần render. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FAKE_QR_MODULES = 41;

/**
 * Sinh path SVG (đơn vị = 1 module) cho một mã QR GIẢ LẬP: nhiễu ngẫu nhiên + 3 ô định vị ở góc
 * + chừa vùng trống giữa cho avatar. Không mã hoá dữ liệu thật nào, không quét được.
 */
export function buildFakeQrPath(seed = 20260101): string {
  const n = FAKE_QR_MODULES;
  const rand = mulberry32(seed);
  const grid: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      grid[y][x] = rand() < 0.5;
    }
  }

  const clearZone = (x0: number, y0: number, size: number) => {
    for (let y = Math.max(0, y0); y < Math.min(n, y0 + size); y++) {
      for (let x = Math.max(0, x0); x < Math.min(n, x0 + size); x++) {
        grid[y][x] = false;
      }
    }
  };
  const finder = (x0: number, y0: number) => {
    clearZone(x0 - 1, y0 - 1, 9);
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const ring = x === 0 || x === 6 || y === 0 || y === 6;
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[y0 + y][x0 + x] = ring || core;
      }
    }
  };
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);

  // vùng trống cho avatar ở giữa
  const c = Math.floor(n / 2);
  for (let y = c - 4; y <= c + 4; y++) {
    for (let x = c - 4; x <= c + 4; x++) {
      grid[y][x] = false;
    }
  }

  let d = '';
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (grid[y][x]) {
        let w = 1;
        while (x + w < n && grid[y][x + w]) w++;
        d += `M${x} ${y}h${w}v1h-${w}z`;
        x += w;
      } else {
        x++;
      }
    }
  }
  return d;
}
