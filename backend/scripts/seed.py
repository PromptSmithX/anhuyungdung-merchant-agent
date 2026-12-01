#!/usr/bin/env python3
"""Deterministic offline synthetic snapshot generator (Python stdlib only)."""
from __future__ import annotations

import hashlib
import json
import math
import random
import sqlite3
import statistics
from collections import defaultdict
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SEED = 20261201
TZ = ZoneInfo("Asia/Ho_Chi_Minh")
UTC = timezone.utc
AS_OF = "2026-11-30T17:00:00Z"
VERSION = "snap-2026-11-30-v1"
START, END = date(2026, 6, 4), date(2026, 12, 1)


def iso_utc(value: datetime) -> str:
    return value.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def sql(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, (int, float)):
        return repr(value)
    return "'" + str(value).replace("'", "''") + "'"


def chunks_insert(table: str, columns: list[str], rows: list[tuple]) -> list[str]:
    lines = []
    for offset in range(0, len(rows), 200):
        batch = rows[offset:offset + 200]
        if batch:
            values = ",\n".join("(" + ",".join(sql(v) for v in row) + ")" for row in batch)
            lines.append(f"INSERT INTO {table} ({','.join(columns)}) VALUES\n{values};")
    return lines


def median_days(gaps: list[int]) -> float | None:
    return float(statistics.median(gaps)) if gaps else None


def customer_rows(transactions: list[dict]) -> dict[tuple[str, str], list[dict]]:
    groups: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for tx in transactions:
        if tx["customer_id"]:
            groups[(tx["merchant_id"], tx["customer_id"])].append(tx)
    return groups


def generate() -> None:
    rng = random.Random(SEED)
    manifest_path = DATA / "snapshot.manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    gaps_cfg = [{"merchantId": "m_annhien", "localDate": "2026-09-10", "hours": [11, 12, 13], "reason": "synthetic ingestion gap"}]
    manifest["coverageGaps"] = gaps_cfg
    gap_hours = {date.fromisoformat(g["localDate"]): set(g["hours"]) for g in gaps_cfg}

    merchants = [
        ("m_annhien", "Tiệm Bánh An Nhiên", "bakery", "Asia/Ho_Chi_Minh", 6, 21,
         json.dumps({"products": "bánh mì, bánh ngọt, bánh sinh nhật", "channel": "MoMo QR tại quầy"}, ensure_ascii=False, separators=(",", ":")), AS_OF),
        ("m_isolation", "Quán Cà Phê Thử Nghiệm", "cafe", "Asia/Ho_Chi_Minh", 7, 19,
         json.dumps({"products": "cà phê", "channel": "MoMo QR tại quầy"}, ensure_ascii=False, separators=(",", ":")), AS_OF),
    ]
    customers: list[tuple] = []
    cust_data: dict[str, dict] = {}
    for merchant, count in (("m_annhien", 620), ("m_isolation", 40)):
        for i in range(count):
            token = hashlib.sha256(f"{SEED}:{merchant}:{i}".encode()).hexdigest()[:32]
            cid = f"c_{hashlib.sha256((merchant + token).encode()).hexdigest()[:8]}"
            cust_data[cid] = {"merchant": merchant, "token": token, "idx": i}
            customers.append((cid, merchant, "momo_synthetic", token, f"Khách #{token[:2].upper()}{token[2:4].upper()}", AS_OF))

    transactions: list[dict] = []
    tx_counter = defaultdict(int)

    def add_tx(merchant: str, local_dt: datetime, amount: int, customer_id: str | None) -> None:
        tx_counter[merchant] += 1
        n = tx_counter[merchant]
        utc_dt = local_dt.replace(tzinfo=TZ).astimezone(UTC)
        transactions.append({"transaction_id": f"t_{merchant}_{n:06d}", "merchant_id": merchant,
                             "source": "momo_synthetic", "source_transaction_id": f"mm_{merchant}_{n:06d}",
                             "customer_id": customer_id, "transaction_at": iso_utc(utc_dt),
                             "amount_vnd": amount, "local_date": local_dt.date(), "local_hour": local_dt.hour})

    # Construct recurring schedules for 52 customers to guarantee a realistic overdue cohort.
    ann_ids = [cid for cid, d in cust_data.items() if d["merchant"] == "m_annhien"]
    overdue_ids = ann_ids[:48]
    exact_ids = ann_ids[48:52]
    occasional_ids = set(ann_ids[52:232])
    for j, cid in enumerate(overdue_ids + exact_ids):
        cycle = (j % 4) + 2
        last_days_ago = cycle * 3 if j < 48 else cycle * 2
        last_day = date(2026, 11, 30) - timedelta(days=last_days_ago)
        day = last_day - timedelta(days=cycle * 15)
        while day >= START:
            hour = rng.choice([7, 8, 16, 17, 18])
            add_tx("m_annhien", datetime.combine(day, time(hour, rng.randrange(60))), rng.choice([20000, 30000, 45000, 60000]), cid)
            day -= timedelta(days=cycle)
        # Pin the final observed date so its recency to median-cycle ratio is exact.
        add_tx("m_annhien", datetime.combine(last_day, time(17, j % 60)), 30000, cid)

    # The remaining transactions follow the hour, weekday and seasonal profiles.
    remaining = 15000 - len(transactions)
    day_list = [START + timedelta(days=i) for i in range((END - START).days)]
    hour_weights = {6: 5, 7: 9, 8: 8, 9: 3, 10: 3, 11: 3, 12: 2, 13: .3, 14: .6, 15: 10, 16: 16, 17: 18, 18: 16, 19: 10, 20: 2}
    weights = [hour_weights[h] for h in range(6, 21)]
    def normal_day(day: date) -> None:
        weekend = day.weekday() >= 5
        trend = 1 + (day - START).days / 900
        expected = remaining / 180 * trend * (1.28 if weekend else .89)
        count = max(5, int(rng.gauss(expected, expected * .09)))
        for _ in range(count):
            hour = rng.choices(range(6, 21), weights=weights, k=1)[0]
            if hour in gap_hours.get(day, set()):
                continue
            local = datetime.combine(day, time(hour, rng.randrange(60), rng.randrange(60)))
            birthday = rng.random() < (.085 if weekend and 14 <= hour <= 18 else .025)
            amount = (rng.randrange(250, 801) * 1000 if birthday else rng.randrange(15, 121) * 1000)
            # About 35% anonymous. Repeat weighting creates loyalty and occasional customers.
            if rng.random() < .35:
                cid = None
            elif rng.random() < .24:
                cid = rng.choice(sorted(occasional_ids))
            else:
                cid = rng.choice(ann_ids[232:])
            add_tx("m_annhien", local, amount, cid)
    for day in day_list:
        normal_day(day)

    # Replace the overall level with a deterministic target by adding normal background events.
    while len([x for x in transactions if x["merchant_id"] == "m_annhien"]) < 14500:
        day = rng.choice(day_list)
        hour = rng.choices(range(6, 21), weights=weights, k=1)[0]
        if hour in gap_hours.get(day, set()) or day in (date(2026, 11, 29), date(2026, 11, 14)):
            continue
        local = datetime.combine(day, time(hour, rng.randrange(60), rng.randrange(60)))
        add_tx("m_annhien", local, rng.randrange(15, 121) * 1000, None if rng.random() < .35 else rng.choice(ann_ids[52:]))

    # Keep occasional customers sparse after the background assignment above.
    # A customer gets payments on one or two deterministic dates only.
    for cid in sorted(occasional_ids):
        txs = [tx for tx in transactions if tx["merchant_id"] == "m_annhien" and tx["customer_id"] == cid]
        dates = sorted({tx["local_date"] for tx in txs})
        if not dates:
            idx = cust_data[cid]["idx"]
            day = START + timedelta(days=(idx * 7) % (END - START).days)
            add_tx("m_annhien", datetime.combine(day, time(10, idx % 60)), 30000, cid)
            dates = [day]
        allowed = set(dates[:2])
        transactions[:] = [tx for tx in transactions if tx["customer_id"] != cid or tx["merchant_id"] != "m_annhien" or tx["local_date"] in allowed]

    # Keep the remaining regular customers recently active, spread over the
    # final observed week so no synthetic visit burst lands on the reference day.
    for idx, cid in enumerate(ann_ids[232:]):
        latest = date(2026, 11, 26 + (idx % 4))
        for offset, day in enumerate((latest - timedelta(days=3), latest)):
            add_tx("m_annhien", datetime.combine(day, time(10 + offset, (idx * 7 + offset) % 60)), 30000, cid)

    # Ordinary day totals follow a smooth weekday/trend profile. This removes
    # accidental day-level outliers while keeping the generated hour profile.
    for day in day_list:
        if day in (date(2026, 11, 29), date(2026, 11, 14)):
            continue
        rows = [tx for tx in transactions if tx["merchant_id"] == "m_annhien" and tx["local_date"] == day]
        if not rows:
            continue
        weekday_factor = 1.28 if day.weekday() >= 5 else .89
        trend = 1 + (day - START).days / 900
        # Stable low-amplitude deterministic variation, never an event day.
        week_phase = ((day - START).days // 7) % 8
        variation = 1 + .08 * math.sin(2 * math.pi * week_phase / 8)
        target_value = int(7_800_000 * weekday_factor * trend * variation / 1000) * 1000
        current_value = sum(tx["amount_vnd"] for tx in rows)
        factor = target_value / current_value
        for tx in rows:
            tx["amount_vnd"] = max(15000, int(round(tx["amount_vnd"] * factor / 1000)) * 1000)

    # Two planted anomaly days, with changes concentrated in the stated hours.
    for day, hour_range, target in ((date(2026, 11, 29), range(15, 20), 0.55), (date(2026, 11, 14), range(14, 19), 1.8)):
        normal = [x for x in transactions if x["merchant_id"] == "m_annhien" and x["local_date"] == day]
        if target < 1:
            # The drop is concentrated in the evening: retain very little evening value.
            evening = [tx for tx in normal if tx["local_hour"] in hour_range]
            retained = set(id(tx) for tx in rng.sample(evening, max(1, len(evening) // 5))) if evening else set()
            transactions[:] = [tx for tx in transactions if tx not in evening or id(tx) in retained]
            normal = [x for x in transactions if x["merchant_id"] == "m_annhien" and x["local_date"] == day]
        for tx in normal:
            if tx["local_hour"] in hour_range:
                tx["amount_vnd"] = max(1000, int(tx["amount_vnd"] * (0.01 if target < 1 else target) / 1000) * 1000)
        if target > 1:
            for _ in range(10):
                add_tx("m_annhien", datetime.combine(day, time(rng.choice(list(hour_range)), rng.randrange(60))), rng.randrange(300, 701) * 1000, rng.choice(ann_ids[52:]))
        else:
            for tx in normal:
                if tx["local_hour"] in hour_range and tx["amount_vnd"] >= 250000:
                    tx["amount_vnd"] = 70000

    # Secondary merchant: exactly 60 observed dates, about 1,000 payments, separate identities.
    iso_start = date(2026, 10, 2)
    iso_ids = [cid for cid, d in cust_data.items() if d["merchant"] == "m_isolation"]
    for offset in range(60):
        day = iso_start + timedelta(days=offset)
        n = 16 if offset < 40 else 17
        for _ in range(n):
            h = rng.choices(range(7, 19), weights=[1, 3, 5, 5, 4, 3, 3, 4, 5, 4, 2, 1], k=1)[0]
            customer = None if rng.random() < .30 else rng.choice(iso_ids)
            add_tx("m_isolation", datetime.combine(day, time(h, rng.randrange(60))), rng.randrange(20, 101) * 1000, customer)

    transactions.sort(key=lambda tx: (tx["merchant_id"], tx["transaction_at"], tx["transaction_id"]))
    tx_rows = [(x["transaction_id"], x["merchant_id"], x["source"], x["source_transaction_id"], x["customer_id"], x["transaction_at"], x["amount_vnd"], "VND", "success") for x in transactions]
    by_hour: dict[tuple[str, date, int], list[dict]] = defaultdict(list)
    for tx in transactions:
        by_hour[(tx["merchant_id"], tx["local_date"], tx["local_hour"])].append(tx)
    hourly_rows = []
    for merchant, first, last, opening, closing in (("m_annhien", START, END, 6, 21), ("m_isolation", iso_start, END, 7, 19)):
        for offset in range((last - first).days):
            day = first + timedelta(days=offset)
            for hour in range(opening, closing):
                if hour in gap_hours.get(day, set()):
                    continue
                bucket = by_hour[(merchant, day, hour)]
                identified = [x for x in bucket if x["customer_id"]]
                hourly_rows.append((merchant, day.isoformat(), hour, sum(x["amount_vnd"] for x in bucket), len(bucket), len(identified), sum(x["amount_vnd"] for x in identified), AS_OF, VERSION))

    cust_groups = customer_rows(transactions)
    stats_rows = []
    for (merchant, cid), group in sorted(cust_groups.items()):
        dates = sorted({x["local_date"] for x in group})
        intervals = [(b - a).days for a, b in zip(dates, dates[1:])]
        stats_rows.append((merchant, cid, min(x["transaction_at"] for x in group), max(x["transaction_at"] for x in group), len(dates), len(group), sum(x["amount_vnd"] for x in group), median_days(intervals), len(intervals), AS_OF, VERSION))

    statements = []
    statements += chunks_insert("dim_merchant", ["merchant_id", "display_name", "category", "timezone", "opening_hour", "closing_hour", "business_context", "created_at"], merchants)
    statements += chunks_insert("dim_customer", ["customer_id", "merchant_id", "source", "customer_token", "display_alias", "first_seen_at"], sorted(customers, key=lambda x: x[0]))
    statements += chunks_insert("fact_payment_transaction", ["transaction_id", "merchant_id", "source", "source_transaction_id", "customer_id", "transaction_at", "amount_vnd", "currency", "status"], tx_rows)
    statements += chunks_insert("agg_payment_hourly", ["merchant_id", "local_date", "local_hour", "payment_value", "transaction_count", "identified_count", "identified_payment_value", "data_as_of", "artifact_version"], hourly_rows)
    statements += chunks_insert("agg_customer_stats", ["merchant_id", "customer_id", "first_payment_at", "last_payment_at", "payment_days", "transaction_count", "total_value", "median_interval_days", "interval_sample_count", "data_as_of", "artifact_version"], stats_rows)
    (DATA / "seed.sql").write_text("\n\n".join(statements) + "\n", encoding="utf-8", newline="\n")
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    fixtures = make_fixtures(transactions, cust_groups)
    (DATA / "expected_fixtures.json").write_text(json.dumps(fixtures, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")
    print(f"Generated {len(transactions):,} payments; {len(hourly_rows):,} hourly rows; {len(stats_rows):,} customer aggregates.")


def make_fixtures(transactions: list[dict], groups: dict[tuple[str, str], list[dict]]) -> dict:
    totals = {}
    for merchant in ("m_annhien", "m_isolation"):
        rows = [t for t in transactions if t["merchant_id"] == merchant]
        totals[merchant] = {"payment_value": sum(t["amount_vnd"] for t in rows), "transaction_count": len(rows), "identified_count": sum(t["customer_id"] is not None for t in rows)}
    def period(rows: list[dict]) -> dict:
        return {"payment_value": sum(x["amount_vnd"] for x in rows), "transaction_count": len(rows)}
    dates = ["2026-11-30", "2026-11-29", "2026-11-14", "2026-11-23"]
    day_fixtures = {}
    for d in dates:
        rows = [x for x in transactions if x["merchant_id"] == "m_annhien" and x["local_date"].isoformat() == d]
        day_fixtures[d] = {**period(rows), "per_hour_value": {str(h): sum(x["amount_vnd"] for x in rows if x["local_hour"] == h) for h in range(6, 21)}}
    weeks = {}
    for monday in ("2026-11-23", "2026-11-16"):
        start = date.fromisoformat(monday)
        rows = [x for x in transactions if x["merchant_id"] == "m_annhien" and start <= x["local_date"] < start + timedelta(days=7)]
        weeks[monday] = period(rows)
    months = {}
    for month, start in (("2026-11", date(2026, 11, 1)), ("2026-10", date(2026, 10, 1))):
        end = date(2026, 12, 1) if month.endswith("11") else date(2026, 11, 1)
        months[month] = period([x for x in transactions if x["merchant_id"] == "m_annhien" and start <= x["local_date"] < end])
    eligible, at_risk, exact = [], [], []
    ref = date(2026, 11, 30)
    for (merchant, cid), rows in groups.items():
        if merchant != "m_annhien":
            continue
        days = sorted({x["local_date"] for x in rows})
        gaps = [(b - a).days for a, b in zip(days, days[1:])]
        median = median_days(gaps)
        if len(days) >= 3 and len(gaps) >= 2 and median and median > 0:
            recency = (ref - days[-1]).days
            ratio = recency / median
            eligible.append(rows)
            if abs(ratio - 2) < 1e-9:
                exact.append(cid)
            elif ratio > 2:
                at_risk.append(rows)
    all_primary = [x for x in transactions if x["merchant_id"] == "m_annhien"]
    cohort = [x for group in at_risk for x in group]
    return {"totals": totals, "days": day_fixtures, "weeks": weeks, "months": months,
            "atRisk": {"eligible_count": len(eligible), "at_risk_count": len(at_risk), "cohort_total_value": sum(x["amount_vnd"] for x in cohort), "cohort_transaction_count": len(cohort), "reference_payment_value": sum(x["amount_vnd"] for x in all_primary) / len(all_primary), "identification_coverage": sum(x["customer_id"] is not None for x in all_primary) / len(all_primary), "ratio_2_customer_ids": sorted(exact)},
            "anomalies": [{"localDate": "2026-11-29", "expectedDirection": "down"}, {"localDate": "2026-11-14", "expectedDirection": "up"}]}


if __name__ == "__main__":
    generate()
