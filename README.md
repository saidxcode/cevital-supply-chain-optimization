# How much cooking oil should a factory make?

**Béjaïa, Algeria · An independent study of Cevital's cooking oils**

[Try it in English](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en) · [Version française](README.fr.md) · [One-page brief](reports/Decision.pdf) · [Excel workbook](reports/Cevital_Inventory_Planning.xlsx)

Imagine shops order **100 pallets** of oil. A pallet holds a batch of bottles that can travel together. The factory has 20 pallets left and can make 70 this month. **Ten will be late.** Making those ten earlier would help, but the factory needs somewhere to store them.

How much extra stock is worth keeping? In this exercise, a reserve target of **15%** gives the lowest average cost of four choices under normal conditions. If orders rise 20%, all four targets give the same result. The factory runs out of production time.

[![Open the interactive factory planner. View of monthly sales, a simulated production plan and three shortage risks.](assets/overview.jpg)](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en)

## Try one decision in 30 seconds

1. [Open the simulator](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#6). Choose **0%** under **Target reserve**. This means the factory aims to finish the month with no extra pallets.
2. Switch to **15%**. For every 100 pallets ordered, the factory now tries to keep 15 extra. Notice how fewer deliveries are late, but the need for extra space rises.
3. Set **Orders** to **+20%**. Try changing the reserve again. Only **78.6%** of the volume is ready on time in this simulation. A higher target cannot make the machines run faster. [See the hours available](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#4).

[![Animated comparison of four reserve targets and an increase in demand](assets/scenario.gif)](assets/demo.mp4)

[Watch the 18-second demo](assets/demo.mp4) · [See the four choices without animation](assets/scenario.jpg)

## The trade-off

The experiment uses the same 10,000 possible order patterns for each plan. These are alternative versions of **May to July 2018**. All prices are illustrative. DA means Algerian dinars.

| Extra stock targeted | Volume ready on time | Chance of any delay | Chance of needing extra space | Mean cost over three months |
|---:|---:|---:|---:|---:|
| 0% | 94.6% | 93.3% | 4.1% | 13.06 million DA |
| 5% | 96.4% | 67.9% | 7.7% | 9.85 million DA |
| 10% | 97.5% | 54.7% | 12.4% | 8.01 million DA |
| **15%** | **98.3%** | **45.2%** | **23.4%** | **6.75 million DA** |

**How can 98% be on time and 45% still have a delay?** Think of one truck carrying 100 pallets. If just one pallet misses the truck, 99% of the volume is on time, yet that delivery still had a shortage. The second column counts pallets. The third counts entire three-month trials with at least one shortage.

**What would I check before acting?** Moving from 10% to 15% nearly doubles the risk of needing overflow space. Confirm that spare storage exists and check how expensive delays really are. In the simulator, move the storage and delay price sliders to see when the preferred plan changes. The 6.30 million DA difference between 0% and 15% is a model estimate, never a claim about savings achieved by Cevital.

## Follow a bottle from sale to factory

| Question | What you can do |
|---|---|
| [What sold?](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#1) | Compare the three oils across four years. Elio peaked at 18,566 pallets in July 2017. |
| [Could we predict it?](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#2) | Compare predictions with actual sales. For Elio, simply using last year's month beat the selected statistical model in 2017. |
| [What is left?](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#3) | Play the stock balance month by month. A negative balance means customers are waiting. |
| [Can the lines keep up?](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#4) | Check how the three products share bottling time. Download a plan as CSV. |
| [How many bottles?](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#5) | Enter 1,000 Elio pallets. The factory needs 168,000 bottles. Try reducing available packaging. |
| [What should we tell management?](https://saidxcode.github.io/cevital-supply-chain-optimization/?lang=en#7) | Print the current decision brief or export the assumptions and results. |

## Where the numbers come from

- **Observed** · [144 monthly sales figures](data/sales.csv), three oils, January 2014 through December 2017. All [12 annual totals](data/audit.csv) match the appendices of the [University of Béjaïa study](https://www.univ-bejaia.dz/xmlui/bitstream/handle/123456789/11113/Planification%20de%20la%20production.pdf?isAllowed=y&sequence=1).
- **Published estimates** · The 2018 planning exercise starts from the study's [forecasts](data/case.csv) and stated opening stock. Actual 2018 orders are unknown.
- **Simulated** · Prices, dedicated hours, alternative demand, estimated delays and costs. This project has no affiliation with Cevital and no access to its current operations.

<details>
<summary><b>For analysts and developers · methods, code and reproducibility</b></summary>

[Methods and assumptions](METHODS.md) · [Source audit](DATA_SOURCES.md) · [SQL views](sql/analytics.sql) · [Power BI setup](powerbi/README.md) · [Tests](tests/test_planning.py)

- Seven forecasting methods, expanding windows and an untouched 2017 model-selection holdout. See [forecast scores](data/forecast_accuracy.csv).
- Integer production planning with SciPy/HiGHS. The optimizer allocates dedicated and shared line hours. A separate simulation tests those fixed decisions against order uncertainty.
- 120 precomputed plans, 10,000 paired trials per plan, editable cost assumptions, separate [packaging replenishment experiment](data/purchasing.csv).
- React, TypeScript, Python, FastAPI, DuckDB, PostgreSQL SQL, and an editable ten-sheet Excel workbook.

Run the checked-in website with Python alone.

```bash
python -m http.server 8000 --directory docs
```

Open [localhost](http://localhost:8000/?lang=en). For a fresh build use Python 3.12 and Node 22 with npm.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
make all
make serve
```

On Windows, activate with `.venv\Scripts\Activate.ps1` in PowerShell. The [Makefile](Makefile) lists the individual commands if Make is unavailable. [API docs](http://localhost:8000/api/docs) allow custom demand, capacity, reserve and trial counts. The public static site runs without an API. To run the bundled build in Docker use `docker build -t atelier .` then `docker run --rm -p 8000:8000 atelier`.

For the optional browser checks install Playwright and Chromium, then run `python tests/browser.py`. This also regenerates screenshots and the English PDF.

</details>
