"""Independent illustration: ordering lots of empty bottles, in pallet equivalents."""

from math import sqrt, ceil
from statistics import NormalDist
import pandas as pd
from .tables import data, names
import numpy as np


def policy(s, level=0.95, lead=1, ordering=12000, holding=100):
    # Fit on 2014-16 only, with purchasing scale fixed in advance.
    x = np.array(s["y"])
    d = x[24:36].mean()
    sigma = x[24:36].std(ddof=1)
    safety = ceil(NormalDist().inv_cdf(level) * sigma * sqrt(lead))
    point = ceil(d * lead + safety)
    lot = ceil(sqrt(2 * d * ordering / holding))
    target = ceil((lead + 1) * d + safety)
    for strategy in ["Fixed cover", "s,Q", "s,S", "R,S", "Forecast"]:
        stock = target
        arrivals = [0] * (12 + lead)
        cost = missed = orders = 0
        for m, sales in enumerate(x[36:]):
            stock += arrivals[m]
            position = stock + sum(arrivals[m + 1 :])
            if strategy == "s,Q":
                q = max(0, ceil((point + 1 - position) / lot)) * lot
            elif strategy == "s,S":
                q = max(0, target - position) if position <= point else 0
            else:
                aim = {
                    "Fixed cover": ceil((lead + 1) * d),
                    "R,S": target,
                    "Forecast": (lead + 1) * s["pred"][s["winner"]][12 + m] + safety,
                }[strategy]
                q = max(0, aim - position)
            arrivals[m + lead] = q
            orders += q > 0
            stock -= sales
            missed += min(sales, max(0, -stock))
            cost += max(stock, 0) * holding + max(-stock, 0) * 1800 + ordering * (q > 0)
        yield [
            strategy,
            lead,
            level,
            lot,
            safety,
            point,
            orders,
            cost,
            round(100 * (1 - missed / x[36:].sum()), 3),
            stock,
            sum(arrivals[12:]),
        ]


if __name__ == "__main__":
    rows = [
        [name, *r]
        for name, s in zip(names, data["series"])
        for lead in [1, 2]
        for level in [0.9, 0.95, 0.99]
        for r in policy(s, level, lead)
    ]
    pd.DataFrame(
        rows,
        columns="product policy lead_months target_cycle eoq safety reorder orders cost fill end_balance pipeline".split(),
    ).to_csv("data/purchasing.csv", index=False)
