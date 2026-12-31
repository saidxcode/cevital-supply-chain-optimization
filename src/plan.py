"""Monthly multi-line lot sizing and paired demand stress tests."""

import numpy as np
import pandas as pd
from scipy.optimize import Bounds, LinearConstraint, milp

prod = pd.read_csv("data/products.csv").set_index("product")
case = pd.read_csv("data/case.csv")
base = case[prod.index].to_numpy()
start = prod.start.to_numpy()
rates = prod.sipa.to_numpy()
ded = prod.dedicated_rate.to_numpy()
# Monetary assumptions per pallet-month or activation, in DZD.
HOLD, LATE, SETUP, FLEX = 100, 1800, 12000, 30
LIMIT = 6000


def capacity(change, months=3):
    return np.floor((case.sipa_hours.values[:months] - 10) * (1 + change / 100)).astype(
        int
    ), np.floor(360 * ded * (100 + change) / 100).astype(int)


def solve(demand, change=0, buffer=0, opening=start):
    """Dedicated, shared, carry, late, shared activation and reserve deficit."""
    n = len(demand)
    shared, fixed = capacity(change, n)
    shape = (6, n, 3)
    idx = np.arange(np.prod(shape)).reshape(shape)
    regular, flex, stock, late, on, short = idx
    costs = np.zeros(shape)
    costs[1:] = np.array([FLEX, HOLD, LATE, SETUP, 600])[:, None, None]
    upper = np.full(shape, np.inf)
    upper[0] = fixed
    upper[2] = LIMIT
    upper[4] = 1
    rows = []
    low = []
    high = []

    def constraint(terms, a, b):
        row = np.zeros(idx.size)
        for i, v in terms:
            row[i] = v
        rows.append(row)
        low.append(a)
        high.append(b)

    for t in range(n):
        constraint([(flex[t], 1 / rates)], 0, shared[t])
        for j in range(3):
            balance = [
                (regular[t, j], 1),
                (flex[t, j], 1),
                (stock[t, j], -1),
                (late[t, j], 1),
            ]
            rhs = demand[t, j]
            if t:
                balance.extend([(stock[t - 1, j], 1), (late[t - 1, j], -1)])
            else:
                rhs -= opening[j]
            constraint(balance, rhs, rhs)
            constraint([(flex[t, j], 1), (on[t, j], -shared[t] * rates[j])], -np.inf, 0)
            constraint(
                [(stock[t, j], 1), (late[t, j], -1), (short[t, j], 1)],
                round(demand[t, j] * buffer / 100),
                np.inf,
            )
    res = milp(
        costs.ravel(),
        integrality=1,
        bounds=Bounds(0, upper.ravel()),
        constraints=LinearConstraint(rows, low, high),
        options={"mip_rel_gap": 0.0001, "time_limit": 12},
    )
    if not res.success:
        raise RuntimeError(res.message)
    x = np.rint(res.x).astype(int)
    if np.any(np.array(rows) @ x > np.array(high) + 1e-6) or np.any(
        np.array(rows) @ x < np.array(low) - 1e-6
    ):
        raise ArithmeticError("plan violates a constraint")
    r, f, s, b, _, _ = x.reshape(shape)
    # A feasible incumbent within the relative gap can contain cancelling
    # stock and backlog. Fulfil those orders at once, preserving net balance.
    overlap = np.minimum(s, b)
    s -= overlap
    b -= overlap
    return dict(
        regular=r.tolist(),
        flex=f.tolist(),
        stock=s.tolist(),
        late=b.tolist(),
        hours=(f / rates).sum(1).round(2).tolist(),
        gap=round(res.mip_gap, 7),
        objective=int(round(costs.ravel() @ x)),
    )


def paths(plan, demand, errors):
    # A fixed production commitment with a single common set of demand paths.
    f = np.array(plan["flex"])
    supply = f + plan["regular"]
    actual = np.maximum(0, np.rint(demand * (1 + errors))).astype(int)
    net = start + (supply - actual).cumsum(axis=1)
    prev = np.concatenate(
        [np.broadcast_to(start, (len(net), 1, 3)), net[:, :-1, :]], axis=1
    )
    missed = np.minimum(actual, np.maximum(-net, 0))
    served = np.minimum(actual, np.maximum(prev + supply, 0))
    assert np.array_equal(missed, actual - served)
    # Excess stock uses temporary space, with explicit overflow charge.
    cost = (
        HOLD * net.clip(0).sum((1, 2))
        + LATE * (-net).clip(0).sum((1, 2))
        + 300 * (net - LIMIT).clip(0).sum((1, 2))
        + SETUP * (f > 0).sum()
        + FLEX * f.sum()
    )
    p95 = np.quantile(cost, 0.95)
    return dict(
        fill=round(100 * (1 - missed.sum() / actual.sum()), 3),
        risk=round(100 * (net < 0).any((1, 2)).mean(), 2),
        overflow=round(100 * (net > LIMIT).any((1, 2)).mean(), 2),
        cost=int(np.floor(cost.mean() + 0.5)),
        tail=int(np.sort(cost)[-max(1, len(cost) // 20) :].mean()),
        p95=int(p95),
        meanStock=int(net.clip(0).sum(2).mean()),
        byProduct=((net < 0).any(1).mean(0) * 100).round(2).tolist(),
        bands=np.quantile(net, [0.1, 0.5, 0.9], axis=0).round().astype(int).tolist(),
        dist=np.quantile(cost, np.linspace(0, 1, 21)).astype(int).tolist(),
    )


def scenario(shock, change, buffer, errors):
    d = np.rint(base * (1 + shock / 100)).astype(int)
    plan = solve(d, change, buffer)
    return dict(
        shock=shock,
        change=change,
        buffer=buffer,
        demand=d.tolist(),
        available=capacity(change)[0].tolist(),
        **plan,
        **paths(plan, d, errors),
    )


def replay(y, pred):
    rows = []
    for pct in [0, 5, 10, 15]:
        opening = np.zeros(3, dtype=int)
        for m, (sales, forecast) in enumerate(zip(y, pred)):
            plan = solve(forecast[None, :], 0, pct, opening)
            f = np.array(plan["flex"][0])
            end = opening + f + plan["regular"][0] - sales
            cost = (
                HOLD * end.clip(0).sum()
                + LATE * (-end).clip(0).sum()
                + SETUP * (f > 0).sum()
                + FLEX * f.sum()
                + 300 * (end - LIMIT).clip(0).sum()
            )
            rows.append(
                [
                    pct,
                    m + 1,
                    int(cost),
                    int(np.minimum(sales, (-end).clip(0)).sum()),
                    int(end.clip(0).sum()),
                ]
            )
            opening = end
    return rows
