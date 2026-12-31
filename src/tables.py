import json
from pathlib import Path
import pandas as pd
import duckdb

data = json.loads(Path("data/results.json").read_text())
plans = data["plans"]
default = next(p for p in plans if (p["shock"], p["change"], p["buffer"]) == (0, 0, 15))
names = [p["product"] for p in data["products"]]


def tables():
    sales = pd.read_csv("data/sales.csv", parse_dates=["month"])
    products = pd.read_csv("data/products.csv")
    scenarios = pd.DataFrame(plans)[
        [
            "shock",
            "change",
            "buffer",
            "cost",
            "fill",
            "risk",
            "overflow",
            "p95",
            "tail",
            "meanStock",
        ]
    ]
    production = pd.DataFrame(
        [
            [
                f"2018-0{m + 5}-01",
                name,
                *[
                    default[z][m][i]
                    for z in ["demand", "regular", "flex", "stock", "late"]
                ],
            ]
            for m in range(3)
            for i, name in enumerate(names)
        ],
        columns=["month", "product", "orders", "regular", "flex", "stock", "late"],
    )
    forecasts = pd.DataFrame(
        [
            [
                f"2017-{m + 1:02d}-01",
                names[j],
                name,
                s["y"][36 + m],
                s["pred"][k][m + 12],
            ]
            for j, s in enumerate(data["series"])
            for k, name in enumerate(data["models"])
            for m in range(12)
        ],
        columns=["month", "product", "model", "observed", "predicted"],
    )
    return dict(
        sales=sales,
        products=products,
        scenarios=scenarios,
        production=production,
        forecasts=forecasts,
    )


def warehouse(path=":memory:"):
    db = duckdb.connect(path)
    for name, df in tables().items():
        db.register("incoming", df)
        db.execute("create or replace table " + name + " as select * from incoming")
    db.execute(Path("sql/analytics.sql").read_text())
    return db


if __name__ == "__main__":
    with warehouse("atelier.duckdb") as db:
        for v in [
            "scenarios",
            "production",
            "forecasts",
            "variability",
            "forecast_accuracy",
            "material_needs",
            "policy_ranking",
            "demand",
        ]:
            db.sql("select * from " + v + " order by 1,2,3").df().to_csv(
                "data/" + v + ".csv", index=False, float_format="%.6f"
            )
