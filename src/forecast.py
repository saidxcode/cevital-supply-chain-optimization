"""Expanding-window forecasts. The origin is the first month being predicted."""

import warnings
import numpy as np
from statsmodels.tsa.holtwinters import Holt, SimpleExpSmoothing
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tools.sm_exceptions import ConvergenceWarning

names = ["Last", "Seasonal", "Mean 3", "Holt", "Damped", "SES", "ARIMA(1,1,0)"]


def predict(x):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", ConvergenceWarning)
        warnings.filterwarnings(
            "ignore", message="Provided .* series has been differenced"
        )
        results = [np.repeat(x[-1], 6), x[-12:-6], np.repeat(x[-3:].mean(), 6)]
        scale = x.mean()
        x = x / scale
        for model in [
            Holt(x),
            Holt(x, damped_trend=True),
            SimpleExpSmoothing(x),
            ARIMA(x, order=(1, 1, 0)),
        ]:
            fit = (
                model.fit(method="innovations_mle")
                if isinstance(model, ARIMA)
                else model.fit()
            )
            if not isinstance(model, ARIMA) and not fit.mle_retvals.get(
                "converged", fit.mle_retvals.get("success", True)
            ):
                raise RuntimeError("Forecast fit failed")
            results.append(fit.forecast(6) * scale)
    return np.maximum(0, results).round().astype(int)


def metrics(pred, y, scale):
    e = pred - y
    return (
        np.array(
            [
                abs(e).mean(),
                np.sqrt((e**2).mean()),
                100 * abs(e).sum() / y.sum(),
                e.mean(),
                abs(e).mean() / scale,
            ]
        )
        .round(3)
        .tolist()
    )


def evaluate(x):
    preds = np.array([predict(x[:t]) for t in range(24, 48)])
    scores = []
    for first in [24, 36]:
        fold = []
        for h in [1, 3, 6]:
            # Every origin has its entire forecast horizon inside this fold.
            obs = x[first + h - 1 : first + 12]
            scale = abs(x[12:first] - x[: first - 12]).mean()
            fold.append(
                [
                    metrics(
                        preds[first - 24 : first - 24 + len(obs), i, h - 1], obs, scale
                    )
                    for i in range(len(names))
                ]
            )
        scores.append(fold)
    winner = int(np.argmin(np.array(scores[0][0])[:, 0]))
    pred = preds[:, :, 0].T
    q = np.quantile(
        abs(pred[:, :12] - x[24:36]), [0.80, 0.95], axis=1, method="higher"
    ).T.astype(int)
    coverage = (abs(pred[:, 12:] - x[36:])[:, None, :] <= q[:, :, None]).mean(2)
    return dict(
        y=x.tolist(),
        winner=winner,
        pred=pred.tolist(),
        scores=scores,
        width=q.tolist(),
        coverage=coverage.round(3).tolist(),
    )
