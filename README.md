# Moni AI — MoMo AI Merchant Agent

**MoMo Tech Day '26 · Tech Contest · Phạm vi MA.01**

> Từ dữ liệu thanh toán đến quyết định kinh doanh có căn cứ.
>
> AI-powered decisions. Deterministic execution.

[![Live Demo](https://img.shields.io/badge/Live_Demo-moni--ai--demo-A50064?style=for-the-badge)](https://moni-ai-demo.hoangtrunghaish1234.workers.dev)

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflareworkers&logoColor=white)
![Cloudflare D1](https://img.shields.io/badge/Cloudflare_D1-F38020?logo=cloudflare&logoColor=white)
![OpenAI Responses API](https://img.shields.io/badge/OpenAI-Responses_API-412991)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Synthetic Data](https://img.shields.io/badge/Data-Synthetic-lightgrey)

**[Trải nghiệm Live Demo →](https://moni-ai-demo.hoangtrunghaish1234.workers.dev)** · Không cần đăng nhập · Nên mở trên điện thoại (trên desktop: F12 → Ctrl+Shift+M)

<!-- TODO (nhóm): thêm link Video Demo cạnh link Live Demo khi có URL chính thức. -->

| Tổng quan nhanh | |
| --- | --- |
| **Sản phẩm** | AI Agent giúp tiểu thương phân tích dữ liệu thanh toán MoMo và cân nhắc thử nghiệm kinh doanh |
| **Cửa hàng demo** | Tiệm Bánh An Nhiên — 180 ngày dữ liệu thanh toán **mô phỏng** đến 30/11/2026 |
| **Điểm nhấn** | Detect → Decide → Refine: phát hiện biến động, mô phỏng điều kiện hòa vốn, tính lại khi tiểu thương bổ sung giả định |
| **Kiến trúc** | Modular Monolith trên Cloudflare Workers + D1, single agent với native Function Calling |
| **Bằng chứng** | [Architecture Evidence](docs/architecture/ARCHITECTURE_EVIDENCE.md) · [Test report](backend/TEST_REPORT.md) · [Expected fixtures](backend/data/expected_fixtures.json) |

---

## Mục lục

1. [Bài toán](#1-bài-toán)
2. [Giải pháp](#2-giải-pháp)
3. [Trải nghiệm dành cho ban giám khảo](#3-trải-nghiệm-dành-cho-ban-giám-khảo)
4. [Why AI? — AI là lõi sản phẩm](#4-why-ai--ai-là-lõi-sản-phẩm)
5. [Solution Architecture](#5-solution-architecture)
6. [Data Architecture & Trust](#6-data-architecture--trust)
7. [Evaluation & Engineering Quality](#7-evaluation--engineering-quality)
8. [Tech Stack](#8-tech-stack)
9. [Getting Started — chạy local end-to-end](#9-getting-started--chạy-local-end-to-end)
10. [Scope, Limitations & Roadmap](#10-scope-limitations--roadmap)
11. [Team & Acknowledgements](#11-team--acknowledgements)

---

## 1. Bài toán

Với tiểu thương sử dụng dịch vụ thanh toán và loa thông báo chuyển khoản MoMo, mỗi giao dịch cung cấp một tín hiệu về hoạt động kinh doanh. Tuy nhiên, việc nhìn thấy số tiền nhận được chưa đồng nghĩa với việc biết nên làm gì tiếp theo:

- Hôm nay cửa hàng nhận được bao nhiêu tiền qua MoMo? So với kỳ trước thế nào?
- Khung giờ nào đang chậm hơn thường lệ? Nhóm người thanh toán quen nào đã lâu chưa quay lại?
- Nếu thử ưu đãi cho nhóm khách này hoặc khung giờ vắng, cần điều kiện gì để không làm giảm lãi gộp?

Các quyết định trên thường cần đối chiếu nhiều số liệu và thông tin mà tiểu thương chưa có sẵn. Moni AI hướng tới rút ngắn quá trình từ quan sát đến ra quyết định ngay trong trải nghiệm quản lý cửa hàng.

## 2. Giải pháp

Moni AI là **AI Agent hỗ trợ tiểu thương phân tích và ra quyết định kinh doanh**, được tích hợp vào giao diện mô phỏng trải nghiệm MoMo dành cho chủ cửa hàng.

Thay vì chỉ trả lời câu hỏi về số liệu, Moni kết nối ba năng lực: **Detect → Decide → Refine**.

| Detect | Decide | Refine |
| --- | --- | --- |
| Nhận diện điểm đáng chú ý từ dữ liệu thanh toán | Đề xuất thử nghiệm kinh doanh và mô phỏng điều kiện hòa vốn | Cập nhật kịch bản khi tiểu thương cung cấp thông tin mới |

Agent hiểu câu hỏi tự nhiên bằng tiếng Việt, lựa chọn Functional Tools phù hợp, kết hợp kết quả và diễn giải thành khuyến nghị có căn cứ. Khi thiếu giá vốn, Moni vẫn có thể đưa ra ngưỡng hòa vốn có điều kiện, công khai giả định và hỏi thêm thay vì dừng toàn bộ quy trình.

### Phạm vi nghiệp vụ MA.01

| Use Case | Năng lực | Giá trị cho tiểu thương |
| --- | --- | --- |
| UC01 — Tổng hợp tình hình kinh doanh từ giao dịch | Tổng hợp giá trị thanh toán, số giao dịch, so sánh kỳ | Nắm nhanh tình hình thanh toán |
| UC02 — Phân tích biến động theo giờ/kỳ | Phân tích khung giờ, biến động và chu kỳ thanh toán của nhóm khách | Biết điểm nào cần quan tâm |
| UC03 — Phân tích biến động, đề xuất thử nghiệm | Mô phỏng ưu đãi theo nhóm khách hoặc Happy Hour; tính lại khi bổ sung giả định | Có căn cứ cân nhắc trước khi thử ưu đãi |

## 3. Trải nghiệm dành cho ban giám khảo

Mở **[Live Demo](https://moni-ai-demo.hoangtrunghaish1234.workers.dev)** và vào trải nghiệm chủ cửa hàng **Tiệm Bánh An Nhiên**:

1. Ở màn hình chính, chọn **Đối tác MoMo** → bấm **Khám phá Moni ngay** trong màn hình giới thiệu.
2. Xem insight ở **Tổng quan** hoặc **Sổ thu chi** (biểu đồ Thứ × giờ, thẻ *Khách hàng cần quan tâm*).
3. Bấm **Hỏi Moni về biểu đồ này** / **Hỏi Moni về nhóm khách này**, hoặc mở Moni Chat và đặt câu hỏi tự do.

Không cần cài đặt source code để trải nghiệm bản demo online. Một bản hướng dẫn in một trang có sẵn tại [Phiếu dùng thử (PDF)](docs/Moni_AI_Phieu_dung_thu.pdf).

| Sổ thu chi — Thứ × giờ | Khách hàng cần quan tâm | Moni Chat — mô phỏng ưu đãi |
| :---: | :---: | :---: |
| <img src="docs/images/heatmap-so-thu-chi.png" alt="Heatmap Thứ × giờ trong Sổ thu chi" width="260"> | <img src="docs/images/khach-can-quan-tam.png" alt="Thẻ Khách hàng cần quan tâm: 48 trên 444 người thanh toán" width="260"> | <img src="docs/images/promo-simulation-chat.png" alt="Thẻ Tính thử 7 ngày trong Moni Chat" width="260"> |

*Ảnh chụp từ bản demo trên dữ liệu mô phỏng.*

**Hero Flow — từ dữ liệu đến quyết định**

| Bước | Câu hỏi gợi ý | Điều cần quan sát |
| --- | --- | --- |
| 1 | Hôm nay cửa hàng nhận được bao nhiêu tiền qua MoMo? | KPI được truy xuất từ dữ liệu, có mốc thời gian |
| 2 | Ngày 29/11 có gì bất thường so với các Chủ nhật trước? | So sánh cùng thứ và chỉ ra khung giờ đóng góp vào biến động, không tự suy đoán nguyên nhân |
| 3 | Có bao nhiêu khách quen lâu chưa quay lại? | Cohort dựa trên chu kỳ thanh toán cá nhân, có độ phủ định danh |
| 4 | Nếu giảm 10% cho nhóm khách này trong 7 ngày thì sao? | Agent dùng căn cứ từ bước 3, mô phỏng điều kiện hòa vốn, nêu giả định và hỏi giá vốn |
| 5 | Giá vốn của tiệm khoảng 70% giá bán. | Cập nhật biên lãi gộp thành 30% và tính lại kịch bản |
| 6 | Nếu chỉ giảm 5% thì sao? | Thay đúng tham số giảm giá, giữ các giả định còn lại và lịch sử kịch bản |

Giữ nguyên cuộc hội thoại khi thực hiện các bước 3–6 để kiểm tra Context & Assumption Management. Đây là câu hỏi gợi ý, không phải danh sách câu hỏi bắt buộc hay kịch bản trả lời cố định. Trong lúc Agent xử lý, UI hiển thị trực tiếp từng bước gọi Tool qua Server-Sent Events.

**Một vài kết quả đối chiếu từ snapshot kiểm thử**

| Chỉ số | Giá trị kỳ vọng |
| --- | ---: |
| Giá trị thanh toán ngày 30/11/2026 | 8.793.000 đ |
| Số giao dịch ngày 30/11/2026 | 66 |
| Người thanh toán đủ điều kiện phân tích chu kỳ | 444 |
| Người thanh toán cần quan tâm theo quy tắc chu kỳ | 48 |
| Độ phủ định danh giao dịch của cửa hàng demo | 67,35% |

Nguồn: [`expected_fixtures.json`](backend/data/expected_fixtures.json). Các giá trị này đã được đối chiếu qua API khi chạy local (xem [mục 9](#9-getting-started--chạy-local-end-to-end)). Đây là **Synthetic Data**, không phải dữ liệu giao dịch MoMo thực tế. "Hôm nay" trong demo được neo theo ngày tham chiếu 30/11/2026, không phải ngày hiện tại trên thiết bị.

## 4. Why AI? — AI là lõi sản phẩm

Dashboard có thể trả lời *đã xảy ra điều gì*. Moni AI còn giúp tiểu thương đặt câu hỏi tự nhiên, lựa chọn phân tích phù hợp, cân nhắc phương án và cập nhật kết luận trong hội thoại.

| Quyết định thiết kế | Ý nghĩa | Source |
| --- | --- | --- |
| Single Agent + native Function Calling | Agent chọn Tool theo yêu cầu, hỗ trợ nhiều Tool độc lập hoặc phụ thuộc nhau; không có intent classifier hay chuỗi cố định | [`orchestrator.ts`](backend/src/agent/orchestrator.ts) |
| Deterministic Shared Services | Phép tính nghiệp vụ chạy bằng TypeScript/SQL, không giao việc tính toán tài chính cho LLM | [`src/services/`](backend/src/services) |
| Evidence Grounding | Mọi con số tiền/% trong câu trả lời phải truy được về evidence, câu hỏi hoặc tham số kịch bản; sai thì sửa một lượt, sau đó trả kết quả giới hạn (`partial`) | [`grounding.ts`](backend/src/agent/grounding.ts) |
| Assumption Resolution | Phân biệt dữ liệu quan sát, thông tin tiểu thương cung cấp, giả định và kết quả suy ra | [`promotion-simulation.ts`](backend/src/services/promotion-simulation.ts) |
| Scenario Persistence | Giữ lịch sử kịch bản; cập nhật tham số và tính lại thay vì ghi đè kết quả cũ | [`migrations/0001_init.sql`](backend/migrations/0001_init.sql) |

## 5. Solution Architecture

![Moni AI — Solution Architecture](docs/images/solution-architecture-final.svg)

Moni AI lựa chọn **Modular Monolith trên Cloudflare Workers + D1** để đơn giản hóa triển khai MVP. React Frontend và Backend API được phục vụ cùng origin bằng một Worker (`moni-ai-demo`) và Workers Static Assets.

- **Dashboard path:** Public API → Dashboard API → Shared Analytical Services → D1. Không gọi LLM để tính KPI và dữ liệu biểu đồ.
- **AI path:** Public API → Moni AI Agent ↔ OpenAI Responses API / Functional Tools. Agent nhận evidence, soạn câu trả lời và qua lớp Grounding trước khi trả về UI. Các bước Tool và câu trả lời *đã kiểm chứng* được đẩy về UI bằng SSE.
- **Data path:** Python Offline Pipeline sinh bộ dữ liệu mô phỏng và aggregate tables; D1 lưu dữ liệu phân tích, hội thoại, giả định và khuyến nghị.

**Giới hạn vòng lặp Agent** ([`orchestrator.ts`](backend/src/agent/orchestrator.ts), [`wrangler.toml`](backend/wrangler.toml)): tối đa 5 lượt gọi model, 8 lượt gọi Tool (chạy song song tối đa 3), ngân sách thời gian 60 giây. Lời gọi model dùng strict JSON schema, `store: false`.

### Functional Tools

| Tool | Phương pháp | Vai trò | Source |
| --- | --- | --- | --- |
| `get_kpis` | SQL aggregation trên `agg_payment_hourly`; nhóm theo ngày/giờ/thứ; so sánh kỳ trước hoặc cùng thứ tuần trước | Tổng hợp các chỉ số thanh toán | [`payment-analytics.ts`](backend/src/services/payment-analytics.ts) |
| `detect_anomaly` | Robust z-score `0.6745·(x − median)/MAD` so với cùng thứ của 4–12 tuần trước (mặc định 8), ngưỡng \|z\| ≥ 3,5; chỉ ra 3 khung giờ đóng góp lớn nhất | Phát hiện biến động bất thường; không kết luận quan hệ nhân quả | [`anomaly-detection.ts`](backend/src/services/anomaly-detection.ts) |
| `customers_at_risk` | Purchase Cycle Rule: `recency / median interval > 2`, chỉ xét người thanh toán có ≥ 3 ngày thanh toán | Tìm người thanh toán cần quan tâm; không phải xác suất churn | [`customer-analytics.ts`](backend/src/services/customer-analytics.ts) |
| `simulate_promo` | Deterministic break-even simulation cho Targeted Retention hoặc Happy Hour; trả về ngưỡng biên lãi / số lượt mua cần đạt | Tính điều kiện hòa vốn, không tự thực thi khuyến mại | [`promotion-simulation.ts`](backend/src/services/promotion-simulation.ts) |
| `read_store_guide` *(phụ trợ)* | Đọc 3 hướng dẫn tĩnh có phiên bản (ưu đãi tài chính, liên kết HKD, tài khoản cửa hàng); không dùng RAG | Trả lời câu hỏi hướng dẫn sử dụng trong app | [`store-guides.ts`](backend/src/agent/store-guides.ts) |

Bốn Tool phân tích P0 dùng chung Shared Services với Dashboard: thẻ *Khách hàng cần quan tâm* (48/444) trên Sổ thu chi và câu trả lời của Agent được tính từ cùng một hàm trên cùng aggregate. Tool definitions: [`tool-registry.ts`](backend/src/agent/tool-registry.ts).

### Public API

| Method | Path | Mô tả |
| --- | --- | --- |
| `GET` | `/health` | Kiểm tra Worker, D1 và phiên bản snapshot |
| `POST` | `/api/session` | Tạo phiên ẩn danh (cookie `moni_sid` ký HMAC-SHA256, HttpOnly) |
| `GET` | `/api/merchant/overview` | KPI và insight cho Tổng quan |
| `GET` | `/api/merchant/ledger` | Dữ liệu Sổ thu chi theo kỳ (`period=today\|week\|month\|custom`) |
| `GET` | `/api/merchant/ledger/insight` | Insight theo ngày, cùng thứ, tuần, tháng |
| `POST` / `GET` | `/api/conversations` | Tạo / liệt kê hội thoại của phiên |
| `GET` / `POST` | `/api/conversations/:id/messages` | Lịch sử / gửi một lượt hội thoại |
| `POST` | `/api/conversations/:id/messages/stream` | Gửi một lượt hội thoại, nhận Tool steps và câu trả lời qua SSE |

Router: [`backend/src/api/router.ts`](backend/src/api/router.ts). Các đường dẫn khác được phục vụ bởi Static Assets (SPA fallback).

### Tài liệu kiến trúc chi tiết

- [Architecture Evidence](docs/architecture/ARCHITECTURE_EVIDENCE.md): ánh xạ từng thành phần trong sơ đồ tới file, hàm và cấu hình trong source code.
- [AI Agent Orchestration](docs/architecture/ai-agent-architecture.svg) · [Decision Refinement Sequence](docs/architecture/decision-refinement-sequence.svg) · [Technical Solution Architecture](docs/architecture/solution-architecture.svg). Bản `.drawio` chỉnh sửa được nằm cùng thư mục.
- [C4 Architecture](docs/ARCHITECTURE.md): Context, Container, Component, Data Model, Deployment ([sơ đồ](docs/diagrams)).

## 6. Data Architecture & Trust

Dataset snapshot `snap-2026-11-30-v1` chứa 180 ngày từ 04/06 đến hết 30/11/2026, theo múi giờ Việt Nam (Asia/Ho_Chi_Minh), sinh tất định với seed `20261201`.

| Dataset | Quy mô |
| --- | ---: |
| Cửa hàng demo chính (`m_annhien`) | 15.081 giao dịch |
| Giao dịch có định danh mô phỏng tại cửa hàng chính | 10.157 |
| Cửa hàng phụ dùng cho kiểm thử isolation (`m_isolation`) | 980 giao dịch |
| Tổng số giao dịch | 16.061 |
| Người thanh toán mô phỏng (`dim_customer`) | 660 |
| Logical entities | 7 |
| Derived aggregate tables | 2 (`agg_payment_hourly`: 3.417 dòng · `agg_customer_stats`: 660 dòng) |

- **Schema:** [`0001_init.sql`](backend/migrations/0001_init.sql) (7 entities + 2 aggregates), [`0002_api_usage.sql`](backend/migrations/0002_api_usage.sql) (bộ đếm rate limit).
- **Offline pipeline:** [`seed.py`](backend/scripts/seed.py) (Python standard library) sinh [`seed.sql`](backend/data/seed.sql) và [`expected_fixtures.json`](backend/data/expected_fixtures.json). [`reconcile.py`](backend/scripts/reconcile.py) dựng lại aggregate từ fact table để đối chiếu. Manifest: [`snapshot.manifest.json`](backend/data/snapshot.manifest.json).
- Dữ liệu phân biệt giờ đóng cửa, giờ quan sát không có giao dịch và khoảng thiếu dữ liệu (ví dụ có chủ đích: 10/09/2026, 11h–13h).

**Kiểm soát an toàn đã triển khai**

| Biện pháp | Cách làm |
| --- | --- |
| Merchant/session scope phía server | Merchant và snapshot lấy từ cấu hình server; model và request body không thể chọn merchant khác |
| Session | Cookie `moni_sid` ký HMAC-SHA256, `HttpOnly`, `SameSite=Lax`, `Secure` ([`session.ts`](backend/src/api/session.ts)) |
| Origin guard | Request `POST` phải cùng origin |
| Rate limit | 30 phiên/IP/giờ, 30 lượt chat/phiên/giờ, 1.500 lượt chat/ngày toàn hệ thống ([`rate-limit.ts`](backend/src/api/rate-limit.ts)) |
| Validation | Zod cho request; kiểm tra lại toàn bộ tham số Tool theo strict schema |
| SQL | Parameterized SQL qua các repository có scope |
| Agent | Giới hạn vòng lặp, evidence grounding, atomic persistence cho mỗi lượt hội thoại |
| Secrets | `OPENAI_API_KEY`, `SESSION_SECRET` chỉ nằm ở Worker secrets / `.dev.vars` (không commit); Frontend không chứa API key |

Các giới hạn dữ liệu được đưa vào kết quả để tránh biến một giả định thành sự kiện đã quan sát.

## 7. Evaluation & Engineering Quality

Ba lớp bằng chứng được tách riêng: **automated tests** (deterministic, chạy lại được), **live AI evaluation** (gọi model thật), và **held-out evaluation** (câu hỏi mới chưa dùng trong phát triển).

### Automated tests — release `a476549` (03/12/2026)

Chạy trên clean checkout của commit đang deploy (Node 24.14, pnpm 11.25, Windows 11):

| Kiểm thử | Lệnh | Kết quả |
| --- | --- | --- |
| Backend typecheck | `pnpm typecheck` | Pass |
| Backend unit + integration (Vitest, Workers pool, D1) | `pnpm test` | **262/262 pass** (24 files) |
| Data pipeline (Python unittest) | `pnpm test:data` | **7/7 pass** |
| D1 local migrate + seed | `pnpm db:migrate && pnpm db:seed` | Pass |
| Frontend lint · typecheck | `pnpm lint && pnpm typecheck` | Pass |
| Frontend (Vitest, jsdom) | `pnpm test` | **593/593 pass** (41 files) |
| Frontend production build | `pnpm build` | Pass |
| Local end-to-end qua Vite proxy | xem [mục 9](#9-getting-started--chạy-local-end-to-end) | `/health`, session, overview (8.793.000 đ / 66 GD), ledger (48/444) khớp fixtures |
| Live Demo | `GET /health` | `{"ok":true,"artifactVersion":"snap-2026-11-30-v1","db":"ok"}` |

Hero Flow trên D1 đã seed được kiểm thử tự động tại [`hero.test.ts`](backend/tests/integration/hero.test.ts) (với model giả lập, không gọi OpenAI).

### Live AI evaluation — 01/12/2026

Chạy với Worker local + D1 đã seed, model `gpt-6.1-terra` qua OpenAI Responses API. Mỗi câu trả lời được đọc toàn bộ và đối chiếu với giá trị tính độc lập từ `seed.sql`.

| Bộ câu hỏi | Kết quả | Báo cáo |
| --- | ---: | --- |
| Bộ 30 câu hỏi live eval nội bộ (14 chuỗi hội thoại, dùng xuyên suốt quá trình phát triển Agent) | **30/30** | [run 6](backend/reports/eval-2026-12-01T08-08-24-139Z.md) · [lần chạy cuối](backend/reports/eval-2026-12-01T09-06-48-365Z.md) |
| Held-out #2 — 10 câu hỏi mới, viết sau lần chỉnh sửa cuối | **9/10** | [holdout2-after-W11.md](backend/reports/holdout/holdout2-after-W11.md) |
| Held-out #1 — 10 câu hỏi | **8/10** (7 đạt + 1 đạt một phần) | [holdout1-after-W11.md](backend/reports/holdout/holdout1-after-W11.md) |

Bộ câu hỏi: [`eval-questions.json`](backend/scripts/eval-questions.json). Lịch sử các lượt chạy, lỗi còn tồn tại và phương pháp chấm: [`TEST_REPORT.md`](backend/TEST_REPORT.md).

Lưu ý trung thực: mỗi bộ chạy **một lượt**, trên snapshot mô phỏng, vào ngày 01/12/2026 — trước các thay đổi sau đó (SSE streaming, `read_store_guide`, thẻ mô phỏng ưu đãi). Chưa chạy lại live eval trên release cuối. Kết quả không đại diện cho mọi câu hỏi ngoài thực tế. Latency mỗi lượt ở lần chạy 30/30 dao động 4,2–31,9 giây (local, không phải production SLA).

Chưa có thử nghiệm trên tiểu thương thực, chưa đo uplift doanh thu, tiết kiệm thời gian thực tế hoặc production SLA. Các lợi ích kinh doanh là mục tiêu của MVP, không phải kết quả đã chứng minh.

## 8. Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.7, Vite 6, Tailwind CSS 4, React Router 7, TanStack Query 5, Zustand 5, Recharts 3, Zod 3 |
| Backend | Cloudflare Workers (TypeScript, Modular Monolith), Zod |
| AI Orchestration | OpenAI Responses API (gọi trực tiếp qua `fetch`, không dùng SDK), native Function Calling, strict JSON schema output |
| Data | Cloudflare D1 (SQLite), Python offline pipeline (standard library) |
| Quality | Vitest 4 + `@cloudflare/vitest-plugin` (backend), Vitest 3 + jsdom (frontend), ESLint 9, Python unittest, live AI evaluation scripts |
| Deployment | Wrangler 4, Cloudflare Workers + Workers Static Assets, Worker secrets |

## 9. Getting Started — chạy local end-to-end

Ưu tiên Live Demo cho việc chấm thi. Phần này dành cho người muốn kiểm tra hoặc tái lập source code. Các lệnh dưới đây đã được chạy trên clean checkout của release `a476549`.

**Yêu cầu:** Node.js 24+, pnpm 11 (`corepack enable`), Python 3 (chỉ cho `pnpm test:data`). Hỗ trợ Windows, macOS, Linux. Repository gồm hai thư mục `backend/` và `frontend/`, mỗi thư mục có `pnpm-lock.yaml` riêng.

```bash
git clone https://github.com/PromptSmithX/anhuyungdung-merchant-agent.git
cd anhuyungdung-merchant-agent
```

### Bước 1 — Backend (terminal 1, `http://127.0.0.1:8787`)

```bash
cd backend
pnpm install --frozen-lockfile
cp .dev.vars.example .dev.vars        # PowerShell: Copy-Item .dev.vars.example .dev.vars
```

Mở `backend/.dev.vars` và điền:

- `SESSION_SECRET` — chuỗi ngẫu nhiên dài, ví dụ tạo bằng `node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"`. **Bắt buộc**; thiếu giá trị này `/api/session` trả về 503.
- `OPENAI_API_KEY` — API key OpenAI riêng của bạn, chỉ cần cho Moni Chat. Nếu để trống, Tổng quan và Sổ thu chi vẫn hoạt động; chat trả về `MODEL_NOT_CONFIGURED`.

```bash
pnpm db:migrate     # tạo schema trên D1 local
pnpm db:seed        # nạp synthetic snapshot (chỉ seed vào D1 local trống)
pnpm dev            # wrangler dev --local
```

### Bước 2 — Frontend (terminal 2, `http://localhost:5173`)

```bash
cd frontend
pnpm install --frozen-lockfile
cp .env.example .env.local
```

Đổi `VITE_DATA_SOURCE=mock` thành `VITE_DATA_SOURCE=api` trong `frontend/.env.local`. Trên PowerShell:

```powershell
Copy-Item .env.example .env.local
(Get-Content .env.local) -replace 'VITE_DATA_SOURCE=mock','VITE_DATA_SOURCE=api' | Set-Content .env.local
```

```bash
pnpm dev
```

Mở `http://localhost:5173` → **Đối tác MoMo**. Vite proxy chuyển `/api` và `/health` sang `127.0.0.1:8787`. Frontend cần chạy ở cổng **5173** vì backend chỉ chấp nhận `Origin` từ `localhost:5173` / `127.0.0.1:5173` khi chạy local.

### Bước 3 — Kiểm tra nhanh

```bash
curl http://localhost:5173/health
# {"ok":true,"artifactVersion":"snap-2026-11-30-v1","db":"ok"}
```

Tổng quan hiển thị 8.793.000 đ / 66 giao dịch cho ngày 30/11/2026; Sổ thu chi hiển thị 48/444 người thanh toán cần quan tâm.

> Chỉ cần xem giao diện mà không chạy backend: bỏ qua Bước 1 và giữ `VITE_DATA_SOURCE=mock` — frontend dùng dữ liệu nội bộ, không cần API key.

### Chạy kiểm thử

```bash
# backend/
pnpm typecheck && pnpm test && pnpm test:data

# frontend/
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Live AI evaluation (`pnpm eval:live`, cần `OPENAI_API_KEY` và `DEV_HARNESS=1`) xem tại [Backend README](backend/README.md). Dev harness chỉ mở trên `localhost` khi `DEV_HARNESS=1`; không bật trên môi trường public.

**Không commit** `backend/.dev.vars`, `frontend/.env.local` hoặc bất kỳ secret nào.

## 10. Scope, Limitations & Roadmap

- MVP chỉ dùng successful-payment snapshot; giá trị thanh toán MoMo không đại diện cho toàn bộ doanh thu, số giao dịch không đồng nghĩa số đơn hàng.
- Không có dữ liệu SKU, giá vốn, giỏ hàng hay thanh toán tiền mặt. Người thanh toán không nhất thiết là người mua; thông tin định danh chỉ ở dạng mô phỏng.
- Phân tích biến động không chứng minh nguyên nhân. Purchase Cycle Rule là heuristic ưu tiên, không phải mô hình dự báo churn đã hiệu chuẩn.
- Mô phỏng ưu đãi phụ thuộc các giả định về biên lãi, tỷ lệ quay lại và chi phí; không cam kết có lãi hoặc tự gửi voucher.
- Bản demo dùng một cửa hàng mô phỏng và phiên ẩn danh; không tích hợp tài khoản, dữ liệu hay hệ thống MoMo production. Chưa có observability/monitoring cho production.

**Synthetic Data Disclosure:** Toàn bộ giao dịch, người thanh toán và cửa hàng trong repository và Live Demo là dữ liệu mô phỏng được sinh bởi [`seed.py`](backend/scripts/seed.py). Không sử dụng dữ liệu giao dịch MoMo thực tế hay thông tin cá nhân thật.

**Next step — MA.02:** Theo dõi hành động sau khi tiểu thương chấp nhận đề xuất, đo kết quả thử nghiệm thực tế và đánh giá impact trước khi mở rộng. MA.02 không nằm trong phạm vi MVP hiện tại.

## 11. Team & Acknowledgements

<!-- TODO (nhóm): điền tên thành viên và xác nhận lại phân công thực tế trước khi nộp. -->

| Thành viên | Vai trò |
| --- | --- |
| *(cập nhật)* | Business Analysis, Product Design, nghiệp vụ và UAT |
| *(cập nhật)* | AI Engineering, Data, Backend và Deployment |

**AI & assets disclosure:** Sản phẩm sử dụng OpenAI Responses API cho AI Agent. Các công cụ AI hỗ trợ phát triển, thiết kế và tài liệu cần được nhóm liệt kê theo mức sử dụng thực tế. Logo công nghệ trong sơ đồ kiến trúc thuộc về chủ sở hữu tương ứng. Giao diện và nhận diện MoMo được dùng trong bối cảnh bản demo cuộc thi; đây không phải tuyên bố tích hợp với hệ thống MoMo production. Dữ liệu hoàn toàn mô phỏng, không sử dụng thông tin cá nhân thật.
