import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "scripts"
DATA = ROOT / "data"
SEED = SCRIPTS / "seed.py"
SEED_SQL = DATA / "seed.sql"
MANIFEST = DATA / "snapshot.manifest.json"
FIXTURES = DATA / "expected_fixtures.json"


class SnapshotTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable, str(SEED)], cwd=ROOT, check=True, capture_output=True, text=True)
        cls.seed_bytes = SEED_SQL.read_bytes()
        cls.fixtures = json.loads(FIXTURES.read_text(encoding="utf-8"))
        cls.manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))

    def test_generator_is_byte_deterministic(self):
        fixture_bytes = FIXTURES.read_bytes()
        subprocess.run([sys.executable, str(SEED)], cwd=ROOT, check=True, capture_output=True, text=True)
        self.assertEqual(self.seed_bytes, SEED_SQL.read_bytes())
        self.assertEqual(fixture_bytes, FIXTURES.read_bytes())

    def test_reconciliation_passes(self):
        result = subprocess.run([sys.executable, str(SCRIPTS / "reconcile.py"), str(SEED_SQL), str(ROOT / "migrations" / "0001_init.sql")], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_volume_and_secondary_isolation(self):
        totals = self.fixtures["totals"]
        self.assertGreaterEqual(totals["m_annhien"]["transaction_count"], 12000)
        self.assertLessEqual(totals["m_annhien"]["transaction_count"], 18000)
        self.assertGreaterEqual(totals["m_isolation"]["transaction_count"], 950)
        self.assertLessEqual(totals["m_isolation"]["transaction_count"], 1050)
        self.assertEqual(len(self.fixtures["atRisk"]["ratio_2_customer_ids"]), 4)

    def test_overdue_cohort_and_exact_boundary(self):
        import sqlite3
        from datetime import date
        db = sqlite3.connect(":memory:")
        db.executescript((ROOT / "migrations" / "0001_init.sql").read_text(encoding="utf-8"))
        db.executescript(SEED_SQL.read_text(encoding="utf-8"))
        risk = self.fixtures["atRisk"]
        self.assertGreaterEqual(risk["at_risk_count"], 35)
        self.assertLessEqual(risk["at_risk_count"], 60)
        self.assertGreaterEqual(len(risk["ratio_2_customer_ids"]), 3)
        exact_ids = set(risk["ratio_2_customer_ids"])
        self.assertEqual(len(exact_ids), 4)
        flagged, boundary = set(), set()
        for cid, last_at, med in db.execute("SELECT customer_id,last_payment_at,median_interval_days FROM agg_customer_stats WHERE merchant_id='m_annhien' AND payment_days>=3 AND interval_sample_count>=2 AND median_interval_days>0"):
            recency = (date(2026, 11, 30) - date.fromisoformat(last_at[:10])).days
            ratio = recency / med
            if ratio > 2:
                flagged.add(cid)
            if abs(ratio - 2) < 1e-9:
                boundary.add(cid)
        self.assertEqual(boundary, exact_ids)
        self.assertTrue(flagged.isdisjoint(exact_ids))
        self.assertEqual(len(flagged), risk["at_risk_count"])

    def test_planted_anomalies_and_coverage(self):
        import sqlite3
        import statistics
        anomalies = self.fixtures["anomalies"]
        self.assertEqual([a["expectedDirection"] for a in anomalies], ["down", "up"])
        db = sqlite3.connect(":memory:")
        db.executescript((ROOT / "migrations" / "0001_init.sql").read_text(encoding="utf-8"))
        db.executescript(SEED_SQL.read_text(encoding="utf-8"))
        daily = dict(db.execute("SELECT date(datetime(transaction_at,'+7 hours')),SUM(amount_vnd) FROM fact_payment_transaction WHERE merchant_id='m_annhien' GROUP BY 1"))
        def weekday_median(target):
            from datetime import date
            target_date = date.fromisoformat(target)
            vals = [value for day, value in daily.items() if date.fromisoformat(day).weekday() == target_date.weekday() and day != target]
            return statistics.median(vals)
        self.assertLess(daily["2026-11-29"], weekday_median("2026-11-29") * .65)
        self.assertGreater(daily["2026-11-14"], weekday_median("2026-11-14") * 1.65)
        self.assertEqual(self.manifest["coverageGaps"], [{"merchantId": "m_annhien", "localDate": "2026-09-10", "hours": [11, 12, 13], "reason": "synthetic ingestion gap"}])
        sql_text = SEED_SQL.read_text(encoding="utf-8")
        self.assertNotIn("('m_annhien','2026-09-10',11,", sql_text)
        self.assertNotIn("('m_annhien','2026-09-10',12,", sql_text)
        self.assertNotIn("('m_annhien','2026-09-10',13,", sql_text)

    def test_business_quality_anomaly_bounds_and_anonymous_rates(self):
        import sqlite3
        import statistics
        from datetime import date, timedelta
        db = sqlite3.connect(":memory:")
        db.executescript((ROOT / "migrations" / "0001_init.sql").read_text(encoding="utf-8"))
        db.executescript(SEED_SQL.read_text(encoding="utf-8"))
        daily = dict(db.execute("SELECT local_date,SUM(payment_value) FROM agg_payment_hourly WHERE merchant_id='m_annhien' GROUP BY local_date"))
        def prior_dates(target, n=8):
            d = date.fromisoformat(target)
            candidates = []
            while d > date(2026, 6, 4) and len(candidates) < n:
                d -= timedelta(days=7)
                candidates.append(d.isoformat())
            return [day for day in candidates if day in daily and day != "2026-09-10"]
        def zscore(value, sample):
            med = statistics.median(sample)
            mad = statistics.median(abs(x - med) for x in sample)
            return 0 if mad == 0 and value == med else (float("inf") if mad == 0 else .6745 * (value - med) / mad)
        scores = {}
        for day, value in daily.items():
            refs = prior_dates(day)
            if len(refs) >= 6:
                scores[day] = zscore(value, [daily[x] for x in refs])
        flagged = {day for day, z in scores.items() if abs(z) >= 3.5}
        self.assertEqual(flagged, {"2026-11-29", "2026-11-14"})
        planted = {"2026-11-29", "2026-11-14"}
        lookback_scores = {}
        for day, value in daily.items():
            if not "2026-10-05" <= day <= "2026-11-30":
                continue
            for weeks in range(4, 13):
                refs = prior_dates(day, weeks)
                if len(refs) >= 6:
                    lookback_scores[(day, weeks)] = zscore(value, [daily[x] for x in refs])
        extra_flags = {(day, weeks) for (day, weeks), z in lookback_scores.items() if abs(z) >= 3.5 and day not in planted}
        self.assertEqual(extra_flags, set())
        self.assertLessEqual(scores["2026-11-29"], -4.5)
        self.assertGreaterEqual(scores["2026-11-14"], 4.5)
        self.assertLessEqual(scores["2026-11-14"], 15)
        self.assertLess(abs(scores["2026-11-30"]), 2)
        risk = self.fixtures["atRisk"]
        customer_count = db.execute("SELECT COUNT(*) FROM dim_customer WHERE merchant_id='m_annhien'").fetchone()[0]
        sparse = db.execute("SELECT COUNT(*) FROM agg_customer_stats WHERE merchant_id='m_annhien' AND payment_days<=2").fetchone()[0]
        self.assertLess(risk["eligible_count"], customer_count)
        self.assertGreaterEqual(sparse / customer_count, .25)
        for merchant in ("m_annhien", "m_isolation"):
            total, anon = db.execute("SELECT COUNT(*),SUM(customer_id IS NULL) FROM fact_payment_transaction WHERE merchant_id=?", (merchant,)).fetchone()
            self.assertGreaterEqual(anon / total, .25)
            self.assertLessEqual(anon / total, .35)
        target = "2026-11-29"
        base = prior_dates(target)
        day_rows = dict(db.execute("SELECT local_hour,payment_value FROM agg_payment_hourly WHERE merchant_id='m_annhien' AND local_date=?", (target,)))
        total_baseline = statistics.median([daily[d] for d in base])
        total_drop = total_baseline - daily[target]
        evening_drop = sum(statistics.median([db.execute("SELECT payment_value FROM agg_payment_hourly WHERE merchant_id='m_annhien' AND local_date=? AND local_hour=?", (d,h)).fetchone()[0] for d in base]) - day_rows[h] for h in range(15,19))
        self.assertGreaterEqual(evening_drop / total_drop, .60)

    def test_zero_value_observed_hour_exists(self):
        import sqlite3
        db = sqlite3.connect(":memory:")
        db.executescript((ROOT / "migrations" / "0001_init.sql").read_text(encoding="utf-8"))
        db.executescript(SEED_SQL.read_text(encoding="utf-8"))
        count = db.execute("SELECT COUNT(*) FROM agg_payment_hourly WHERE transaction_count=0 AND payment_value=0").fetchone()[0]
        self.assertGreater(count, 0)


if __name__ == "__main__":
    unittest.main()
