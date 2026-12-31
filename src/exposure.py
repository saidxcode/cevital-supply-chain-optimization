"""Expected pallet-month exposures for fast repricing without changing decisions."""

import numpy as np
from .tables import data
from .build import draws
from .plan import start, LIMIT
import json
from pathlib import Path


def exposures(p, errors):
    sales = np.rint(np.array(p["demand"]) * (1 + errors)).clip(0)
    flex = np.array(p["flex"])
    net = start + (flex + p["regular"] - sales).cumsum(axis=1)
    return [
        float(z.sum((1, 2)).mean())
        for z in [net.clip(0), (-net).clip(0), (net - LIMIT).clip(0)]
    ] + [int((flex > 0).sum()), int(flex.sum())]


if __name__ == "__main__":
    e = draws(data["errors"])
    Path("data/exposure.json").write_text(
        json.dumps([exposures(p, e) for p in data["plans"]])
    )
