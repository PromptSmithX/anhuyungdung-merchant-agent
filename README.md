# Moni AI — Trợ lý AI cho tiểu thương trên MoMo Đối tác

## 1. Giới thiệu

**Moni AI** là trợ lý AI đồng hành cùng tiểu thương bên trong miniapp **MoMo Đối tác** (bài dự thi). Ứng dụng hỗ trợ xem tổng quan doanh thu, phân tích bất thường, theo dõi nhóm khách hàng có nguy cơ rời bỏ, mô phỏng khuyến mãi có điều kiện và hỏi đáp trực tiếp với Moni AI dựa trên dữ liệu cửa hàng.

- **Frontend:** React 19 + Vite + Tailwind CSS v4
- **Backend:** Cloudflare Worker + D1 local + OpenAI Responses API

## 2. Yêu cầu

- **Node.js 24+** và **pnpm 11** (`corepack enable` hoặc `npm i -g pnpm`)
- Hỗ trợ **Windows**, **macOS** và **Linux**

## 3. Chạy nhanh (chỉ giao diện, dữ liệu nội bộ)

```sh
cd frontend
pnpm install
pnpm dev
```

Mở trình duyệt tại `http://localhost:5173`. Mặc định `VITE_DATA_SOURCE` là `mock`, giao diện chạy hoàn chỉnh bằng dữ liệu nội bộ mà không cần backend hay API key.

## 4. Chạy đầy đủ (giao diện + backend + Moni AI thật)

### Terminal 1 — Backend (`http://127.0.0.1:8787`)

```sh
cd backend
pnpm install
cp .dev.vars.example .dev.vars
```

Trên **PowerShell (Windows)**, dùng:

```powershell
Copy-Item .dev.vars.example .dev.vars
```

Mở `backend/.dev.vars` và điền 2 giá trị:
- `SESSION_SECRET`: chuỗi ngẫu nhiên dài để ký cookie phiên (tạo nhanh bằng `node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"`).
- `OPENAI_API_KEY`: API key OpenAI. Nếu bỏ trống, các màn hình dashboard vẫn hoạt động nhưng chat trả về `MODEL_NOT_CONFIGURED`.

Sau đó khởi tạo DB local và chạy server:

```sh
pnpm db:migrate
pnpm db:seed
pnpm dev
```

### Terminal 2 — Frontend (`http://localhost:5173`)

```sh
cd frontend
cp .env.example .env.local
```

Đổi `VITE_DATA_SOURCE=api` trong `frontend/.env.local` (hoặc trên PowerShell: `Copy-Item .env.example .env.local; (Get-Content .env.local) -replace 'VITE_DATA_SOURCE=mock','VITE_DATA_SOURCE=api' | Set-Content .env.local`), rồi chạy:

```sh
pnpm dev
```

> **Lưu ý:** Frontend bắt buộc chạy ở cổng **5173** vì backend chỉ chấp nhận `Origin` từ `http://localhost:5173` / `http://127.0.0.1:5173`. Vite đã cấu hình proxy `/api` sang `http://127.0.0.1:8787`.

## 5. Kiểm thử

Backend (trong `backend/`):

```sh
pnpm typecheck && pnpm test
```

Frontend (trong `frontend/`):

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## 6. Cấu trúc thư mục

- `backend/`
  - `src/agent/` — orchestrator, 5 tool (KPI, anomaly, customers at risk, promo sim, `read_store_guide`), grounding và 3 store guides
  - `src/api/` — HTTP router, session HMAC, dashboard & chat/SSE endpoints
  - `src/services/` — tính toán doanh thu, bất thường, khách hàng, mô phỏng khuyến mãi
  - `migrations/` — schema SQL cho Cloudflare D1
  - `data/seed.sql` — dữ liệu mẫu cho cửa hàng
- `frontend/`
  - `src/screens/` — các màn hình miniapp và chat
  - `src/features/` — logic, hooks và component theo từng miền tính năng
  - `src/contracts/` — schema Zod và định nghĩa dữ liệu
  - `src/data/` — `MockDataSource` và `ApiDataSource`

## 7. Ghi chú

- Dữ liệu seed là dữ liệu tổng hợp (synthetic) cho cửa hàng mẫu **"Tiệm Bánh An Nhiên"**, với ngày tham chiếu **30/11/2026**.
- Tuyệt đối không commit `backend/.dev.vars` hoặc `frontend/.env.local`.
