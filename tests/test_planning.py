import numpy as np
import json
from pathlib import Path
from src.tables import data, plans, warehouse
from src.plan import solve, base, start, capacity, rates, scenario
from src.build import read_sales, draws
from src.forecast import predict


def test_audit():
    assert read_sales().sum() == 1529200


def test_no_lookahead():
    for x, s in zip(read_sales().T, data["series"]):
        assert predict(x[:36])[:, 0].tolist() == [r[12] for r in s["pred"]]
        assert np.argmin(np.array(s["scores"][0][0])[:, 0]) == s["winner"]


def test_grid():
    assert (
        len(set((p["shock"], p["change"], p["buffer"]) for p in plans))
        == len(plans)
        == 120
    )
    for p, e in zip(plans, json.loads(Path("data/exposure.json").read_text())):
        a, d = capacity(p["change"])
        r, f = np.array(p["regular"]), np.array(p["flex"])
        assert np.all(r <= d) and np.all((f / rates).sum(1) <= a + 1e-5)
        assert np.array_equal(
            start + (r + f - p["demand"]).cumsum(0), np.array(p["stock"]) - p["late"]
        )
        assert (
            np.max(p["stock"]) <= 6000
            and np.min([p["stock"], p["late"], p["flex"], p["regular"]]) >= 0
        )
        assert np.all(np.array(p["late"]) * p["stock"] == 0)
        assert p["gap"] <= 0.000101
        assert abs(np.dot(e, [100, 1800, 300, 12000, 30]) - p["cost"]) <= 0.51
        assert 0 <= p["fill"] <= 100 and 0 <= p["risk"] <= 100 and p["tail"] >= p["p95"]


def test_zero():
    p = solve(base * 0)
    assert not np.any(p["regular"]) and not np.any(p["flex"])
    assert np.array_equal(p["stock"], np.tile(start, (3, 1)))


def test_reproducible():
    p = next(x for x in plans if x["shock"] == x["change"] == 0 and x["buffer"] == 15)
    assert scenario(0, 0, 15, draws(data["errors"])) == p


def test_shortage():
    assert scenario(40, -30, 0, draws(data["errors"], 1000))["risk"] == 100


def test_sql():
    with warehouse() as db:
        assert db.sql("select count(*) from demand").fetchall()[0][0] == 144
        assert db.sql("select count(*) from forecast_accuracy").fetchall()[0][0] == 21
        assert (
            db.sql("select sum(pallets_to_make) from material_needs").fetchall()[0][0]
            == int(base.sum()) - int(start.sum()) + 2326 + 1919 + 1392
        )
        assert (
            db.sql("select count(*) from policy_ranking where cost_rank=1").fetchall()[
                0
            ][0]
            >= 30
        )


def test_api():
    from fastapi.testclient import TestClient
    from src.api import app

    c = TestClient(app)
    assert c.get("/api/plan?reserve=90").status_code == 422
    assert c.get("/api/plan?reserve=15").json()["cost"] == 6753144
    assert c.get("/").status_code == 200


def test_book():
    import openpyxl

    w = openpyxl.load_workbook(
        "reports/Cevital_Inventory_Planning.xlsx", data_only=True
    )
    assert len(w.worksheets) == 10
    for i, p in enumerate(plans, 5):
        assert w["Scénarios"][f"L{i}"].value == p["cost"]
