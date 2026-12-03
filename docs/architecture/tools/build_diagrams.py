"""Build the Moni AI architecture diagrams (draw.io + SVG) from code-verified facts.

Usage:  python docs/architecture/tools/build_diagrams.py
Every label below is traceable to ARCHITECTURE_EVIDENCE.md (release a476549).
"""
from __future__ import annotations

import sys
from pathlib import Path

from diagramkit import INK, MUTED, SOFT, TONES, Diagram, Line, Shape

OUT = Path(__file__).resolve().parents[1]
RELEASE = "a476549"


def legend(d: Diagram, x_right: float, y: float) -> None:
    items = [("ai", "AI & user experience"), ("infra", "Cloudflare infrastructure"), ("data", "Data storage"),
             ("det", "Deterministic logic & validation"), ("ext", "External dependency")]
    widths = [len(t) * 10.5 * 0.585 + 24 for _, t in items]
    x = x_right - sum(widths) - 8 * (len(items) - 1)
    for (tone, text), w in zip(items, widths):
        d.pill(f"legend_{tone}", round(x), y, round(w), 24, tone, text)
        x += w + 8


def title(d: Diagram, main: str, sub: str) -> None:
    d.text("title", 40, 22, 1100, 64, [Line(main, 26, INK, bold=True), Line(sub, 13, SOFT)])


# =====================================================================================
# Diagram 01 — High-level solution architecture (16:9)
# =====================================================================================
def solution_architecture() -> Diagram:
    d = Diagram("solution-architecture", 1920, 1080)
    title(d, "Moni AI — Solution Architecture (as deployed)",
          f"Release {RELEASE} · Cloudflare Worker moni-ai-demo + D1 moni-ai-production · "
          "data snapshot snap-2026-11-30-v1 (synthetic merchant)")
    legend(d, 1880, 34)

    # ---------------- Merchant device ----------------
    d.zone("z_browser", 40, 110, 300, 820, "ai", "MERCHANT DEVICE · BROWSER")
    d.card("merchant", 64, 150, 252, 80, "ai", "Merchant", ["Shop owner in the", "MoMo Đối tác mini-app"],
           fill="tone", align="left", pad=58)
    d.icon("merchant_icon", "user", 80, 172, 34)

    d.card("spa", 60, 270, 260, 640, "ai", "Moni AI web app",
           ["React 19 · TypeScript · Vite 6", "Tailwind 4 · TanStack Query · Zod"],
           eyebrow="FRONTEND · SINGLE-PAGE APP", valign="top", align="left", pad=16)
    for i, name in enumerate(["react", "typescript", "vite", "tailwindcss", "reactquery", "zod"]):
        d.icon(f"spa_icon_{name}", name, 78 + i * 36, 352, 22)

    d.chip("ui_overview", 96, 400, 204, 58, "ai", "Overview · Tổng quan", "KPIs · Moni insight card")
    d.chip("ui_ledger", 96, 474, 204, 58, "ai", "Ledger · Sổ thu chi", "charts · customers to re-engage")
    d.chip("ui_chat", 96, 548, 204, 58, "ai", "Chat with Moni", "streamed answers · UI cards")
    d.text("cta_note", 96, 618, 150, 60, [Line("Insight CTA opens chat", 11, SOFT, italic=True),
                                          Line("with an entryContext", 11, SOFT, italic=True),
                                          Line("hint (unverified)", 11, SOFT, italic=True)])
    d.card("apids", 96, 770, 204, 120, "ai", "ApiDataSource",
           ["fetch + SSE stream reader", "HttpOnly session cookie", "Zod-validated DTOs"],
           eyebrow="DATA LAYER")

    # ---------------- Cloudflare ----------------
    d.zone("z_cf", 380, 110, 1220, 820, "infra", "CLOUDFLARE · WORKERS · STATIC ASSETS · D1")
    d.icon("cf_icon", "cloudflare", 1556, 118, 30)
    d.card("assets", 410, 148, 240, 66, "infra", "Workers Static Assets", ["frontend/dist · SPA fallback"])

    d.zone("z_worker", 400, 236, 920, 674, "infra", "WORKER  moni-ai-demo  ·  TypeScript modular monolith",
           dashed=False, fill="#FFFDFB", stroke_w=1.2)

    d.card("api", 420, 290, 190, 600, "infra", "Router + guards", ["/api/*  ·  /health"],
           eyebrow="PUBLIC API LAYER", valign="top", pad=14)
    d.chip("sec_session", 432, 372, 166, 54, "infra", "Signed session", "HMAC-SHA256 · HttpOnly")
    d.chip("sec_origin", 432, 436, 166, 54, "infra", "Origin guard", "same-origin POST only")
    d.chip("sec_rate", 432, 500, 166, 54, "infra", "Rate limits", "IP · session · global")
    d.chip("sec_dto", 432, 564, 166, 54, "det", "Input validation", "Zod request schemas")
    d.text("routes", 432, 640, 166, 140, [
        Line("ROUTES", 10, TONES["infra"]["text"], bold=True),
        Line("/api/session", 10.5, MUTED, mono=True),
        Line("/api/merchant/*", 10.5, MUTED, mono=True),
        Line("/api/conversations/*", 10.5, MUTED, mono=True),
        Line("/health", 10.5, MUTED, mono=True)])

    # deterministic lane
    d.zone("z_det", 640, 280, 420, 240, "det", "DETERMINISTIC PATH · NO LLM", sub="GET /api/merchant/overview · /ledger · /ledger/insight",
           fill="#FAFEFB")
    d.card("dash", 660, 334, 380, 76, "det", "Dashboard controllers",
           ["Overview · Ledger · Ledger insight", "KPIs, charts, heatmap, customer block"])
    d.card("insight", 660, 430, 380, 76, "det", "Insight composer",
           ["template sentences from service results", "CTA → chat with entryContext"])

    # agent lane
    d.zone("z_llm", 640, 545, 420, 355, "ai", "LLM-DRIVEN PATH · CHAT",
           sub="POST /api/conversations/:id/messages/stream (SSE)", fill="#FFFBFD")
    d.card("agent", 660, 600, 380, 285, "ai", "Agent orchestrator",
           ["bounded tool loop · ≤ 5 model rounds · ≤ 8 tool calls"], eyebrow="AI AGENT RUNTIME",
           valign="top", pad=14)
    chips = [("ag_ctx", "data", "Context & memory", "scenario · assumptions"),
             ("ag_reg", "det", "Tool registry", "strict JSON schemas"),
             ("ag_llm", "ai", "LLM function calling", "intent → tool selection"),
             ("ag_ground", "det", "Grounding validator", "numbers ⇐ evidence only"),
             ("ag_assume", "data", "Assumption tracking", "assumed → merchant input"),
             ("ag_commit", "data", "Atomic turn commit", "one D1 batch · idempotent")]
    for i, (cid, tone, t1, t2) in enumerate(chips):
        col, row = i % 2, i // 2
        d.chip(cid, 676 + col * 184, 676 + row * 64, 172, 54, tone, t1, t2)

    # shared services
    d.zone("z_svc", 1090, 280, 210, 460, "det", "SHARED BUSINESS SERVICES", sub="pure TypeScript · no LLM",
           dashed=False, fill=TONES["det"]["fill"], stroke_w=1.8)
    svcs = [("svc_kpi", "Payment analytics", "getKpis()", "tool: get_kpis"),
            ("svc_anom", "Anomaly detection", "detectAnomaly()", "tool: detect_anomaly"),
            ("svc_cust", "Customer analytics", "getCustomersAtRisk()", "tool: customers_at_risk"),
            ("svc_promo", "Promotion simulation", "simulatePromotion()", "tool: simulate_promo")]
    for i, (sid, t, fn, tool) in enumerate(svcs):
        d.card(sid, 1104, 338 + i * 88, 182, 78, "det", t,
               [Line(fn, 10.5, TONES["det"]["text"], mono=True), Line(tool, 10.5, SOFT)], title_size=13, pad=8)
    d.pill("svc_reuse", 1104, 702, 182, 26, "det", "Reused by Dashboard + Agent", solid=True, size=10.5)

    d.card("repo", 1090, 780, 210, 110, "data", "Scoped repositories",
           ["merchant · session · snapshot", "parameterized SQL"], eyebrow="PERSISTENCE BOUNDARY")

    d.cylinder("d1", 1360, 470, 220, 430, "data", [
        Line("Cloudflare D1", 14.5, INK, bold=True), Line("moni-ai-production · SQLite", 11, SOFT), Line("", 6),
        Line("Facts & dimensions", 11.5, TONES["data"]["text"], bold=True),
        Line("dim_merchant · dim_customer", 10.5, MUTED), Line("fact_payment_transaction", 10.5, MUTED),
        Line("", 6),
        Line("Aggregates (built offline)", 11.5, TONES["data"]["text"], bold=True),
        Line("agg_payment_hourly", 10.5, MUTED), Line("agg_customer_stats", 10.5, MUTED), Line("", 6),
        Line("Conversation memory", 11.5, TONES["data"]["text"], bold=True),
        Line("ai_conversation · ai_message", 10.5, MUTED), Line("ai_assumption · ai_recommendation", 10.5, MUTED),
        Line("", 6),
        Line("Rate-limit counters", 11.5, TONES["data"]["text"], bold=True), Line("api_usage", 10.5, MUTED)])

    # ---------------- outside Cloudflare ----------------
    d.card("openai", 690, 962, 320, 84, "ext", "OpenAI Responses API",
           ["gpt-6.1-terra · strict function calling", "JSON-schema final answer · store: false"],
           eyebrow="EXTERNAL DEPENDENCY", fill="tone")
    d.card("offline", 1650, 540, 240, 270, "data", "Offline data pipeline",
           ["seed.py — deterministic synthetic", "snapshot (fixed seed, 180 days)", "",
            "→ seed.sql: facts + aggregates", "→ expected_fixtures.json", "",
            "reconcile.py — rebuilds aggregates", "from facts, must match 100 %", "",
            "migrations 0001 + 0002 first"],
           eyebrow="OFFLINE · PYTHON · ONE-OFF", dashed=True, valign="top", align="left", pad=14, sub_size=11)
    d.icon("py_icon", "python", 1852, 552, 24)

    d.card("principles", 1060, 958, 820, 96, "plain", None, [
        Line("HOW TO READ", 10, SOFT, bold=True),
        Line("① Overview & Ledger never call the LLM: controllers call the shared services directly.", 12, INK),
        Line("② In chat the LLM only selects tools and writes wording; every number comes from a service result and "
             "is validated.", 12, INK),
        Line("③ Every conversation is scoped to merchant + signed session; each turn is committed atomically to D1.",
             12, INK)], align="left", pad=16, fill="#F8FAFC")

    # ---------------- connectors ----------------
    d.edge("e_user", ("merchant", "b", 0.5), ("spa", "t", (190 - 60) / 260), tone="ai")
    d.edge("e_assets", ("assets", "l", 0.5), ("spa", "r", 30 / 640), via=[(360, 181), (360, 300)], tone="infra",
           label="SPA bundle", label_t=0.45)
    d.edge("e_cta", ("ui_overview", "l", 0.5), ("ui_chat", "l", 0.5), via=[(80, 429), (80, 577)], tone="ai",
           dashed=True, width=1.3)
    d.edge("e_ds", ("ui_chat", "b", 154 / 204), ("apids", "t", 154 / 204), tone="ai", label="DataSource",
           label_t=0.72)
    d.edge("e_https", ("apids", "r", 0.5), ("api", "l", (830 - 290) / 600), tone="infra",
           label="HTTPS + cookie", label_t=0.5, label_dy=-12)
    d.edge("e_api_dash", ("api", "r", (372 - 290) / 600), ("dash", "l", (372 - 334) / 76), tone="det")
    d.edge("e_api_agent", ("api", "r", (640 - 290) / 600), ("agent", "l", 40 / 285), tone="ai")
    d.edge("e_dash_ins", ("dash", "b", 0.5), ("insight", "t", 0.5), tone="det")
    d.edge("e_dash_svc", ("dash", "r", (372 - 334) / 76), ("z_svc", "l", (372 - 280) / 460), tone="det", width=2.6)
    d.edge("e_agent_svc", ("agent", "r", (701 - 600) / 285), ("z_svc", "l", (701 - 280) / 460), tone="det",
           width=2.6)
    d.edge("e_svc_repo", ("z_svc", "b", (1195 - 1090) / 210), ("repo", "t", 0.5), tone="data")
    d.edge("e_agent_repo", ("agent", "r", (835 - 600) / 285), ("repo", "l", (835 - 780) / 110), tone="data")
    d.edge("e_repo_d1", ("repo", "r", (835 - 780) / 110), ("d1", "l", (835 - 470) / 430), tone="data")
    d.edge("e_rate", ("api", "t", (598 - 420) / 190), ("d1", "t", 0.5), via=[(598, 266), (1470, 266)], tone="infra",
           width=1.3, label="rate-limit counters (api_usage)", label_t=0.62)
    d.edge("e_llm", ("agent", "b", (850 - 660) / 380), ("openai", "t", (850 - 690) / 320), tone="ext", both=True,
           label="HTTPS · Responses API", label_t=0.5)
    d.edge("e_seed", ("offline", "l", (680 - 540) / 270), ("d1", "r", (680 - 470) / 430), tone="data", dashed=True,
           label="seed", label_t=0.5, label_dy=-11)

    # footer legend for line styles
    d.text("lk_title", 40, 958, 300, 18, [Line("CONNECTORS", 10, SOFT, bold=True)])
    d.edge("lk_solid", (40, 990), (100, 990), color=MUTED)
    d.text("lk_solid_t", 110, 981, 300, 18, [Line("runtime request / call", 11, MUTED)])
    d.edge("lk_reuse", (40, 1016), (100, 1016), tone="det", width=2.6)
    d.text("lk_reuse_t", 110, 1007, 300, 18, [Line("call into the shared services", 11, MUTED)])
    d.edge("lk_dash", (40, 1042), (100, 1042), color=MUTED, dashed=True)
    d.text("lk_dash_t", 110, 1033, 400, 18, [Line("one-off load or UI hint (not runtime data)", 11, MUTED)])
    d.edge("lk_both", (360, 990), (420, 990), tone="ext", both=True)
    d.text("lk_both_t", 430, 981, 240, 18, [Line("request / response", 11, MUTED)])
    return d


# =====================================================================================
# Diagram 02 — AI agent orchestration
# =====================================================================================
def agent_architecture() -> Diagram:
    d = Diagram("ai-agent-architecture", 1920, 1080)
    title(d, "Moni AI — AI Agent Orchestration",
          "runAgentTurn(): one model, native function calling, bounded loop · "
          "numbers are computed by deterministic services, never by the LLM")
    legend(d, 1880, 34)
    det, ai, data = TONES["det"], TONES["ai"], TONES["data"]

    # ---- 1-3 request + scope ----
    d.card("req", 40, 130, 260, 110, "ai", "Merchant message",
           ["text ≤ 2,000 characters", "clientRequestId (idempotency key)", "optional UI entryContext"],
           eyebrow="1 · USER REQUEST", fill="tone")
    d.card("scope", 40, 280, 260, 110, "infra", "Request context",
           ["merchantId from server config", "sessionId from signed cookie", "snapshot snap-2026-11-30-v1"],
           eyebrow="2 · TRUSTED SCOPE")
    d.card("idem", 40, 430, 260, 96, "data", "Committed-turn lookup",
           ["same clientRequestId →", "return the stored result"], eyebrow="3 · REPLAY GUARD")
    d.edge("e_req_scope", ("req", "b", 0.5), ("scope", "t", 0.5), tone="ai")
    d.edge("e_scope_idem", ("scope", "b", 0.5), ("idem", "t", 0.5), tone="infra")

    # ---- 4 context ----
    d.card("loader", 340, 130, 270, 340, "data", "Context loader", [
        "merchant profile & opening hours", "snapshot window + period presets",
        "active scenario: params + source", "unresolved assumptions (≤ 10)", "reusable prior evidence (≤ 8)",
        "last 12 messages", Line("UI hint: sanitized, unverified,", 12, SOFT, italic=True),
        Line("never used as evidence", 12, SOFT, italic=True)],
        eyebrow="4 · CONTEXT & MEMORY", valign="middle", align="left", pad=16, sub_size=12.5)
    d.edge("e_idem_loader", ("idem", "r", (440 - 430) / 96), ("loader", "l", (440 - 130) / 340), tone="data",
           label="new turn", label_dy=-11)
    d.cylinder("db", 340, 540, 270, 330, "data", [
        Line("Cloudflare D1", 15, INK, bold=True), Line("", 6),
        Line("Conversation memory", 12, data["text"], bold=True),
        Line("ai_conversation · ai_message", 11, MUTED), Line("ai_assumption", 11, MUTED),
        Line("ai_recommendation", 11, MUTED), Line("", 8),
        Line("Analytics aggregates", 12, data["text"], bold=True),
        Line("agg_payment_hourly", 11, MUTED), Line("agg_customer_stats", 11, MUTED), Line("", 8),
        Line("scoped by merchant · session", 11, SOFT, italic=True),
        Line("· artifact version", 11, SOFT, italic=True)])
    d.edge("e_db_loader", ("db", "t", 0.5), ("loader", "b", 0.5), tone="data", label="load conversation",
           label_t=0.45)

    # ---- external model ----
    d.card("openai", 760, 100, 420, 78, "ext", "OpenAI Responses API",
           ["gpt-6.1-terra · strict tools · parallel calls · store: false"], eyebrow="EXTERNAL · LLM", fill="tone")

    # ---- 5 bounded loop ----
    d.zone("z_loop", 650, 214, 640, 786, "ai", "5 · BOUNDED AGENT LOOP",
           sub="≤ 5 model rounds · ≤ 8 tool calls · ≤ 3 concurrent · 60 s wall-time budget", fill="#FFFBFD")
    d.card("round", 680, 268, 580, 86, "ai", "Intent recognition & tool selection",
           ["policy + context + 5 tool schemas  →  function_call(s)  or  final JSON answer",
            Line("no separate intent classifier, planner or hard-coded chain", 11.5, SOFT, italic=True)],
           eyebrow="MODEL ROUND", fill="tone")
    d.edge("e_llm", ("round", "t", (1050 - 680) / 580), ("openai", "b", (1050 - 760) / 420), tone="ext", both=True,
           label="Responses API")
    d.edge("e_loader_round", ("loader", "r", (288 - 130) / 340), ("round", "l", 20 / 86), tone="data",
           label="context", label_dy=-11)

    d.card("valid", 680, 398, 580, 78, "det", "Tool argument validation",
           ["strict schema re-check · budget gate · scoped evidence/scenario refs · memoization"],
           eyebrow="TOOL REGISTRY", fill="tone")
    d.edge("e_round_valid", ("round", "b", 0.5), ("valid", "t", 0.5), tone="ai", label="function_call(s)")

    d.zone("z_tools", 680, 518, 580, 362, "det", "P0 FUNCTIONAL TOOLS  →  SHARED SERVICES",
           sub="the model picks any subset, in parallel or in dependency order — not a fixed pipeline",
           fill="#FFFFFF", dashed=False, stroke_w=1.4)
    d.edge("e_valid_tools", ("valid", "b", 0.5), ("z_tools", "t", 0.5), tone="det", label="execute")
    tools = [
        ("t_kpi", "T01 · get_kpis", "Payment analytics",
         ["Σ value & count over hourly aggregates", "by day · hour · weekday · weekday×hour",
          "vs previous period / same weekday", "missing hours reported as coverage"]),
        ("t_anom", "T02 · detect_anomaly", "Anomaly detection",
         ["same weekday, last 8 weeks (≥ 6 full)", "robust z = 0.6745 (x − median) / MAD",
          "flag if |z| ≥ 3.5 (signal, not cause)", "top-3 contributing hours"]),
        ("t_cust", "T03 · customers_at_risk", "Customer analytics",
         ["eligible: ≥ 3 paying days, ≥ 2 gaps", "risk = recency ÷ median payment gap",
          "at risk if risk > 2", "A = cohort value ÷ cohort payments"]),
        ("t_promo", "T04 · simulate_promo", "Promotion simulation",
         ["retention: Δ = A(N(r−b)m − Nrd) − F", "happy hour: Δ = A(q1(m−d) − q0·m) − F",
          "break-even: mMin, kMin / q1Min", "every parameter tagged with its source"]),
    ]
    for i, (tid, eyebrow, name, lines) in enumerate(tools):
        col, row = i % 2, i // 2
        d.card(tid, 696 + col * 282, 578 + row * 134, 266, 124, "det", name,
               [Line(t, 11.5, MUTED) for t in lines], eyebrow=eyebrow, align="left", title_size=13.5, pad=12)
    d.chip("t_guide", 696, 846, 548, 26, "ext",
           "+ read_store_guide (auxiliary): verbatim, versioned MoMo help text · no D1 · no math",
           size=11, bold=False, color=MUTED)
    d.edge("e_tools_db", ("z_tools", "l", (700 - 518) / 362), ("db", "r", (700 - 540) / 330), tone="data",
           label="read", label_dy=-11)

    d.card("result", 680, 906, 580, 80, "det", "Structured tool result",
           ["evidence_id · status · keyValues · assumptions · limitations · error_code",
            Line("returned to the model as function_call_output", 11.5, SOFT, italic=True)], eyebrow=None,
           fill="tone", title_size=13.5)
    d.edge("e_tools_result", ("z_tools", "b", 0.5), ("result", "t", 0.5), tone="det", label="ToolEvidence",
           label_t=0.5)
    d.edge("e_feedback", ("result", "l", 0.5), ("round", "l", 62 / 86), via=[(664, 946), (664, 330)],
           tone="ai", width=2.2, label="next\nround", label_t=0.5)

    # ---- 6 grounding ----
    d.card("ground", 1330, 250, 270, 270, "det", "validateAndGround()", [
        "strict schema: moni_answer", "{{evidenceId.metricKey}} → value", "every % and đ must trace to",
        "evidence, user text or scenario", "evidence & scenario refs exist", "referenced scenarios recomputed",
        "phone numbers rejected", "repeat questions filtered"],
        eyebrow="6 · OUTPUT GROUNDING", fill="tone", valign="top", align="left", pad=16)
    d.edge("e_round_ground", ("round", "r", 22 / 86), ("ground", "l", (290 - 250) / 270), tone="ai",
           label="final JSON", label_dy=-11)
    d.edge("e_repair", ("ground", "t", 0.5), ("round", "t", (1120 - 680) / 580), via=[(1465, 196), (1120, 196)],
           tone="ai", dashed=True, label="errors → 1 repair round", label_t=0.4)
    d.card("fallback", 1330, 560, 270, 84, "det", "Deterministic fallback",
           ["answer composed from evidence only", "status: partial"], eyebrow="IF REPAIR FAILS", dashed=True)
    d.edge("e_ground_fb", ("ground", "b", 0.5), ("fallback", "t", 0.5), tone="det", dashed=True,
           label="still invalid")

    # ---- 7-9 assumption, persistence, response ----
    d.card("assume", 1640, 250, 250, 186, "data", "Scenario & assumptions", [
        "param source: observed · derived", "· assumed · merchant_provided", "assumed / provided → ai_assumption",
        "merchant value resolves the", "prior scenario's assumption", "chain via previous_scenario_id"],
        eyebrow="7 · ASSUMPTION MANAGEMENT", valign="top", align="left", pad=14, sub_size=11.5)
    d.edge("e_ground_assume", ("ground", "r", (290 - 250) / 270), ("assume", "l", (290 - 250) / 186), tone="det",
           label="valid")
    d.card("commit", 1640, 476, 250, 160, "data", "Atomic turn commit", [
        "one D1 batch:", "user + assistant ai_message", "ai_recommendation (immutable)",
        "ai_assumption insert / resolve", "sequence check, no lost turns"],
        eyebrow="8 · PERSISTENCE", valign="top", align="left", pad=14, sub_size=11.5)
    d.edge("e_assume_commit", ("assume", "b", 0.5), ("commit", "t", 0.5), tone="data")
    d.edge("e_fb_commit", ("fallback", "r", (602 - 560) / 84), ("commit", "l", (602 - 476) / 160), tone="det",
           dashed=True)
    d.card("final", 1640, 676, 250, 160, "ai", "Streamed to the app", [
        "SSE: turn_started → step", "→ checking → answer_delta → final", "verified text + UI cards",
        "assumption notes · 1 follow-up", "suggested next questions"],
        eyebrow="9 · FINAL RESPONSE", fill="tone", valign="top", align="left", pad=14, sub_size=11.5)
    d.edge("e_commit_final", ("commit", "b", 0.5), ("final", "t", 0.5), tone="ai")

    d.card("guarantee", 1330, 920, 560, 100, "det", None, [
        Line("DETERMINISTIC-NUMBER GUARANTEE", 10, det["text"], bold=True),
        Line("The LLM selects tools and writes wording with {{evidenceId.metricKey}}", 12.5, INK),
        Line("placeholders. The backend substitutes the values; any unverified % or đ", 12.5, INK),
        Line("in the draft fails validation and is never shown.", 12.5, INK)],
        fill="#F0FDF4", align="left", pad=16, stroke_w=1.8)

    d.text("lk", 40, 900, 270, 120, [
        Line("LIFECYCLE", 10, SOFT, bold=True),
        Line("1–4  scope & context (no LLM)", 12, MUTED),
        Line("5    LLM ⇄ tools feedback loop", 12, MUTED),
        Line("6–9  validate, persist, stream", 12, MUTED),
        Line("dashed = conditional path", 12, SOFT, italic=True)])
    return d


# =====================================================================================
# Diagram 03 — End-to-end decision refinement sequence (verified trace)
# =====================================================================================
class Seq:
    def __init__(self, d: Diagram, lanes: dict[str, float]):
        self.d, self.x, self.y, self.n = d, lanes, 0.0, 0

    def _id(self, p: str) -> str:
        self.n += 1
        return f"{p}{self.n:03d}"

    def msg(self, a, b, text, tone, ret=False, h=27):
        self.y += h
        x1, x2 = self.x[a], self.x[b]
        x1 += 5 if x2 > x1 else -5
        self.d.edge(self._id("m"), (x1, self.y), (x2, self.y), tone=tone, dashed=ret, width=1.4, label=text,
                    label_dy=-9.5, label_color=INK if not ret else MUTED, label_size=11)

    def note(self, lane, lines, tone, w=300, h=30, gap=8):
        self.y += gap
        cx = self.x[lane]
        self.d.chip(self._id("n"), cx - w / 2, self.y, w, h, tone, lines[0], lines[1:] or None, size=11.5)
        self.y += h - 10

    def caption(self, num, text, tone="ai", h=31):
        self.y += h
        self.d.badge(self._id("b"), 58, self.y - 4, 13, tone, str(num), size=12)
        w = len(text) * 13.5 * 0.6 + 16
        self.d.add_text_box(self._id("c"), 76, self.y - 16, w, 24, text)
        self.y += 2

    def phase(self, text, sub, h=50):
        self.y += h
        self.d.add(Shape(self._id("p"), "rect", 30, self.y - 30, 1420, 34,
                         [Line(text, 12.5, INK, bold=True), Line(sub, 11, SOFT)],
                         "none", "#F1F5F9", 0, False, 6, "left", "middle", 14))
        self.y += 6


def _add_text_box(self, id, x, y, w, h, text):
    return self.add(Shape(id, "rect", x, y, w, h, [Line(text, 13.5, INK, bold=True)], "none", "#FFFFFF", 0,
                          False, 4, "left", "middle", 6))


Diagram.add_text_box = _add_text_box


def decision_sequence() -> Diagram:
    d = Diagram("decision-refinement-sequence", 1920, 2000)
    title(d, "Moni AI — End-to-End Decision Refinement",
          "Verified multi-turn trace: tests/integration/hero.test.ts on the seeded D1 snapshot "
          "(snap-2026-11-30-v1) · same code path as production")
    legend(d, 1880, 34)
    lanes = {"m": 140, "spa": 340, "api": 540, "orch": 740, "llm": 940, "svc": 1140, "db": 1340}
    heads = [("m", "ai", "Merchant", "shop owner"), ("spa", "ai", "Moni web app", "React SPA"),
             ("api", "infra", "Worker API", "ledger · chat · SSE"),
             ("orch", "ai", "Agent orchestrator", "grounding · commit"),
             ("llm", "ext", "OpenAI (LLM)", "Responses API · external"),
             ("svc", "det", "Tools → services", "deterministic TypeScript"),
             ("db", "data", "Cloudflare D1", "aggregates · memory")]
    top, bottom = 108, 2000  # bottom is re-fitted to the content below
    for key, tone, name, sub in heads:
        x = lanes[key]
        d.card(f"h_{key}", x - 90, top, 180, 62, tone, name, [sub], fill="tone" if tone != "plain" else "white",
               title_size=13.5, sub_size=11)
    lifelines = []
    for key, tone, *_ in heads:
        d.line_shape(f"life_{key}", lanes[key], top + 62, lanes[key], bottom, TONES[tone]["stroke"], width=1.1)
        lifelines.append(d.edges[-1])

    s = Seq(d, lanes)
    s.y = top + 62
    # ---------------- A: deterministic insight ----------------
    s.phase("BEFORE CHAT · DETERMINISTIC INSIGHT", "dashboard path — no LLM involved")
    s.caption(1, "Merchant opens an AI insight")
    s.msg("m", "spa", "opens Sổ thu chi (Ledger)", "ai")
    s.msg("spa", "api", "GET /api/merchant/ledger", "ai")
    s.msg("api", "svc", "getCustomersAtRisk() — direct call, no LLM", "infra")
    s.msg("svc", "db", "read agg_customer_stats", "det")
    s.msg("svc", "api", "48 at risk of 444 eligible", "det", ret=True)
    s.msg("api", "spa", "ledger DTO + customer block", "infra", ret=True)
    s.msg("spa", "m", "card “Khách cần quan tâm” 48 / 444", "ai", ret=True)
    s.caption(2, "Merchant asks for further analysis")
    s.msg("m", "spa", "“Hỏi Moni về nhóm khách này” → types “Thử giảm 10%.”", "ai")
    s.msg("spa", "api", "POST …/messages/stream (SSE)", "ai")
    s.msg("api", "orch", "runAgentTurn() · session scope · rate limit ✓", "infra")
    y_turn1 = s.y
    # ---------------- B: turn 1 ----------------
    s.phase("TURN 1 · “Thử giảm 10%.”", "no cost information yet")
    s.msg("orch", "db", "replay guard · load conversation", "ai")
    s.msg("orch", "llm", "round 1: policy + context + 5 tool schemas", "ext")
    s.caption(3, "Agent identifies the relevant business evidence")
    s.msg("llm", "orch", "function_call customers_at_risk(limit 10)", "ext", ret=True)
    s.msg("orch", "svc", "validated args → getCustomersAtRisk()", "det")
    s.msg("svc", "db", "read aggregates", "det")
    s.msg("svc", "orch", "ev_cohort: N = 48 · A = 50,259 đ", "det", ret=True)
    s.caption(4, "Agent simulates a promotion")
    s.msg("orch", "llm", "round 2: function_call_output", "ext")
    s.msg("llm", "orch", "simulate_promo(retention, ev_cohort, d = 0.1)", "ext", ret=True)
    s.msg("orch", "svc", "simulatePromotion()", "det")
    s.caption(5, "System identifies missing cost / margin information", tone="ext")
    s.note("svc", ["no margin supplied → “Moni tạm tính”", "m = 50 %, b = 20 %, r = 30 %, F = 0, H = 7 (assumed)"],
           "ext", w=330, h=44)
    s.msg("svc", "orch", "S1: Δ = +48,248 đ · mMin 30 % · profitable*", "det", ret=True)
    s.caption(6, "System returns a conditional recommendation")
    s.msg("orch", "llm", "round 3", "ext")
    s.msg("llm", "orch", "final JSON · status partial · scenarioRef S1", "ext", ret=True)
    s.note("orch", ["validateAndGround() ✓ refs · numbers · recompute"], "det", w=350)
    s.msg("orch", "db", "one batch: 2 messages · S1 · 6 assumptions", "data")
    s.msg("orch", "spa", "SSE step … checking … final", "ai", ret=True)
    s.msg("spa", "m", "promo card S1 + “Moni tạm tính” notes", "ai", ret=True)
    y_turn2 = s.y
    # ---------------- C: turn 2 ----------------
    s.phase("TURN 2 · “Giá vốn khoảng 70% giá bán.”", "merchant supplies the real cost")
    s.caption(7, "Merchant provides actual cost information")
    s.msg("m", "spa", "“Giá vốn khoảng 70% giá bán.”", "ai")
    s.msg("spa", "orch", "POST …/messages/stream → runAgentTurn()", "ai")
    s.msg("orch", "db", "load: active scenario S1 + open assumptions", "ai")
    s.caption(8, "Agent resolves the assumption")
    s.msg("orch", "llm", "context lists S1 params and their sources", "ext")
    s.msg("llm", "orch", "simulate_promo(scenario_ref S1, cost_ratio 0.7)", "ext", ret=True)
    s.msg("orch", "svc", "resolveScenario(S1) · m = 1 − 0.7 = 30 %", "det")
    s.caption(9, "The simulation is executed again")
    s.note("svc", ["same N, A, d, b, r, F, H · only m changes"], "det", w=320)
    s.msg("svc", "orch", "S2 (prev S1): Δ = 0 đ · break-even", "det", ret=True)
    s.caption(10, "System validates and returns the updated recommendation")
    s.msg("orch", "llm", "round 2", "ext")
    s.msg("llm", "orch", "final JSON · scenarioRef S2", "ext", ret=True)
    s.note("orch", ["validateAndGround() ✓  S2 recomputed"], "det", w=300)
    s.msg("orch", "db", "insert S2 · resolve S1.m → actual 0.30", "data")
    s.msg("orch", "spa", "SSE final", "ai", ret=True)
    s.msg("spa", "m", "updated card: at 10 % off it only breaks even", "ai", ret=True)
    y_turn3 = s.y
    # ---------------- D: turn 3 + history ----------------
    s.phase("TURN 3 · “Nếu giảm 5% thì sao?”", "further refinement through the same mechanism")
    s.msg("m", "spa", "“Nếu giảm 5% thì sao?”", "ai")
    s.msg("llm", "orch", "simulate_promo(scenario_ref S2, d = 0.05)", "ext", ret=True)
    s.msg("svc", "orch", "S3 (prev S2): Δ = +36,186 đ · mMin 15 %", "det", ret=True)
    s.msg("orch", "db", "insert S3 — S1 and S2 rows untouched", "data")
    s.msg("spa", "m", "card S3: 5 % off stays profitable", "ai", ret=True)
    s.caption(11, "Historical recommendations are preserved", tone="data")
    s.msg("spa", "api", "GET …/messages (history)", "ai")
    s.msg("api", "db", "listHistory() — session-scoped", "infra")
    s.msg("db", "api", "6 messages · 3 recommendations · assumptions", "data", ret=True)
    s.msg("spa", "m", "S1 → S2 → S3 trail, each snapshot immutable", "ai", ret=True)
    y_end = s.y
    bottom = y_end + 40
    for e in lifelines:
        e.pts[-1] = (e.pts[-1][0], bottom)
    for key, tone, *_ in heads:
        d.card(f"f_{key}", lanes[key] - 60, bottom, 120, 26, tone, None,
               [Line({"m": "Merchant", "spa": "Web app", "api": "Worker API", "orch": "Orchestrator",
                      "llm": "OpenAI", "svc": "Services", "db": "D1"}[key], 11, TONES[tone]["text"], bold=True)],
               fill="tone", radius=6, pad=4)
    d.h = int(bottom + 120)

    # ---------------- right panel: data provenance ----------------
    px, pw = 1478, 412
    d.card("p_legend", px, 108, pw, 150, "plain", None, [
        Line("VALUE PROVENANCE", 10, SOFT, bold=True)], align="left", valign="top", pad=14, fill="#F8FAFC")
    prov = [("data", "OBSERVED", "read from payment aggregates"), ("ai", "MERCHANT", "merchant-provided input"),
            ("ext", "ASSUMED", "“Moni tạm tính” default"), ("det", "DERIVED", "computed by a service")]
    for i, (tone, tag, desc) in enumerate(prov):
        y = 140 + i * 28
        d.pill(f"p_tag_{tag}", px + 14, y, 92, 22, tone, tag, solid=tone != "ext")
        d.text(f"p_tag_{tag}_t", px + 116, y + 3, 280, 18, [Line(desc, 12, MUTED)])

    d.card("p_formula", px, 276, pw, 92, "det", None, [
        Line("simulatePromotion() · targeted_retention", 10, TONES["det"]["text"], bold=True),
        Line("Δ = A · ( N(r − b)·m − N·r·d ) − F", 14, INK, bold=True, mono=True),
        Line("mMin = r·d / (r − b) (F = 0) · kMin = ⌈N·b·m / (m − d)⌉", 11.5, MUTED)],
        align="left", pad=14, fill="#F0FDF4")

    def scenario(id, y, head, sub, rows, result, footnote=None):
        h = 40 + 26 * len(rows) + 12 + 26 * len(result) + (24 if footnote else 0) + 10
        d.card(id, px, y, pw, h, "plain", None, [], fill="#FFFFFF", stroke_w=1.4)
        d.text(f"{id}_h", px + 14, y + 10, 380, 22, [Line(head, 14, INK, bold=True)])
        d.text(f"{id}_s", px + 200, y + 13, 198, 18, [Line(sub, 11, SOFT)], align="right")
        yy = y + 40
        for i, (label, tone, tag) in enumerate(rows):
            d.text(f"{id}_r{i}", px + 14, yy + 2, 290, 20, [Line(label, 12.5, INK)])
            if tag:
                d.pill(f"{id}_r{i}_p", px + pw - 108, yy, 94, 21, tone, tag, solid=tone != "ext", size=10)
            yy += 26
        d.line_shape(f"{id}_div", px + 14, yy + 4, px + pw - 14, yy + 4, "#E2E8F0", dashed=False, width=1)
        yy += 12
        for i, (label, tone, tag) in enumerate(result):
            d.text(f"{id}_o{i}", px + 14, yy + 2, 290, 20, [Line(label, 13, INK, bold=True)])
            if tag:
                d.pill(f"{id}_o{i}_p", px + pw - 108, yy, 94, 21, tone, tag, solid=True, size=10)
            yy += 26
        if footnote:
            d.text(f"{id}_fn", px + 14, yy + 2, 384, 20, [Line(footnote, 10.5, SOFT, italic=True)])
        return y + h

    s1_end = scenario("s1", y_turn1 + 30, "Scenario S1", "previous: none", [
        ("N = 48 customers at risk", "data", "OBSERVED"),
        ("A = 50,259 đ per payment", "det", "DERIVED"),
        ("d = 10 % discount", "ext", "ASSUMED*"),
        ("m = 50 % gross margin", "ext", "ASSUMED"),
        ("b = 20 % · r = 30 % return rate", "ext", "ASSUMED"),
        ("F = 0 đ · H = 7 days", "ext", "ASSUMED")],
        [("Δ = +48,248 đ → profitable", "det", "DERIVED"), ("mMin = 30 % · kMin = 12", "det", "DERIVED")],
        footnote="* the trace passes d without merchant_provided_fields")
    d.card("s1_cond", px, s1_end + 12, pw, 56, "ext", None, [
        Line("Conditional: profit rests on the assumed 50 % margin;", 11.5, INK),
        Line("the card labels every default as “Moni tạm tính”.", 11.5, INK)], align="left", pad=14, fill="tone",
        dashed=True)
    s2_end = scenario("s2", y_turn2 + 30, "Scenario S2", "previous: S1", [
        ("m = 30 % (= 1 − cost ratio 0.70)", "ai", "MERCHANT"),
        ("N, A, d, b, r, F, H carried from S1", None, None)],
        [("Δ = 0 đ → break-even", "det", "DERIVED"), ("mMin = 30 % = m · kMin = 15", "det", "DERIVED")])
    d.card("s2_res", px, s2_end + 12, pw, 60, "data", None, [
        Line("ai_assumption S1.m resolved", 12, TONES["data"]["text"], bold=True),
        Line("actual 0.30 · resolved_by = turn-2 user message", 11.5, MUTED)], align="left", pad=14, fill="tone")
    s3_end = scenario("s3", y_turn3 + 30, "Scenario S3", "previous: S2", [
        ("d = 5 % discount", "ai", "MERCHANT"),
        ("m = 30 % (from S2)", "ai", "MERCHANT")],
        [("Δ = +36,186 đ → profitable", "det", "DERIVED"), ("mMin = 15 % · kMin = 12", "det", "DERIVED")])

    # history table
    hy = max(s3_end + 16, y_end - 150)
    d.card("hist", px, hy, pw, 160, "data", None, [
        Line("D1 · ai_recommendation (immutable rows)", 10, TONES["data"]["text"], bold=True)],
        align="left", valign="top", pad=14, fill="#FFFFFF")
    cols = [("Scenario", 14), ("m", 104), ("d", 214), ("Δ", 274)]
    for name, cx in cols:
        d.text(f"hist_h_{name}", px + cx, hy + 34, 120, 18, [Line(name, 11, SOFT, bold=True)])
    rows = [("S1", "50 % assumed", "10 %", "+48,248 đ"), ("S2 ← S1", "30 % merchant", "10 %", "0 đ"),
            ("S3 ← S2", "30 % merchant", "5 %", "+36,186 đ")]
    for i, row in enumerate(rows):
        for j, (val, (_, cx)) in enumerate(zip(row, cols)):
            d.text(f"hist_{i}_{j}", px + cx, hy + 60 + i * 30, 130, 20,
                   [Line(val, 12.5, INK, bold=j in (0, 3))])

    d.text("foot", 40, bottom + 40, 1840, 60, [
        Line("Evidence: tests/integration/hero.test.ts runs runAgentTurn() three times against the seeded D1 "
             "(real repositories, services, grounding and persistence); the model's tool calls are scripted in that "
             "test.", 11.5, MUTED),
        Line("Δ values recomputed with simulatePromotion() on the seeded cohort (N = 48, A = 50,258.69 đ). Steps 1–2 "
             "follow the Ledger CTA in PartnerLedgerScreen.tsx. The cost follow-up question is required by the "
             "system prompt in live runs.", 11.5, MUTED)])
    return d


def main() -> int:
    diagrams = [
        (solution_architecture(), "Moni AI — Solution Architecture (as deployed)", "01 Solution architecture"),
        (agent_architecture(), "Moni AI — AI Agent Orchestration", "02 AI agent orchestration"),
        (decision_sequence(), "Moni AI — End-to-End Decision Refinement", "03 Decision refinement sequence"),
    ]
    warnings = []
    for d, t, page in diagrams:
        d.write(OUT, t, page)
        warnings += d.warnings
    for w in warnings:
        print("WARN", w)
    print("wrote", ", ".join(d.name for d, *_ in diagrams), "to", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
