# How this experiment works

In the example, the factory first commits to how many pallets it will make. We then ask what happens if customers order more or less than expected. Each reserve target gets the same surprises, so one plan cannot win by getting luckier draws.

## 1. Estimate how far sales can miss a forecast

[Forecast code](src/forecast.py) · [Scorecard](data/forecast_accuracy.csv)

Use January 2014 through December 2015 for initial fitting. At each subsequent origin, refit using only earlier months. Forecast one through six months ahead. Report horizons 1, 3 and 6 with 12, 10 and 7 complete origins per year. The last observation, last year's corresponding month and a three-month average compete with Holt, damped Holt, simple exponential smoothing and ARIMA(1,1,0). Fit statistical methods on a series scaled by the training mean and return rounded nonnegative pallets.

Choose each product's lowest one-month mean absolute error on 2016. Freeze that choice throughout the rolling 2017 test. The available sales history grows every month. A holdout score is never used for method selection.

| Product | Selected on 2016 | Average miss in 2017 | Same month last year | Weighted error |
|---|---|---:|---:|---:|
| Elio | ARIMA(1,1,0) | 1,605 | 1,464 | 10.88% |
| Fleurial | Damped Holt | 1,137 | 1,974 | 8.22% |
| Fridor | Holt | 79 | 836 | 0.93% |

Elio is a genuine counterexample. The method that won validation missed by more than the seasonal benchmark on the test year. The sample has only four annual cycles. Cross-product coincidences and Fridor's unusually smooth path deserve caution.

- MAE averages the absolute error in pallets. RMSE squares errors before averaging and taking the square root, giving large misses more influence.
- WAPE divides the sum of absolute misses by total observed volume. Bias averages forecast minus actual.
- MASE divides MAE by the average absolute year-over-year change in the history preceding the fold.
- The test chart adds and subtracts empirical 80th or 95th percentiles of the 12 absolute 2016 misses, using the higher order statistic and a zero lower bound. Check observed coverage on the chart. These exploratory bands cannot guarantee future coverage.

## 2. Allocate production

[Planner](src/plan.py) · [Monthly output](data/production.csv)

Use the published 2018 forecasts directly. Do not bridge January–April with invented sales. Each oil has its own bottling line and may also use the shared SIPA line. Products have opening stocks of 2,000, 1,500 and 3,000 pallets in May. The historical study and the independent model are separated in [the source audit](DATA_SOURCES.md).

The integer variables per oil and month are dedicated output R, shared output F, closing inventory I, backlog B, shared-line activation Y and reserve deficit U. A backlog is carried to the next month. For planned orders D, the conservation rule is

**Closing inventory − closing backlog = previous net stock + R + F − D.**

- Dedicated output is bounded by 360 assumed monthly hours times the product rate. Divide shared production by its product-specific rate and sum hours across oils. Shared time is bounded by 704, 688 and 704 hours less a 10-hour monthly setup allowance. Scenario changes scale both capacities. Available quantities or shared hours round down.
- Shared output requires the corresponding binary activation. Model inventory is limited to 6,000 pallets per oil at month end. The reserve is a soft goal. Net stock plus U must reach the rounded target fraction of that month's orders. Backlogs allow physically constrained cases to be evaluated.
- Minimize the sum of 100 I + 1,800 B + 30 F + 12,000 Y + 600 U. U is a planning penalty, excluded from simulated cash costs. A deferred pallet therefore carries both the delay cost and an opportunity cost in planning. Ordinary base production costs are excluded. All coefficients are assumptions.
- SciPy/HiGHS uses a 0.01% relative tolerance and 12-second limit per solve. Failure raises an error. Check integer feasibility after rounding. Cancel simultaneous positive stock and backlog in a feasible incumbent, preserving net inventory and reducing cost. The saved solver gap before cancellation conservatively bounds the corrected solution's gap.
- The horizon ends in July. Only the last month's standard penalties and reserve rule apply at the end. No salvage value, explicit overtime, sequencing, warehouse location, intramonth timing or post-horizon clearance cost is modelled.

## 3. Challenge each fixed plan

[Scenario data](data/scenarios.csv) · [Cost components](src/exposure.py)

Take the selected models' 24 one-step errors per oil over 2016–17, defined as actual divided by prediction minus one. Center each series, then sample a whole three-oil month jointly with replacement. This preserves same-month co-movement and ignores serial dependence. The inclusion of model-selection months can make risk estimates optimistic. Centering removes systematic bias. Relative 1-step surprises are an approximation for all three horizons.

For each of six demand levels, five capacity levels and four reserve targets, scale and round the study orders and optimize once. Apply 10,000 identical random paths to each fixed plan, NumPy seed 42. This is a stress test of precommitted decisions. It does not optimize with advance knowledge of realized sales. A larger simulation count reduces sampling noise without adding historical evidence.

Outstanding orders get priority. Missed new volume equals the smaller of this month's demand and ending backlog. Fill is one minus missed new pallets divided by all demanded pallets across trials. Risk counts trials with any negative net balance. Overflow counts trials with any stock over the cap. Allow temporary excess at 300 DA per excess pallet-month, in addition to normal storage. Reprice the same plans from average pallet-months, activations and shared quantities. This does not re-optimize. Tail cost averages the most expensive 500 trials.

At unchanged orders and capacity, the 15% plan ends June with only 451 Fridor pallets despite a target of 1,388. A reserve target is an instruction to try, not a promise. All quoted differences depend on assumed prices and the capacity model.

## 4. Two additional checks

The 2017 replay in [model.json](data/model.json) contains rows of target %, month, estimated DA, late new units and closing positive stock. Each policy starts with zero stock, replans one month ahead from the selected forecast and faces observed sales. It assumes the same reference capacity as May for each month. These are hypothetical late pallets, not historical Cevital service data.

[Purchasing](src/procurement.py) models empty bottle lots separately. One lot-equivalent covers one pallet. Use 2016 mean d and sample standard deviation s, independent monthly consumption and fixed lead L of one or two months. The normal benchmark safety stock is the chosen cycle quantile times s times √L. Reorder point is Ld plus safety stock. EOQ is √(2dK/h), with ordering fee K = 12,000 DA and monthly holding h = 100 DA. Both are illustrative. Monthly review is coarser than continuous reorder theory, so targets are nominal. The monthly order-up-to benchmark aims at (L+1)d plus safety. Starting stock is that target. Receive due lots, review net stock plus pipeline, order, then serve monthly consumption. Compare fixed cover, threshold with fixed multiples, threshold with a target, periodic target and forecast cover. The forecast version repeats the latest one-month prediction. Compare rules within a given lead and target. Initial stock changes across settings, final stock and pipeline are shown and there is no terminal credit.

## 5. Reproduce

Run the [Makefile](Makefile) from the repository root. DuckDB builds [five analytical views](sql/analytics.sql) locally. PostgreSQL users can run the separate [psql loader](sql/postgres.sql) in a fresh database. The API serves the checked-in web build and supports a custom request such as [20% extra orders](http://localhost:8000/api/plan?demand=20&capacity=0&reserve=15&runs=10000). It is intended for local use. The static demo has no live server dependency.
