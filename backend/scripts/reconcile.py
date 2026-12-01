#!/usr/bin/env python3
"""Independently rebuild snapshot aggregates from SQL facts and verify seed output."""
from __future__ import annotations

import json
import sqlite3
import statistics
from datetime import timedelta
import sys
from collections import defaultdict
from datetime import date, datetime, timezone
from pathlib import Path


def utc(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)


def expected_from_facts(db: sqlite3.Connection, manifest: dict) -> tuple[dict, dict]:
    merchants = {r[0]: (r[1], r[2]) for r in db.execute("SELECT merchant_id, opening_hour, closing_hour FROM dim_merchant")}
    facts = db.execute("SELECT merchant_id, customer_id, transaction_at, amount_vnd FROM fact_payment_transaction").fetchall()
    buckets = defaultdict(list)
    customers = defaultdict(list)
    for merchant, customer, timestamp, amount in facts:
        local = utc(timestamp).astimezone(__import__("zoneinfo").ZoneInfo("Asia/Ho_Chi_Minh"))
        buckets[(merchant, local.date().isoformat(), local.hour)].append((amount, customer))
        if customer is not None:
            customers[(merchant, customer)].append((local, timestamp, amount))
    hourly = {}
    start = date.fromisoformat(manifest["startLocalDate"])
    end = date.fromisoformat(manifest["endLocalDateExclusive"])
    gaps = {(g["merchantId"], g["localDate"], h) for g in manifest["coverageGaps"] for h in g["hours"]}
    for merchant, (opening, closing) in merchants.items():
        first = date(2026, 10, 2) if merchant == "m_isolation" else start
        for offset in range((end - first).days):
            day = (first + timedelta(days=offset)).isoformat()
            for hour in range(opening, closing):
                key = (merchant, day, hour)
                if key in gaps:
                    continue
                rows = buckets.get(key, [])
                identified = [r for r in rows if r[1] is not None]
                hourly[key] = (sum(r[0] for r in rows), len(rows), len(identified), sum(r[0] for r in identified))
    stats = {}
    for key, rows in customers.items():
        days = sorted({r[0].date() for r in rows})
        gaps = [(b - a).days for a, b in zip(days, days[1:])]
        stats[key] = (min(r[1] for r in rows), max(r[1] for r in rows), len(days), len(rows), sum(r[2] for r in rows), float(statistics.median(gaps)) if gaps else None, len(gaps))
    return hourly, stats


def reconcile(seed_path: Path, migration_path: Path) -> list[str]:
    root = migration_path.parent.parent
    manifest = json.loads((root / "data" / "snapshot.manifest.json").read_text(encoding="utf-8"))
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript(migration_path.read_text(encoding="utf-8"))
    db.executescript(seed_path.read_text(encoding="utf-8"))
    errors = []
    actual_hours, actual_stats = expected_from_facts(db, manifest)
    stored_hours = {}
    for row in db.execute("SELECT merchant_id, local_date, local_hour, payment_value, transaction_count, identified_count, identified_payment_value FROM agg_payment_hourly"):
        key = tuple(row[:3])
        stored_hours[key] = tuple(row[3:])
    if stored_hours != actual_hours:
        for key in sorted(set(stored_hours) | set(actual_hours)):
            if stored_hours.get(key) != actual_hours.get(key):
                errors.append(f"hourly {key}: stored={stored_hours.get(key)} recomputed={actual_hours.get(key)}")
    stored_stats = {}
    for row in db.execute("SELECT merchant_id, customer_id, first_payment_at, last_payment_at, payment_days, transaction_count, total_value, median_interval_days, interval_sample_count FROM agg_customer_stats"):
        stored_stats[tuple(row[:2])] = tuple(row[2:])
    for key in sorted(set(stored_stats) | set(actual_stats)):
        got, want = stored_stats.get(key), actual_stats.get(key)
        if got is None or want is None or got[:5] != want[:5] or got[6] != want[6] or ((got[5] is None) != (want[5] is None)) or (got[5] is not None and abs(got[5] - want[5]) > 1e-9):
            errors.append(f"customer {key}: stored={got} recomputed={want}")
    for merchant, day, hour, asof, version in db.execute("SELECT merchant_id, local_date, local_hour, data_as_of, artifact_version FROM agg_payment_hourly"):
        opening, closing = db.execute("SELECT opening_hour, closing_hour FROM dim_merchant WHERE merchant_id=?", (merchant,)).fetchone()
        if not opening <= hour < closing:
            errors.append(f"hour outside opening range: {merchant}/{day}/{hour}")
        if asof != manifest["dataAsOf"] or version != manifest["artifactVersion"]:
            errors.append(f"snapshot metadata mismatch: {merchant}/{day}/{hour}")
    for gap in manifest["coverageGaps"]:
        for hour in gap["hours"]:
            key = (gap["merchantId"], gap["localDate"], hour)
            if key in stored_hours:
                errors.append(f"coverage gap unexpectedly present: {key}")
    cross = db.execute("SELECT customer_id, COUNT(DISTINCT merchant_id) FROM dim_customer GROUP BY customer_id HAVING COUNT(DISTINCT merchant_id)>1").fetchall()
    if cross:
        errors.append(f"customer IDs cross merchant boundaries: {cross}")
    fact_cross = db.execute("SELECT f.customer_id FROM fact_payment_transaction f JOIN dim_customer c ON c.customer_id=f.customer_id WHERE f.merchant_id<>c.merchant_id").fetchall()
    if fact_cross:
        errors.append(f"fact customer merchant mismatch: {fact_cross[:5]}")
    for merchant, total, count, identified in db.execute("SELECT merchant_id, SUM(amount_vnd), COUNT(*), SUM(customer_id IS NOT NULL) FROM fact_payment_transaction GROUP BY merchant_id"):
        agg = db.execute("SELECT SUM(payment_value), SUM(transaction_count), SUM(identified_count) FROM agg_payment_hourly WHERE merchant_id=?", (merchant,)).fetchone()
        if agg != (total, count, identified):
            errors.append(f"whole-merchant totals {merchant}: hourly={agg}, facts={(total, count, identified)}")
    return errors


def main() -> int:
    if len(sys.argv) != 3:
        print("Usage: python scripts/reconcile.py <seed.sql> <migration.sql>", file=sys.stderr)
        return 2
    errors = reconcile(Path(sys.argv[1]), Path(sys.argv[2]))
    if errors:
        print("Reconciliation failed:")
        print("\n".join(f"- {error}" for error in errors[:100]))
        if len(errors) > 100:
            print(f"... and {len(errors) - 100} more mismatches")
        return 1
    print("Reconciliation passed: hourly and customer aggregates match fact rows.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
