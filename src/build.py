from .forecast import evaluate, names
from .plan import scenario, replay, prod
import pandas as pd
import numpy as np
import json
from itertools import product
from pathlib import Path


def read_sales():
    s = pd.read_csv("data/sales.csv", parse_dates=["month"])
    x = s.pivot(index="month", columns="product", values="pallets")
    assert x.index.equals(pd.date_range("2014-01-01", periods=48, freq="MS"))
    assert list(x.columns) == list(prod.index) and (x >= 0).all().all()
    audit = pd.read_csv("data/audit.csv")
    assert len(audit) == 12 and not audit.duplicated(["product", "year"]).any()
    for row in audit.itertuples():
        assert (
            x.loc[str(row.year), row.product].sum() == row.recalculated == row.printed
        )
    return x.values


def run():
    x = read_sales()
    series = [evaluate(v) for v in x.T]
    p = np.array([s["pred"][s["winner"]] for s in series]).T
    rel = (x[24:] - p) / p
    # Center each product. Sample entire monthly vectors together.
    errors = rel - rel.mean(0)
    return dict(
        models=names,
        products=prod.reset_index().to_dict("records"),
        series=series,
        errors=errors.round(8).tolist(),
        replay=replay(x[36:], p[12:]),
    )


def draws(errors, n=10000, seed=42):
    return np.random.default_rng(seed).choice(np.array(errors), size=(n, 3), axis=0)


if __name__ == "__main__":
    data = run()
    Path("data/model.json").write_text(json.dumps(data))
    errors = draws(data["errors"])
    data["plans"] = [
        scenario(*args, errors)
        for args in product(
            [-10, 0, 10, 20, 30, 40], [-30, -20, -10, 0, 10], [0, 5, 10, 15]
        )
    ]
    Path("data/results.json").write_text(json.dumps(data, separators=(",", ":")))
    print([names[s["winner"]] for s in data["series"]])
    print(
        [
            (s["buffer"], s["cost"], s["fill"], s["risk"])
            for s in data["plans"]
            if s["shock"] == s["change"] == 0
        ]
    )
