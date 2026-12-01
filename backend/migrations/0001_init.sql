-- Moni AI backend — initial physical schema (additive; no prior ERD/SQL existed in repo).
-- 7 logical entities + 2 derived aggregates. UUID/IDs -> TEXT, timestamps -> ISO-8601 UTC TEXT,
-- VND -> INTEGER, JSON -> TEXT validated with json_valid().

PRAGMA foreign_keys = ON;

CREATE TABLE dim_merchant (
  merchant_id       TEXT PRIMARY KEY,
  display_name      TEXT NOT NULL,
  category          TEXT NOT NULL,
  timezone          TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  opening_hour      INTEGER NOT NULL CHECK (opening_hour BETWEEN 0 AND 23),
  closing_hour      INTEGER NOT NULL CHECK (closing_hour BETWEEN 1 AND 24), -- exclusive
  business_context  TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(business_context)),
  created_at        TEXT NOT NULL
);

CREATE TABLE dim_customer (
  customer_id       TEXT PRIMARY KEY,
  merchant_id       TEXT NOT NULL REFERENCES dim_merchant(merchant_id),
  source            TEXT NOT NULL,                -- e.g. 'momo_synthetic'
  customer_token    TEXT NOT NULL,                -- pseudonymous payer token, never PII
  display_alias     TEXT NOT NULL,                -- e.g. 'Khách #7F3A'
  first_seen_at     TEXT NOT NULL,
  UNIQUE (merchant_id, source, customer_token),
  UNIQUE (merchant_id, customer_id)
);

CREATE TABLE fact_payment_transaction (
  transaction_id         TEXT PRIMARY KEY,
  merchant_id            TEXT NOT NULL REFERENCES dim_merchant(merchant_id),
  source                 TEXT NOT NULL,
  source_transaction_id  TEXT NOT NULL,
  customer_id            TEXT,                    -- NULL = anonymous payer
  transaction_at         TEXT NOT NULL,           -- ISO-8601 UTC
  amount_vnd             INTEGER NOT NULL CHECK (amount_vnd > 0),
  currency               TEXT NOT NULL DEFAULT 'VND' CHECK (currency = 'VND'),
  status                 TEXT NOT NULL DEFAULT 'success' CHECK (status = 'success'),
  UNIQUE (merchant_id, source, source_transaction_id),
  FOREIGN KEY (merchant_id, customer_id) REFERENCES dim_customer(merchant_id, customer_id)
);
CREATE INDEX idx_fact_merchant_time ON fact_payment_transaction (merchant_id, transaction_at);
CREATE INDEX idx_fact_merchant_customer_time ON fact_payment_transaction (merchant_id, customer_id, transaction_at);

CREATE TABLE ai_conversation (
  conversation_id   TEXT PRIMARY KEY,
  merchant_id       TEXT NOT NULL REFERENCES dim_merchant(merchant_id),
  owner_session_id  TEXT NOT NULL,                -- technical metadata: session isolation
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  UNIQUE (merchant_id, conversation_id)
);
CREATE INDEX idx_conv_owner ON ai_conversation (merchant_id, owner_session_id);

CREATE TABLE ai_message (
  message_id         TEXT PRIMARY KEY,
  conversation_id    TEXT NOT NULL,
  merchant_id        TEXT NOT NULL,
  role               TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  sequence_no        INTEGER NOT NULL CHECK (sequence_no >= 1),
  client_request_id  TEXT,                        -- set on user messages only
  content            TEXT NOT NULL,
  context_snapshot   TEXT CHECK (context_snapshot IS NULL OR json_valid(context_snapshot)),
  data_as_of         TEXT,
  created_at         TEXT NOT NULL,
  FOREIGN KEY (merchant_id, conversation_id) REFERENCES ai_conversation(merchant_id, conversation_id),
  UNIQUE (conversation_id, sequence_no),
  UNIQUE (conversation_id, client_request_id),
  CHECK (role = 'user' OR client_request_id IS NULL)
);

CREATE TABLE ai_assumption (
  assumption_id           TEXT PRIMARY KEY,
  conversation_id         TEXT NOT NULL,
  merchant_id             TEXT NOT NULL,
  scenario_id             TEXT NOT NULL,          -- server-generated scenario id (see ai_recommendation)
  origin_message_id       TEXT NOT NULL REFERENCES ai_message(message_id),
  parameter               TEXT NOT NULL,          -- e.g. 'gross_margin_rate'
  unit                    TEXT NOT NULL,          -- 'rate' | 'vnd' | 'days' | 'count' | 'customers'
  source                  TEXT NOT NULL CHECK (source IN ('observed', 'merchant_provided', 'assumed', 'derived')),
  assumed_value_json      TEXT NOT NULL CHECK (json_valid(assumed_value_json)),  -- number | string | null
  rationale               TEXT NOT NULL,
  actual_value_json       TEXT CHECK (actual_value_json IS NULL OR json_valid(actual_value_json)),
  resolved_by_message_id  TEXT REFERENCES ai_message(message_id),
  resolved_at             TEXT,
  created_at              TEXT NOT NULL,
  FOREIGN KEY (merchant_id, conversation_id) REFERENCES ai_conversation(merchant_id, conversation_id),
  UNIQUE (scenario_id, parameter)
);
CREATE INDEX idx_assumption_conv ON ai_assumption (conversation_id, resolved_at);

CREATE TABLE ai_recommendation (
  recommendation_id     TEXT PRIMARY KEY,
  conversation_id       TEXT NOT NULL,
  merchant_id           TEXT NOT NULL,
  message_id            TEXT NOT NULL REFERENCES ai_message(message_id),  -- assistant message
  scenario_id           TEXT UNIQUE,                                    -- NULL for non-simulation advice
  previous_scenario_id  TEXT,
  recommendation_text   TEXT NOT NULL,
  scenario_json         TEXT CHECK (scenario_json IS NULL OR json_valid(scenario_json)),   -- immutable
  evidence_json         TEXT NOT NULL CHECK (json_valid(evidence_json)),                    -- immutable
  formula_version       TEXT,
  status                TEXT NOT NULL DEFAULT 'validated' CHECK (status IN ('validated')),
  created_at            TEXT NOT NULL,
  FOREIGN KEY (merchant_id, conversation_id) REFERENCES ai_conversation(merchant_id, conversation_id)
);
CREATE INDEX idx_recommendation_conv ON ai_recommendation (conversation_id, created_at);

-- Derived physical tables (approved; do not change the 7-entity logical ERD).
CREATE TABLE agg_payment_hourly (
  merchant_id               TEXT NOT NULL REFERENCES dim_merchant(merchant_id),
  local_date                TEXT NOT NULL,        -- YYYY-MM-DD in merchant timezone
  local_hour                INTEGER NOT NULL CHECK (local_hour BETWEEN 0 AND 23),
  payment_value             INTEGER NOT NULL CHECK (payment_value >= 0),
  transaction_count         INTEGER NOT NULL CHECK (transaction_count >= 0),
  identified_count          INTEGER NOT NULL CHECK (identified_count >= 0),
  identified_payment_value  INTEGER NOT NULL CHECK (identified_payment_value >= 0),
  data_as_of                TEXT NOT NULL,
  artifact_version          TEXT NOT NULL,
  PRIMARY KEY (merchant_id, local_date, local_hour)
);
CREATE INDEX idx_hourly_version ON agg_payment_hourly (merchant_id, artifact_version, local_date);

CREATE TABLE agg_customer_stats (
  merchant_id            TEXT NOT NULL,
  customer_id            TEXT NOT NULL,
  first_payment_at       TEXT NOT NULL,
  last_payment_at        TEXT NOT NULL,
  payment_days           INTEGER NOT NULL CHECK (payment_days >= 1),
  transaction_count      INTEGER NOT NULL CHECK (transaction_count >= 1),
  total_value            INTEGER NOT NULL CHECK (total_value >= 0),
  median_interval_days   REAL,
  interval_sample_count  INTEGER NOT NULL CHECK (interval_sample_count >= 0),
  data_as_of             TEXT NOT NULL,
  artifact_version       TEXT NOT NULL,
  PRIMARY KEY (merchant_id, customer_id),
  FOREIGN KEY (merchant_id, customer_id) REFERENCES dim_customer(merchant_id, customer_id)
);
