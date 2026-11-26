# Frontend UI Spec: Agent đồng hành tiểu thương MoMo

> File này dành cho coding agent và **chỉ nói về frontend** (mobile web UI).
> Backend (logic agent, viết bằng Python) là phần riêng, chưa chốt, **không thuộc phạm vi task này**.
> Đọc hết file trước khi viết dòng code đầu tiên. Mục 1 nên copy vào `frontend/AGENTS.md` (hoặc `CLAUDE.md`).

---

## 0. Phạm vi và mục tiêu

**Làm:** toàn bộ giao diện mobile web, chạy hoàn chỉnh bằng **dữ liệu mock**, deploy được dạng web tĩnh.

**Không làm:** backend, logic agent, gọi LLM, tính toán số liệu nghiệp vụ, chọn framework/kiến trúc backend.

**Mục tiêu:**
- Cảm giác giống một miniapp nằm trong app MoMo, để giám khảo thấy "đây là thứ có thể nằm trong MoMo".
  Screenshot tham chiếu chụp từ **app MoMo cá nhân** (không phải MoMo Đối Tác): chỉ lấy **ngôn ngữ thiết kế**
  (màu, header, tab bar, card, khoảng cách); nội dung nghiệp vụ là của tiểu thương.
- Mọi con số trên màn hình đến từ **dữ liệu tool** (hiện là file mock JSON, sau này là API backend). UI không tự tính số nghiệp vụ.
- **Module lỏng:** đổi giao diện (theme), đổi nguồn dữ liệu (mock ↔ API), thêm/bớt tool, thêm/bớt màn hình đều là thay đổi cục bộ.
- Ý tưởng UI chưa chốt, nên phải đổi được toàn bộ "look" chỉ bằng file theme.

---

## 1. Luật bắt buộc cho agent (copy vào frontend/AGENTS.md)

```md
## Frontend rules
0. Chỉ tạo/sửa file trong `frontend/`. `screenshot/` chỉ đọc. Không tạo `backend/` hay code server.
1. Style: chỉ dùng token (CSS variables / class Tailwind ánh xạ token). Cấm hex/rgb trong component,
   cấm arbitrary value kiểu `p-[13px]`, `text-[#E0157E]`.
2. Không tạo component mới khi đã có cái gần giống → thêm `variant`/prop. Tạo mới thì phải thêm vào gallery.
3. Tuân thủ luật import ở mục 3 (có ESLint chặn). Feature không import feature khác.
4. Chỉ import một feature qua `features/<name>/index.ts`, cấm deep import.
5. Component UI nhận dữ liệu qua props, không fetch. Chỉ hook trong `features/*/hooks` được gọi DataSource.
6. Mọi dữ liệu từ ngoài (mock JSON, API, stream) phải parse qua schema Zod trong `src/contracts`.
7. Mọi số tiền/ngày/phần trăm hiển thị qua `lib/format` (vi-VN). Không `toFixed` rải rác.
8. Mỗi component hiển thị dữ liệu phải có 3 trạng thái: loading (Skeleton), empty, error.
9. Code từ screenshot: liệt kê component sẽ dùng/tạo TRƯỚC, chờ người duyệt, rồi mới code.
10. Mục tiêu là GIỐNG app MoMo nhất có thể (bài dự thi cho MoMo): icon tiện ích, icon tab bar, logo "mo mo"
    được VẼ LẠI bằng SVG trong `src/ui/icons/` theo screenshot (không crop ảnh chụp). Không dùng tên cửa hàng thật.
    Màn nào có dữ liệu thì có nhãn "Dữ liệu mô phỏng" (đã gắn sẵn trong AppShell).
10b. Screenshot chứa dữ liệu thật (họ tên, SĐT, mã QR, poster phim, logo MoMo/VietQR/napas/PCI).
    TUYỆT ĐỐI không chép tên/SĐT/QR/poster thật vào code, fixture hay asset: tên/SĐT dùng giá trị giả,
    QR dùng ảnh giả lập, poster dùng ảnh minh hoạ tự tạo. Logo (MoMo, VietQR, napas…) vẽ lại SVG theo luật 10.
11. Không chứa API key nào trong code frontend.
12. Xong mỗi task: `pnpm lint && pnpm typecheck && pnpm test` phải xanh.
```

---

## 2. Cấu trúc thư mục dự án

```
<project>/
├─ screenshot/           # ảnh chụp app MoMo — agent CHỈ ĐỌC
│  ├─ home/              # trang chủ (3 ảnh, cuộn từ trên xuống)
│  ├─ loading/           # màn chờ mở miniapp (splash)
│  ├─ nap_rut/           # Nạp/Rút: có bàn phím, không bàn phím, tab Rút tiền
│  ├─ nhan_tien/         # Nhận tiền: trang chủ (cuộn) → Lịch sử (empty) → VIP Club
│  └─ ...                # mỗi màn 1 thư mục; tên file là timestamp, THỨ TỰ = thứ tự chụp
├─ frontend/             # TOÀN BỘ code agent viết nằm ở đây
└─ backend/              # (sẽ có sau, Python) — agent KHÔNG đụng vào
```

Frontend phải chạy độc lập: `cd frontend && pnpm install && pnpm dev` là chạy được toàn bộ app bằng mock, không cần backend.

---

## 3. Tech stack frontend

Lấy bản ổn định mới nhất của mỗi thư viện tại thời điểm cài, đọc changelog nếu có breaking change.

| Hạng mục | Chọn | Lý do |
|---|---|---|
| Package manager | **pnpm** | Nhanh, lockfile chặt |
| Framework | **React + TypeScript (strict)** | Phổ biến nhất, AI code ổn định nhất |
| Build | **Vite** | Build ra file tĩnh, host ở đâu cũng được |
| Style | **Tailwind CSS v4** (token khai báo bằng `@theme` + CSS variables) | Token là nguồn duy nhất; đổi theme = đổi biến CSS |
| Primitive có hành vi | **Radix UI** (Dialog, Tabs, Toast…) hoặc copy mẫu từ shadcn/ui | Có sẵn accessibility, ta chỉ lo phần style |
| Routing | **React Router** (chế độ SPA, lazy route) | Đơn giản, tách code theo màn |
| Server state | **TanStack Query** | Tự lo loading/error/cache |
| Client state | **Zustand** (rất ít: trạng thái duyệt đề xuất, cửa hàng đang chọn) | Nhẹ |
| Validate | **Zod** | Kiểm tra dữ liệu mock/API đúng hợp đồng |
| Chart | **Recharts** (lazy load) | Có Area để vẽ dải khoảng dự báo |
| Icon | **lucide-react** (import từng icon) | Bộ mở, tree-shake tốt |
| Font | **Be Vietnam Pro** tự host qua `@fontsource` | Dấu tiếng Việt đẹp |
| Test | **Vitest + Testing Library** | Test format, schema, renderer với fixture |
| Lint kiến trúc | **ESLint + eslint-plugin-boundaries** | Tự động chặn import sai tầng |
| Deploy | Web tĩnh (dự kiến Cloudflare Pages) | `pnpm build` → thư mục `dist/` |

**Không dùng:** Next.js/SSR, Redux, UI kit nặng (MUI/Ant), CSS-in-JS runtime.

---

## 4. Kiến trúc frontend

```
frontend/
├─ AGENTS.md
├─ public/_redirects            # /*  /index.html  200  (SPA fallback)
├─ .env.example                 # VITE_DATA_SOURCE=mock  VITE_API_BASE=
└─ src/
   ├─ app/                      # Tầng 6: router, providers, AppShell, toolRegistry
   ├─ screens/                  # Tầng 5: ghép feature thành màn hình
   ├─ features/                 # Tầng 4: mỗi nghiệp vụ một thư mục, độc lập nhau
   │  ├─ brief/                 # bản tin sáng
   │  ├─ kpis/
   │  ├─ segments/
   │  ├─ risk/                  # khách sắp rời bỏ + giá trị khách
   │  ├─ forecast/
   │  ├─ anomaly/
   │  ├─ promo/                 # mô phỏng khuyến mãi + đề xuất + duyệt/sửa
   │  ├─ campaign/              # kết quả chiến dịch
   │  ├─ chat/
   │  └─ momo-shell/            # phần trang trí giống MoMo (nhận tiền, lưới tiện ích) — TĨNH
   ├─ patterns/                 # Tầng 3: khung app (MobileFrame, AppHeader, TabBar, BottomSheet…)
   ├─ ui/                       # Tầng 2: primitive không biết nghiệp vụ (Button, Card, Chip…)
   ├─ data/                     # DataSource interface + mock + api adapter
   │  └─ mock/fixtures/<storeId>/<tool>.json
   ├─ contracts/                # schema Zod: hợp đồng dữ liệu UI cần nhận
   ├─ lib/                      # format, cn, utils thuần
   ├─ theme/                    # Tầng 1: tokens.css + themes/*.css
   └─ dev/gallery/              # trang /dev/gallery tự gom mọi *.gallery.tsx
```

### 4.1 Cấu trúc một feature

```
features/promo/
├─ index.ts                 # PUBLIC API — chỉ export những gì bên ngoài được dùng
├─ hooks/usePromoSimulation.ts
├─ components/
│  ├─ PromoSimCard.tsx
│  ├─ PromoSimCard.gallery.tsx
│  └─ RecommendationCard.tsx
├─ renderers.ts             # { simulate_promo: PromoSimCard, draft_campaign: RecommendationCard }
└─ store.ts                 # (nếu cần) trạng thái duyệt/sửa
```

Xoá một feature = xoá thư mục + xoá 1 dòng trong `app/toolRegistry.ts` + bỏ khỏi screen dùng nó.

### 4.2 Luật import (ESLint chặn)

| Tầng | Được import | Không được import |
|---|---|---|
| `theme`, `lib` | — | mọi thứ khác trong `src` |
| `contracts` | `zod` | mọi thứ trong `src` |
| `ui` | `theme`, `lib` | `patterns`, `features`, `data` |
| `patterns` | `ui`, `lib`, `theme` | `features`, `data` |
| `data` | `contracts`, `lib` | `ui`, `patterns`, `features` |
| `features/X` | `ui`, `patterns`, `data`, `contracts`, `lib` | `features/Y`, `screens`, `app` |
| `screens` | `features/*/index.ts`, `patterns`, `ui` | deep import feature, `data` trực tiếp |
| `app` | tất cả (qua public API) | — |

**Chat không import feature khác.** Chat nhận `toolRegistry` từ `app` qua React context (xem 6.2).

---

## 5. Design tokens và theme

### 5.1 Nguyên tắc
- `theme/tokens.css` khai báo **tên token ngữ nghĩa** (`--color-brand`, `--color-surface`…).
- `theme/themes/momo.css` và `theme/themes/neutral.css` gán **giá trị**.
- Đổi look toàn app = đổi `data-theme` trên `<html>`. Component không bao giờ biết đang ở theme nào.

### 5.2 Token (giá trị là placeholder, lấy bằng color picker từ screenshot rồi thay)

```css
/* theme/tokens.css — dùng với Tailwind v4 @theme */
@theme {
  --color-brand: var(--t-brand);
  --color-brand-fg: var(--t-brand-fg);
  --color-brand-soft: var(--t-brand-soft);
  --color-brand-strong: var(--t-brand-strong); /* magenta đậm: thẻ "Ngân hàng nhận" */
  --color-accent: var(--t-accent);             /* cam: badge "Mới", xu, "Mở Túi ngay" */
  --color-link: var(--t-link);                 /* xanh dương: link/hành động phụ */
  --color-bg: var(--t-bg);
  --color-bg-brand-tint: var(--t-bg-brand-tint); /* nền hồng rất nhạt (splash) */
  --color-surface: var(--t-surface);
  --color-text: var(--t-text);
  --color-text-muted: var(--t-text-muted);
  --color-border: var(--t-border);
  --color-success: var(--t-success);   /* lời, tăng */
  --color-danger: var(--t-danger);     /* lỗ, giảm, rủi ro */
  --color-warning: var(--t-warning);
  --color-info: var(--t-info);

  --spacing: 4px;   /* p-1=4, p-2=8, p-3=12, p-4=16, p-6=24, p-8=32 */

  --radius-sm: 8px;  --radius-md: 12px;  --radius-lg: 16px;  --radius-full: 9999px;

  --font-sans: "Be Vietnam Pro", system-ui, sans-serif;
  --text-caption: 12px; --text-body: 14px; --text-title: 16px; --text-subheading: 18px;
  --text-heading: 20px; --text-display: 28px;

  --shadow-card: var(--t-shadow-card);
  --shadow-sheet: var(--t-shadow-sheet);
}

/* Gradient không đưa vào @theme màu; khai báo biến thường, dùng qua utility riêng trong tokens.css */
:root {
  --header-home: var(--t-header-home); /* xanh lime + vân sóng (trang chủ) */
  --header-sub: var(--t-header-sub);   /* hồng nhạt → trong suốt (màn con) */
}
```

```css
/* theme/themes/momo.css */
[data-theme="momo"] {
  /* Giá trị ƯỚC LƯỢNG từ screenshot — dùng color picker trên ảnh gốc để chốt */
  --t-brand: #EB2F8B;        /* hồng tươi: nút "Vào xem", tab active, progress */
  --t-brand-fg: #FFFFFF;
  --t-brand-soft: #FDEAF4;   /* nền thẻ "Ví MoMo" được chọn, chip lọc active */
  --t-brand-strong: #A50064; /* thẻ "Ngân hàng nhận" */
  --t-accent: #FF6A13;
  --t-link: #1F6FEB;
  --t-bg: #F2F2F7;           /* xám-tím nhạt */
  --t-bg-brand-tint: #FDF4F9;
  --t-surface: #FFFFFF;
  --t-header-home: linear-gradient(180deg, #DDF29A 0%, #EEF7C9 100%);
  --t-header-sub: linear-gradient(180deg, #F9CFE3 0%, #FDF4F9 100%);
  /* ... */
}
```

Khoảng cách chỉ dùng: 4, 8, 12, 16, 24, 32. Bo góc chỉ dùng 3 mức + full. Cỡ chữ chỉ dùng 6 mức. Screenshot ra 13px hay 15px thì làm tròn về thang.

---

## 6. Dữ liệu: mock trước, API sau

Backend chưa chốt nên frontend **tự định nghĩa hợp đồng dữ liệu nó cần** (schema Zod trong `src/contracts`). Toàn bộ chỗ nói chuyện với backend gom vào **một adapter**. Khi backend Python chốt, chỉ sửa adapter đó.

### 6.1 DataSource: đổi mock ↔ API bằng 1 biến môi trường

```ts
// data/DataSource.ts
export interface DataSource {
  getStores(): Promise<StoreSummary[]>;
  getTool<T extends ToolName>(storeId: string, tool: T, args?: ToolArgs<T>): Promise<ToolOutput<T>>;
  streamChat(storeId: string, messages: ChatMessage[], signal: AbortSignal): AsyncIterable<ChatEvent>;
  approveCampaign(storeId: string, draft: CampaignDraft): Promise<CampaignStatus>;
}
```

- `data/mock/MockDataSource.ts`: **bản chính hiện tại.** Đọc `fixtures/<storeId>/<tool>.json`, giả lập độ trễ 300–800 ms, giả lập stream chat theo kịch bản soạn sẵn (xem 6.3).
- `data/api/ApiDataSource.ts`: **chỉ để khung**, gọi `VITE_API_BASE`, chưa cần chạy được. Đánh dấu `// TODO: khớp với backend khi chốt`.
- `data/index.ts`: chọn theo `VITE_DATA_SOURCE=mock|api`, mặc định `mock`.

### 6.2 Tool registry: một tool ứng với một renderer

```ts
// app/toolRegistry.ts — chỗ DUY NHẤT nối tool với UI
import { kpiRenderers } from "@/features/kpis";
import { promoRenderers } from "@/features/promo";
export const toolRegistry: ToolRegistry = { ...kpiRenderers, ...promoRenderers /* ... */ };
// Tool không có renderer → FallbackToolCard (tên tool + JSON gọn), không crash.
```

Renderer có signature cố định: `(props: { data: ToolOutput<T>; compact?: boolean }) => JSX`.
`compact` = trong bong bóng chat; không compact = trên màn chi tiết. **Cùng một component cho cả hai chỗ.**

| Tool | Feature | Renderer |
|---|---|---|
| `morning_brief` | brief | `BriefCard` (3 dòng tóm tắt + danh sách insight) |
| `get_kpis` | kpis | `KpiGrid`, `PeakHoursHeatmap` |
| `segment_customers` | segments | `SegmentList` |
| `customers_at_risk` | risk | `RiskList` (thanh P(alive)) |
| `customer_value` | risk | `ClvList` |
| `forecast` | forecast | `ForecastChart` (đường + **dải khoảng**) |
| `detect_anomaly` | anomaly | `AnomalyAlert` |
| `simulate_promo` | promo | `PromoSimCard` |
| `draft_campaign` | promo | `RecommendationCard` (Duyệt / Sửa / Bỏ) |
| `measure_campaign` | campaign | `CampaignResultCard` (nhóm nhận vs đối chứng) |

### 6.3 Sự kiện chat (UI nhận dạng stream)

```ts
// contracts/chat-events.ts
type ChatEvent =
  | { type: "tool_call";   id: string; name: ToolName; args: unknown }   // ToolCallIndicator "Đang phân tích…"
  | { type: "tool_result"; id: string; name: ToolName; data: unknown }   // render qua toolRegistry (compact)
  | { type: "text_delta";  text: string }                                // stream chữ vào bong bóng
  | { type: "error";       message: string }
  | { type: "done" };
```

- Mỗi tool có nhãn tiếng Việt cho indicator, ví dụ `segment_customers` → "Đang phân nhóm khách hàng…". Nhãn đặt trong `contracts/tool-labels.ts`.
- Mock chat: soạn sẵn **5–8 kịch bản** trong `fixtures/chat-scripts.json`, chọn theo từ khoá câu hỏi (ví dụ "rời bỏ", "khuyến mãi", "doanh thu", "tuần sau"), không khớp thì trả câu mặc định. Mỗi kịch bản là chuỗi event như trên, phát ra có độ trễ để thấy hiệu ứng stream.

### 6.4 Schema mẫu (nháp; khi backend chốt thì chỉnh cho khớp)

```ts
export const GetKpisOutput = z.object({
  period: z.object({ from: z.string(), to: z.string() }),
  revenue: z.number(), orders: z.number(), aov: z.number(),
  vsPrevWeek: z.object({ revenuePct: z.number(), ordersPct: z.number(), aovPct: z.number() }),
  heatmap: z.array(z.array(z.number())),          // 7 thứ × 24 giờ
  peakHours: z.array(z.number()), lowHours: z.array(z.number()),
  isSimulated: z.literal(true),
});

export const SimulatePromoOutput = z.object({
  discountPct: z.number(), marginPct: z.number(), aov: z.number(),
  expectedRedemptions: z.number(),           // k
  expectedIncremental: z.number(),           // i
  breakEvenRatio: z.number(),                // d/m
  netProfit: z.number(),
  verdict: z.enum(["profit", "breakeven", "loss"]),
  assumptions: z.array(z.string()),          // hiển thị "Căn cứ" dưới card
});
```

Fixture cho 3 cửa hàng mô phỏng: tiệm bánh, spa, cà phê specialty (tên tự đặt, không trùng cửa hàng thật). Số liệu trong fixture phải hợp lý và nhất quán với nhau (doanh thu = số đơn × giá trị đơn TB…), nhưng UI **không** tự tính lại.

---

## 7. Danh mục component

Mỗi component có file `*.gallery.tsx` hiển thị mọi variant + loading/empty/error.

### 7.1 `ui/`: primitive (không biết nghiệp vụ)
`Button` (primary / secondary / outline-brand ("Thử ngay") / ghost / danger; sm / md; loading; disabled) · `IconButton` (tròn; có `badge` số như chuông thông báo) · `Card` (default / highlight / outline / brand-outline / gold-gradient) · `ListItem` (leading icon/avatar, title, subtitle, trailing value / chevron / text-action "Xem ngay") · `Chip` (neutral / brand / success / danger / warning; **filter** có trạng thái selected viền hồng) · `AmountChips` (50.000 / 100.000 / 200.000) · `Badge` (vd "Mới" nền cam) · `Avatar` · `Divider` · `Skeleton` · `EmptyState` (có minh hoạ) · `ErrorState` (có nút thử lại) · `Toast` · `Tabs` (underline / **folder** kiểu Nạp tiền–Rút tiền) · `SegmentedControl` · `ProgressBar` (linear / **milestone** có mốc 0–1tr–7tr–10tr + bubble giá trị) · `PaginationDots` · `Switch` · `SearchPill` ("Tìm giao dịch") · `Money` · `Delta` (▲▼ % có màu) · `TextField` (outlined + **floating label**; variant `money`) · `Slider`

### 7.2 `patterns/`: khung app
`MobileFrame` (max-width 430px, căn giữa trên desktop, safe-area) · `AppShell` (header + content + TabBar + nhãn "Dữ liệu mô phỏng") · `AppHeader` — 3 variant theo screenshot:
  - `home`: nền `--header-home`, ô tìm kiếm dạng pill có icon sparkle + `IconButton` chuông (badge) + chat
  - `sub`: nền `--header-sub`, nút back tròn + tiêu đề + **capsule phải** "hỗ trợ | home"
  - `plain`: nền trắng, khi nội dung đã cuộn

`TabBar` — 2 variant: `main` (5 mục, nút QR tròn nổi ở giữa, mục active có vạch hồng trên) · `sub-app` (3 mục, vạch chỉ báo trên, kiểu "Trang chủ / Lịch sử nhận tiền / VIP Club") · `BottomSheet` · `SectionHeader` (tiêu đề + "›" + menu "…", hoặc "Xem tất cả") · `SectionCard` (card trắng bo lớn bọc SectionHeader + nội dung) · `HorizontalCarousel` (cuộn ngang, item cuối bị cắt) · `StickyBottomAction` (nút full-width cố định đáy, có disabled) · `MiniAppSplash` (icon tròn góc + tên + mô tả + ProgressBar + sóng hồng ở đáy — ảnh `loading/`) · `SimulatedDataBadge` · `StoreSwitcher` (đổi 3 cửa hàng mô phỏng)

### 7.3 `features/chat/`
`MessageList` · `ChatBubble` (user / agent) · `ToolCallIndicator` · `ToolResultSlot` (gọi registry) · `SuggestionChips` · `Composer` (ô nhập + gửi + dừng) · `useChatStream` (đọc `streamChat`, gom event thành message)

### 7.4 `features/momo-shell/`: phần trang trí, tĩnh
`WalletStrip` (Ví MoMo •••• + nút ẩn/hiện, Ví Trả Sau, Túi Thần Tài + dòng "Trung Tâm Tài Chính") · `TopActions` (4 nút Nạp/Rút, Nhận tiền, QR, Ví tiện ích trên header) · `QuickActionsGrid` (4 cột, nhãn 2 dòng) · `ReceiveMoneyCard` (QR nhận tiền — QR giả) · `AccountSelectCard` (thẻ Ví MoMo viền hồng) · `PromoBanner` (ảnh + tiêu đề + nút CTA) · `VoucherCard` (có khía + gạch đứt, giá xu) · `OnboardingChecklist` · `SecurityNotice` (thẻ khiên "An toàn tài sản…", lặp ở nhiều màn) · `TransactionList` (chỉ hiển thị).
Bấm vào chỉ hiện Toast "Tính năng minh hoạ". **Không đầu tư logic**, mục đích là tạo cảm giác đang ở trong app MoMo và dẫn vào điểm vào agent.

---

## 8. Màn hình

| Route | Màn | Ghép từ | Ưu tiên |
|---|---|---|---|
| `/` | **Trang chủ**: `AppHeader home` (ô tìm kiếm sparkle "Trợ thủ … " là **điểm vào `/chat`**), momo-shell, thẻ "Trợ lý AI" nổi bật, `BriefCard`, `TabBar main` | momo-shell, brief | P0 |
| `/chat` | **Chat với agent** (mock stream) | chat (+ registry) | P0 |
| `/recommendations/:id` | **Đề xuất chi tiết**: `RecommendationCard` + `PromoSimCard` + Duyệt / Sửa (BottomSheet có Slider % giảm) / Bỏ | promo | P0 |
| `/campaigns/:id` | **Kết quả chiến dịch** | campaign | P0 |
| `/insights` | **Tổng quan**: KPI, heatmap, dự báo, bất thường | kpis, forecast, anomaly | P1 |
| `/customers` | **Khách hàng**: phân nhóm, sắp rời bỏ, giá trị khách | segments, risk | P1 |
| `/dev/gallery` | Gallery component (bật ở dev hoặc `?dev=1`) | tất cả | P0 |

**Bố cục miniapp agent:** mở từ trang chủ → hiện `MiniAppSplash` 300–800 ms (giống `screenshot/loading`) → vào miniapp dùng `AppHeader sub` + `TabBar sub-app` 3 mục (Trang chủ agent / Khách hàng / Tổng quan), giống cấu trúc màn "Nhận tiền".

**Màn không có screenshot** (chat, đề xuất, chiến dịch, insights, khách hàng): dựng hoàn toàn từ pattern đã rút ra (`SectionCard`, `ListItem`, `AppHeader sub`, `StickyBottomAction`, `BottomSheet`…), không tự chế style mới. `screenshot/nap_rut` không có màn tương ứng; chỉ dùng tham khảo pattern (`Tabs folder`, `TextField money`, `AmountChips` → dùng lại trong BottomSheet "Sửa % giảm").

Khi Sửa % giảm trong BottomSheet: lấy kết quả mô phỏng từ fixture đã soạn sẵn cho vài mức (5%, 10%, 15%, 20%), **không tự tính công thức trong UI**.

Luồng demo phải chạy trọn bằng mock: Trang chủ → bản tin sáng báo "12 khách VIP sắp rời bỏ" → mở đề xuất → xem mô phỏng lời/lỗ → Sửa % → Duyệt → xem kết quả chiến dịch cũ (có nhóm đối chứng) → hỏi agent trong chat.

---

## 9. Quy trình khi nhận screenshot

1. **Kiểm kê, chưa code.** Đọc ảnh trong `screenshot/<màn>/` (đọc theo thứ tự tên file), xuất bảng: tên component, ảnh nào có, variant, đã có trong `ui/`/`patterns/` chưa (có / thêm variant / tạo mới). Lưu bảng vào `frontend/docs/component-inventory.md`.
2. **Rút token.** So màu, cỡ chữ, khoảng cách với token hiện có. Đề xuất cập nhật `themes/momo.css`, hạn chế thêm token mới.
3. **Chờ người duyệt** bảng kiểm kê.
4. Build hoặc mở rộng component trong gallery.
5. Ghép màn hình chỉ từ component đã có.
6. Đặt ảnh gốc và bản build cạnh nhau, ghi khác biệt, sửa ở **component/token**, không sửa riêng trên màn.

Mẫu prompt mỗi lần:
```
Đọc screenshot/<màn>/ (vd screenshot/home/). Làm theo FRONTEND_UI_SPEC.md mục 9.
Bước 1: chỉ cập nhật docs/component-inventory.md + đề xuất token. Chưa code.
```

---

## 10. Phase và tiêu chí hoàn thành

**Phase 0: Khung dự án**
- [ ] `frontend/` với Vite + React + TS strict + Tailwind v4 + alias `@/`
- [ ] ESLint boundaries theo mục 4.2 (thử import sai tầng phải báo lỗi)
- [ ] Vitest chạy được; `public/_redirects`; `.env.example`

**Phase 1: Kiểm kê, token, primitive, gallery**
- [ ] `docs/component-inventory.md` từ toàn bộ `screenshot/` (đã được duyệt)
- [ ] `tokens.css`, `themes/momo.css`, `themes/neutral.css`; nút đổi theme trong gallery
- [ ] Toàn bộ `ui/` và `patterns/` ở mục 7, mỗi cái có gallery
- [ ] Đổi theme sang neutral → không còn chỗ nào màu hồng

**Phase 2: Contracts và mock**
- [ ] Schema Zod cho mọi tool ở mục 6.2 + chat events + nhãn tiếng Việt
- [ ] Fixture cho 3 cửa hàng; test: **mọi fixture parse qua schema**
- [ ] `MockDataSource` + kịch bản chat mục 6.3

**Phase 3: Feature và registry**
- [ ] Mỗi feature: hook + renderer + gallery với fixture
- [ ] `toolRegistry` + `FallbackToolCard`
- [ ] Test render mỗi renderer với fixture, ở cả `compact` và đầy đủ

**Phase 4: Màn hình**
- [ ] 4 màn P0 + luồng demo mục 8 chạy trọn
- [ ] Duyệt / Sửa / Bỏ cập nhật trạng thái (Zustand), quay lại trang chủ thấy thay đổi
- [ ] Màn P1 nếu còn thời gian

**Phase 5: Hiệu năng và build**
- [ ] Lazy route + lazy Recharts; JS ban đầu (gzip) mục tiêu < 250 KB
- [ ] Ảnh dùng SVG/WebP; Lighthouse mobile Performance ≥ 85
- [ ] `pnpm build` ra `dist/` chạy được như web tĩnh; `ApiDataSource` có khung, chưa cần chạy

---

## 11. Chi tiết dễ bị quên

- **Định dạng VN:** `1.250.000 ₫`, rút gọn `1,25 tr`; ngày `T2, 24/11`; % `+12,5%`. Tất cả trong `lib/format.ts` và có test.
- **Màu ý nghĩa:** lời/tăng dùng `success`, lỗ/giảm/rủi ro dùng `danger`. Không dùng màu brand để biểu thị tốt hay xấu.
- **Dự báo** luôn vẽ kèm dải khoảng, có chú thích mức tin cậy theo dữ liệu.
- **"Căn cứ":** mỗi đề xuất có phần thu gọn "Vì sao?" liệt kê số liệu và tool đã dùng.
- **Human Centered:** không có hành động nào tự chạy. Nút Duyệt luôn là bước cuối, có màn xác nhận.
- **Vùng chạm** tối thiểu 44×44px; tương phản chữ đạt WCAG AA.
- **Desktop:** giám khảo có thể mở trên laptop, nên `MobileFrame` căn giữa, nền ngoài xám, có thể kèm QR "mở trên điện thoại".
