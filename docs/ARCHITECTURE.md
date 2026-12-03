# Moni AI — System Architecture

> Trợ lý AI cho chủ shop (merchant) trong mini-app **MoMo Đối tác**.
> Tài liệu vẽ theo **C4 model** (Context → Container → Component), kèm Dynamic (luồng 1 lượt chat), Data model và Deployment.
> Sơ đồ chính là **SVG thiết kế tay** trong `docs/diagrams/`, sinh bởi `python docs/diagrams/_build.py` (sửa toạ độ / nhãn trong file đó rồi chạy lại).
> Mỗi mục kèm bản **Mermaid** thu gọn trong khối *details* để sửa nhanh.

| | |
|---|---|
| **Phiên bản** | v1.0 · 2026-12-03 · nhánh `dev` |
| **Môi trường demo** | Cloudflare Worker `moni-ai-demo` + D1 `moni-ai-production` |
| **Dữ liệu** | Synthetic, 1 merchant `m_annhien`, 180 ngày, chốt số liệu `2026-11-30` |

---

## Mục lục

1. [Chú giải (Legend)](#0-chú-giải-legend)
2. [L1 — System Context](#1-l1--system-context)
3. [L2 — Container](#2-l2--container)
4. [L3 — Backend Components](#3-l3--backend-components)
5. [L3 — Frontend Components](#4-l3--frontend-components)
6. [Dynamic — Một lượt chat với Moni](#5-dynamic--một-lượt-chat-với-moni)
7. [Data Model (D1)](#6-data-model-d1)
8. [Deployment](#7-deployment)
9. [Tech stack & nguyên tắc thiết kế](#8-tech-stack--nguyên-tắc-thiết-kế)

---

## 0. Chú giải (Legend)

Cùng một bảng màu được dùng cho mọi sơ đồ bên dưới.

![Chú giải](diagrams/00-legend.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
flowchart LR
    P(["👤 Người dùng"]):::person
    S["🟣 Hệ thống Moni AI"]:::system
    F["🖥️ Frontend"]:::fe
    B["⚙️ Backend / API"]:::be
    A["🧠 AI Agent"]:::ai
    D["📐 Service tất định<br/>(không dùng LLM)"]:::svc
    DB[("🗄️ Dữ liệu")]:::db
    X["☁️ Hệ thống bên ngoài"]:::ext

    classDef person fill:#FCE4F1,stroke:#A50064,stroke-width:2px,color:#5A0037
    classDef system fill:#A50064,stroke:#6E0043,stroke-width:2px,color:#FFFFFF
    classDef fe fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#0D3C78
    classDef be fill:#EDE7F6,stroke:#5E35B1,stroke-width:2px,color:#311B92
    classDef ai fill:#FFF0F7,stroke:#D81B60,stroke-width:2px,color:#880E4F
    classDef svc fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#1B5E20
    classDef db fill:#FFF8E1,stroke:#F9A825,stroke-width:2px,color:#7A5200
    classDef ext fill:#ECEFF1,stroke:#546E7A,stroke-width:2px,color:#263238,stroke-dasharray:5 3
```

</details>

**Quy ước mũi tên:** nhãn ghi *hành động + giao thức* (ví dụ `Gọi API · HTTPS/JSON`). Đường nét đứt `-.->` = phụ thuộc tuỳ chọn / chỉ dùng khi dev.

---

## 1. L1 — System Context

*Câu hỏi:* **Ai dùng hệ thống, và hệ thống nói chuyện với ai bên ngoài?**

![System Context](diagrams/01-context.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
flowchart LR
    M(["👤 <b>Chủ shop</b><br/>Merchant hộ kinh doanh<br/><i>Xem doanh thu, hỏi Moni,<br/>xin gợi ý khuyến mãi</i>"]):::person

    subgraph MOMO["📱 Ứng dụng MoMo"]
        direction TB
        MONI["🟣 <b>Moni AI</b><br/>Mini-app Đối tác + Trợ lý AI<br/><i>Dashboard, sổ thu chi, chat phân tích,<br/>mô phỏng khuyến mãi</i>"]:::system
    end

    OAI["☁️ <b>OpenAI Responses API</b><br/><i>LLM: hiểu câu hỏi, chọn tool,<br/>diễn giải kết quả</i>"]:::ext

    M -- "Dùng app · HTTPS" --> MONI
    MONI -- "Gửi prompt + tool schema<br/>HTTPS/JSON" --> OAI
    OAI -- "Tool calls / câu trả lời<br/>JSON schema moni_answer" --> MONI

    classDef person fill:#FCE4F1,stroke:#A50064,stroke-width:2px,color:#5A0037
    classDef system fill:#A50064,stroke:#6E0043,stroke-width:2px,color:#FFFFFF
    classDef ext fill:#ECEFF1,stroke:#546E7A,stroke-width:2px,color:#263238,stroke-dasharray:5 3
    style MOMO fill:#FFF7FB,stroke:#A50064,stroke-width:1px,stroke-dasharray:4 4,color:#A50064
```

</details>

| Thành phần | Vai trò |
|---|---|
| **Chủ shop** | Người dùng cuối, thao tác trên mini-app Đối tác trong MoMo |
| **Moni AI** | Hệ thống cần xây: giao diện + API + agent + dữ liệu giao dịch |
| **OpenAI** | Hệ thống bên ngoài duy nhất. Chỉ *diễn giải*, không tự tính số |

---

## 2. L2 — Container

*Câu hỏi:* **Hệ thống gồm những khối triển khai nào, giao tiếp qua giao thức gì?**

![Container](diagrams/02-container.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
flowchart LR
    M(["👤 <b>Chủ shop</b>"]):::person

    subgraph CF["☁️ Cloudflare Edge · Worker moni-ai-demo"]
        direction LR
        SPA["🖥️ <b>Web SPA</b><br/>React 19 · Vite 6 · Tailwind 4<br/>TanStack Query · Zustand · Recharts<br/><i>Giao diện MoMo + mini-app Đối tác</i>"]:::fe
        API["⚙️ <b>API Worker</b><br/>TypeScript · fetch handler · zod<br/><i>Session, rate-limit, dashboard,<br/>chat SSE</i>"]:::be
        AG["🧠 <b>Moni Agent</b><br/>Orchestrator + 5 tools<br/><i>Grounding & UI cards</i>"]:::ai
        SV["📐 <b>Analytics Services</b><br/>KPI · Anomaly · Customer risk<br/>Promo simulation<br/><i>Tính số tất định</i>"]:::svc
        DB[("🗄️ <b>Cloudflare D1</b><br/>SQLite · moni-ai-production<br/><i>Giao dịch, aggregate,<br/>hội thoại, usage</i>")]:::db
    end

    OAI["☁️ <b>OpenAI</b><br/>Responses API"]:::ext

    M -- "Mở app · HTTPS" --> SPA
    SPA -- "REST /api/* · HTTPS/JSON<br/>Chat · SSE stream" --> API
    API -- "Chạy lượt chat" --> AG
    API -- "Dashboard / ledger" --> SV
    AG -- "Gọi tool" --> SV
    AG -- "LLM call · HTTPS" --> OAI
    SV -- "SQL · D1 binding" --> DB
    AG -- "Lưu turn · SQL" --> DB

    classDef person fill:#FCE4F1,stroke:#A50064,stroke-width:2px,color:#5A0037
    classDef fe fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#0D3C78
    classDef be fill:#EDE7F6,stroke:#5E35B1,stroke-width:2px,color:#311B92
    classDef ai fill:#FFF0F7,stroke:#D81B60,stroke-width:2px,color:#880E4F
    classDef svc fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#1B5E20
    classDef db fill:#FFF8E1,stroke:#F9A825,stroke-width:2px,color:#7A5200
    classDef ext fill:#ECEFF1,stroke:#546E7A,stroke-width:2px,color:#263238,stroke-dasharray:5 3
    style CF fill:#FAFAFF,stroke:#F38020,stroke-width:2px,color:#C25E00
```

</details>

| Container | Công nghệ | Trách nhiệm chính |
|---|---|---|
| Web SPA | React 19, Vite 6, react-router 7 | Render UI, gọi API, nhận stream SSE |
| API Worker | Cloudflare Worker, TypeScript, zod | Định tuyến `/api/*`, session cookie ký HMAC, kiểm tra Origin, rate-limit |
| Moni Agent | OpenAI Responses API + tool calling | Hiểu câu hỏi → gọi tool → kiểm chứng số → dựng UI card |
| Analytics Services | TypeScript thuần | Mọi con số (KPI, bất thường, khách sắp rời, mô phỏng KM) |
| D1 | SQLite trên edge | Dữ liệu giao dịch + bộ nhớ hội thoại + đếm usage |

---

## 3. L3 — Backend Components

*Câu hỏi:* **Bên trong API Worker được chia thành những module nào?** (thư mục `backend/src/`)

![Backend components](diagrams/03-backend-components.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
flowchart TB
    REQ(["🌐 HTTP Request"]):::person

    subgraph ENTRY["Entry"]
        W["<b>worker.ts</b><br/>fetch handler · createAppDeps"]:::be
    end

    subgraph APIL["api/ — HTTP layer"]
        direction LR
        R["<b>router.ts</b><br/>Origin check · auth"]:::be
        SE["<b>session.ts</b><br/>cookie moni_sid"]:::be
        RL["<b>rate-limit.ts</b><br/>30 turn/h/session<br/>1500 turn/ngày"]:::be
        DSH["<b>dashboard-v2.ts</b><br/>overview · ledger"]:::be
        INS["<b>insight.ts</b><br/>ledger insight<br/>template"]:::be
        CH["<b>chat.ts</b><br/>conversations<br/>messages · SSE"]:::be
        DTO["<b>dto.ts</b><br/>zod DTO · PromoView"]:::be
    end

    subgraph AGL["agent/ — Moni AI Agent"]
        direction LR
        OR["<b>orchestrator.ts</b><br/>runAgentTurn<br/>≤5 rounds · ≤8 tools"]:::ai
        CL["<b>context-loader.ts</b>"]:::ai
        PR["<b>prompt.ts</b><br/>SYSTEM_POLICY"]:::ai
        MC["<b>model-client.ts</b><br/>OpenAI Responses"]:::ai
        TR["<b>tool-registry.ts</b><br/>5 tools"]:::ai
        GR["<b>grounding.ts</b><br/>validateAndGround<br/>composeFallback"]:::ai
        UC["<b>ui-cards.ts</b><br/>buildUiCards"]:::ai
        TP["<b>turn-persistence.ts</b><br/>commitVerifiedTurn"]:::ai
    end

    subgraph SVL["services/ + domain/ — Tính toán tất định"]
        direction LR
        PA["payment-analytics"]:::svc
        CA["customer-analytics"]:::svc
        AD["anomaly-detection"]:::svc
        PS["promotion-simulation"]:::svc
        SB["slot-baseline"]:::svc
    end

    subgraph RPL["repositories/ — Truy cập D1"]
        direction LR
        RM["merchant.repo"]:::db
        RP["payment.repo"]:::db
        RH["hourly.repo"]:::db
        RC["customer.repo"]:::db
        RX["context.repo"]:::db
    end

    D1[("🗄️ D1")]:::db
    OAI["☁️ OpenAI"]:::ext

    REQ --> W --> R
    R --> SE & RL
    R --> DSH & INS & CH
    CH --> OR
    DSH --> PA & CA
    INS --> PA
    OR --> CL & PR & MC & TR & GR & UC & TP
    MC -- "HTTPS" --> OAI
    TR --> PA & CA & AD & PS
    AD --> SB
    PA & PS --> RH
    PA --> RP
    CA --> RC
    SB --> RH
    TP & CL --> RX
    RX --> RM
    RM & RP & RH & RC & RX -- "SQL" --> D1
    CH & DSH --> DTO

    classDef person fill:#FCE4F1,stroke:#A50064,stroke-width:2px,color:#5A0037
    classDef be fill:#EDE7F6,stroke:#5E35B1,stroke-width:2px,color:#311B92
    classDef ai fill:#FFF0F7,stroke:#D81B60,stroke-width:2px,color:#880E4F
    classDef svc fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#1B5E20
    classDef db fill:#FFF8E1,stroke:#F9A825,stroke-width:2px,color:#7A5200
    classDef ext fill:#ECEFF1,stroke:#546E7A,stroke-width:2px,color:#263238,stroke-dasharray:5 3
    style ENTRY fill:#F7F5FC,stroke:#5E35B1,color:#311B92
    style APIL fill:#F7F5FC,stroke:#5E35B1,color:#311B92
    style AGL fill:#FFF7FB,stroke:#D81B60,color:#880E4F
    style SVL fill:#F3FAF3,stroke:#2E7D32,color:#1B5E20
    style RPL fill:#FFFCF2,stroke:#F9A825,color:#7A5200
```

</details>

### API endpoints

| Method | Path | Mô tả |
|---|---|---|
| `GET` | `/health` | Ping D1 |
| `POST` | `/api/session` | Cấp cookie `moni_sid` (rate-limit theo IP) |
| `GET` | `/api/merchant/overview` | Tổng quan doanh thu |
| `GET` | `/api/merchant/ledger` | Sổ thu chi |
| `GET` | `/api/merchant/ledger/insight` | Nhận xét sổ thu chi (template, không LLM) |
| `POST` `GET` | `/api/conversations` | Tạo / liệt kê hội thoại |
| `GET` `POST` | `/api/conversations/:id/messages` | Lịch sử / gửi tin (non-stream) |
| `POST` | `/api/conversations/:id/messages/stream` | Gửi tin, nhận **SSE** |

### Agent tools

| Tool | Service phía sau | Trả lời câu hỏi kiểu |
|---|---|---|
| `get_kpis` | payment-analytics | "Doanh thu tuần này so với tuần trước?" |
| `detect_anomaly` | anomaly-detection, slot-baseline | "Hôm nào bán chậm bất thường?" |
| `customers_at_risk` | customer-analytics | "Khách quen nào lâu rồi chưa quay lại?" |
| `simulate_promo` | promotion-simulation | "Giảm giá giờ vắng thì lời bao nhiêu?" (`targeted_retention` / `happy_hour`) |
| `read_store_guide` | store-guides (tĩnh) | "Liên kết hộ kinh doanh thế nào?" |

---

## 4. L3 — Frontend Components

*Câu hỏi:* **SPA tổ chức ra sao và lấy dữ liệu từ đâu?** (thư mục `frontend/src/`)

![Frontend components](diagrams/04-frontend-components.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
flowchart TB
    U(["👤 Chủ shop"]):::person

    subgraph APP["app/ — Routing"]
        RT["<b>router.tsx</b><br/>react-router 7 · lazy screens"]:::fe
    end

    subgraph SCR["screens/"]
        direction LR
        S1["🏠 MoMo Home<br/><code>/</code>"]:::fe
        S2["🤝 Đối tác mini-app<br/><code>/doi-tac/*</code><br/>tổng quan · sổ thu chi<br/>rút tiền · tài chính"]:::fe
        S3["💬 Moni Chat<br/><code>/assistant → /chat</code>"]:::fe
    end

    subgraph FEAT["features/"]
        direction LR
        F1["<b>partner/</b><br/>MoniFloatingButton<br/>HomeMoniBriefCard<br/>AskAiBox · MoniInsightCard"]:::ai
        F2["<b>chat/</b><br/>streaming hooks<br/>KPI · Heatmap<br/>PromoScenarioCard"]:::ai
        F3["<b>momo-shell/</b>"]:::fe
    end

    subgraph SHARED["ui/ · patterns/ — Design system"]
        UI["Button · Card · Sheet<br/>AppShell · TabBar"]:::fe
    end

    subgraph DATA["data/ — Data access"]
        direction LR
        IDX{"<b>index.ts</b><br/>VITE_DATA_SOURCE"}:::be
        MOCK["MockDataSource<br/><i>fixtures</i>"]:::svc
        APIS["<b>ApiDataSource</b><br/>fetchWithSessionRetry"]:::be
        CT["<b>contracts/</b><br/>zod schemas"]:::be
    end

    BE["⚙️ API Worker<br/>/api/*"]:::be

    U --> RT --> SCR
    SCR --> FEAT --> SHARED
    FEAT -- "TanStack Query · Zustand" --> IDX
    IDX -. "mock (dev)" .-> MOCK
    IDX -- "api" --> APIS
    APIS -- "validate" --> CT
    APIS -- "HTTPS · SSE" --> BE

    classDef person fill:#FCE4F1,stroke:#A50064,stroke-width:2px,color:#5A0037
    classDef fe fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#0D3C78
    classDef be fill:#EDE7F6,stroke:#5E35B1,stroke-width:2px,color:#311B92
    classDef ai fill:#FFF0F7,stroke:#D81B60,stroke-width:2px,color:#880E4F
    classDef svc fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#1B5E20
    style APP fill:#F4F9FF,stroke:#1565C0,color:#0D3C78
    style SCR fill:#F4F9FF,stroke:#1565C0,color:#0D3C78
    style FEAT fill:#FFF7FB,stroke:#D81B60,color:#880E4F
    style SHARED fill:#F4F9FF,stroke:#1565C0,color:#0D3C78
    style DATA fill:#F7F5FC,stroke:#5E35B1,color:#311B92
```

</details>

---

## 5. Dynamic — Một lượt chat với Moni

*Câu hỏi:* **Khi chủ shop hỏi "Nên chạy khuyến mãi giờ nào?", hệ thống xử lý theo thứ tự nào?**

![Một lượt chat](diagrams/05-agent-turn.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
sequenceDiagram
    autonumber
    actor M as 👤 Chủ shop
    participant UI as 🖥️ SPA (chat)
    participant API as ⚙️ API Worker
    participant AG as 🧠 Orchestrator
    participant LLM as ☁️ OpenAI
    participant SV as 📐 Services
    participant DB as 🗄️ D1

    M->>UI: Nhập câu hỏi
    UI->>API: POST /api/conversations/:id/messages/stream
    API->>API: Kiểm tra Origin · cookie moni_sid
    API->>DB: Rate-limit (api_usage)
    API-->>UI: SSE · turn_started

    API->>AG: runAgentTurn()
    AG->>DB: Load context (tin nhắn, giả định cũ)
    AG->>AG: Dựng SYSTEM_POLICY + tool schema

    rect rgb(255, 240, 247)
        loop Tối đa 5 lượt model · 8 tool calls
            AG->>LLM: Responses API (tools, store:false)
            LLM-->>AG: tool_calls (song song)
            AG->>SV: simulate_promo / get_kpis / ...
            SV->>DB: SQL aggregate
            DB-->>SV: rows
            SV-->>AG: Evidence (số liệu tất định)
            AG-->>UI: SSE · step (tiến trình)
        end
    end

    AG->>LLM: Yêu cầu câu trả lời cuối (JSON schema moni_answer)
    LLM-->>AG: Answer + giải thích

    rect rgb(232, 245, 233)
        AG->>AG: validateAndGround() — đối chiếu mọi con số với evidence
        alt Số liệu khớp
            AG->>AG: buildUiCards() — KPI, heatmap, promo card
        else Không khớp
            AG->>AG: composeFallback() — trả lời từ evidence
        end
    end

    AG->>DB: commitVerifiedTurn() (message, assumption, recommendation)
    AG-->>API: TurnResult
    API-->>UI: SSE · final (answer + cards)
    UI-->>M: Hiển thị câu trả lời & thẻ khuyến mãi
```

</details>

> **Điểm then chốt:** LLM không bao giờ tự "bịa" số. Mọi con số đi ra từ **Services** và được **grounding** kiểm chứng trước khi tới người dùng.

---

## 6. Data Model (D1)

Nguồn: `backend/migrations/0001_init.sql`, `0002_api_usage.sql`.

![Data model D1](diagrams/06-data-model.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
erDiagram
    dim_merchant ||--o{ dim_customer : "có"
    dim_merchant ||--o{ fact_payment_transaction : "nhận"
    dim_customer |o--o{ fact_payment_transaction : "thanh toán"
    dim_merchant ||--o{ agg_payment_hourly : "tổng hợp theo giờ"
    dim_customer ||--|| agg_customer_stats : "thống kê"
    dim_merchant ||--o{ ai_conversation : "sở hữu"
    ai_conversation ||--o{ ai_message : "chứa"
    ai_conversation ||--o{ ai_assumption : "giả định"
    ai_conversation ||--o{ ai_recommendation : "đề xuất"
    ai_message ||--o{ ai_assumption : "phát sinh"
    ai_message ||--o| ai_recommendation : "kèm"

    dim_merchant {
        TEXT merchant_id PK
        TEXT display_name
        TEXT category
        INT opening_hour
        INT closing_hour
        JSON business_context
    }
    dim_customer {
        TEXT customer_id PK
        TEXT merchant_id FK
        TEXT customer_token "pseudonymous"
        TEXT display_alias
        TEXT first_seen_at
    }
    fact_payment_transaction {
        TEXT transaction_id PK
        TEXT merchant_id FK
        TEXT customer_id FK "NULL = vãng lai"
        TEXT transaction_at
        INT amount_vnd
    }
    agg_payment_hourly {
        TEXT merchant_id PK
        TEXT local_date PK
        INT local_hour PK
        INT payment_value
        INT transaction_count
        TEXT artifact_version
    }
    agg_customer_stats {
        TEXT merchant_id PK
        TEXT customer_id PK
        INT payment_days
        INT total_value
        REAL median_interval_days
    }
    ai_conversation {
        TEXT conversation_id PK
        TEXT merchant_id FK
        TEXT owner_session_id
    }
    ai_message {
        TEXT message_id PK
        TEXT conversation_id FK
        TEXT role "user | assistant"
        INT sequence_no
        TEXT content
        JSON context_snapshot
    }
    ai_assumption {
        TEXT assumption_id PK
        TEXT scenario_id
        TEXT parameter
        TEXT source "observed | assumed ..."
        JSON assumed_value_json
    }
    ai_recommendation {
        TEXT recommendation_id PK
        TEXT message_id FK
        TEXT scenario_id
        JSON scenario_json
        JSON evidence_json
    }
    api_usage {
        TEXT bucket_key PK
        TEXT window_start PK
        INT count
    }
```

</details>

| Nhóm bảng | Bảng | Mục đích |
|---|---|---|
| **Dimension** | `dim_merchant`, `dim_customer` | Thông tin cửa hàng, khách (ẩn danh, không PII) |
| **Fact** | `fact_payment_transaction` | Từng giao dịch thanh toán |
| **Aggregate** | `agg_payment_hourly`, `agg_customer_stats` | Tổng hợp sẵn để query nhanh trên edge |
| **AI memory** | `ai_conversation`, `ai_message`, `ai_assumption`, `ai_recommendation` | Lịch sử chat, giả định, đề xuất đã kiểm chứng |
| **Ops** | `api_usage` | Đếm lượt cho rate-limit |

---

## 7. Deployment

![Deployment](diagrams/07-deployment.svg)

<details>
<summary>Mermaid (bản sửa nhanh)</summary>

```mermaid
flowchart LR
    subgraph DEV["💻 Máy dev (local)"]
        direction TB
        VITE["Vite dev server<br/><code>:5173</code>"]:::fe
        WD["wrangler dev --local<br/><code>:8787</code>"]:::be
        LD1[("D1 local<br/>moni-ai-local")]:::db
        VITE -- "proxy /api" --> WD --> LD1
    end

    subgraph BUILD["🔧 Build & Deploy"]
        direction TB
        FB["pnpm build<br/>→ frontend/dist"]:::fe
        WR["wrangler deploy<br/>--env demo"]:::be
        FB --> WR
    end

    subgraph EDGE["☁️ Cloudflare Edge"]
        direction TB
        WK["⚙️ Worker <b>moni-ai-demo</b><br/>workers.dev"]:::system
        AS["📦 Static Assets<br/>SPA fallback"]:::fe
        D1P[("🗄️ D1<br/>moni-ai-production")]:::db
        SEC["🔐 Secrets<br/>SESSION_SECRET<br/>OPENAI_API_KEY"]:::ext
        WK -- "run_worker_first<br/>/api/* · /health" --> D1P
        WK -- "còn lại → ASSETS" --> AS
        SEC -.-> WK
    end

    OAI["☁️ OpenAI API"]:::ext
    USER(["👤 Trình duyệt"]):::person

    DEV -. "code" .-> BUILD
    WR -- "upload" --> EDGE
    USER -- "HTTPS" --> WK
    WK -- "HTTPS" --> OAI

    classDef person fill:#FCE4F1,stroke:#A50064,stroke-width:2px,color:#5A0037
    classDef system fill:#A50064,stroke:#6E0043,stroke-width:2px,color:#FFFFFF
    classDef fe fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#0D3C78
    classDef be fill:#EDE7F6,stroke:#5E35B1,stroke-width:2px,color:#311B92
    classDef db fill:#FFF8E1,stroke:#F9A825,stroke-width:2px,color:#7A5200
    classDef ext fill:#ECEFF1,stroke:#546E7A,stroke-width:2px,color:#263238,stroke-dasharray:5 3
    style DEV fill:#FAFAFA,stroke:#9E9E9E,color:#424242
    style BUILD fill:#FAFAFA,stroke:#9E9E9E,color:#424242
    style EDGE fill:#FFF8F0,stroke:#F38020,stroke-width:2px,color:#C25E00
```

</details>

| Cấu hình | Giá trị |
|---|---|
| File | `backend/wrangler.toml` (`[env.demo]`) |
| Assets | `../frontend/dist`, `not_found_handling = "single-page-application"` |
| Vars | `OPENAI_MODEL`, `DEMO_MERCHANT_ID`, `ARTIFACT_VERSION`, `DEMO_DATA_AS_OF`, `MAX_AGENT_ROUNDS`, `MAX_TOOL_CALLS` |
| Secrets | `SESSION_SECRET` (bắt buộc), `OPENAI_API_KEY`, các override rate-limit |

---

## 8. Tech stack & nguyên tắc thiết kế

| Tầng | Công nghệ |
|---|---|
| Frontend | React 19 · Vite 6 · react-router 7 · TanStack Query 5 · Zustand 5 · Tailwind 4 · Recharts 3 · Vitest |
| Backend | Cloudflare Workers · TypeScript · zod |
| AI | OpenAI Responses API · tool calling · strict JSON schema |
| Dữ liệu | Cloudflare D1 (SQLite) · seed synthetic bằng Python (`scripts/seed.py`) |
| Hạ tầng | Wrangler · 1 Worker phục vụ cả SPA lẫn API |

**Nguyên tắc thiết kế**

1. **Số liệu tất định, LLM chỉ diễn giải.** Mọi con số đến từ `services/`. LLM chọn tool và viết lời giải thích.
2. **Grounding bắt buộc.** `validateAndGround` đối chiếu từng con số trong câu trả lời với evidence; sai thì dùng `composeFallback`.
3. **Có giới hạn ngân sách.** ≤ 5 lượt model, ≤ 8 tool call mỗi turn; rate-limit theo session và toàn cục.
4. **Stateless với LLM.** `store:false`; bộ nhớ hội thoại nằm trong D1 của mình.
5. **Bảo mật cơ bản.** Cookie phiên ký HMAC, kiểm tra Origin cho mọi POST, dữ liệu khách ẩn danh (không PII).
6. **Hoạt động không cần LLM.** Thiếu `OPENAI_API_KEY` thì dashboard vẫn chạy, chat trả `MODEL_NOT_CONFIGURED`.
