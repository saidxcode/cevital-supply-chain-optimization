# Evidence and data dictionary

The primary source is Salim Ainseri and Houa Ait Amara, [Planification de la production, cas de l’entreprise Cevital Béjaïa](https://www.univ-bejaia.dz/xmlui/bitstream/handle/123456789/11113/Planification%20de%20la%20production.pdf?isAllowed=y&sequence=1), Université Abderrahmane Mira, Béjaïa. Page numbers below refer to the printed thesis. The study attributes sales data to Cevital. No direct access to factory records was available.

| File | One row represents | Source and checks |
|---|---|---|
| [sales.csv](data/sales.csv) | One oil in one calendar month, pallets | Chapter III, tables III.1–3, pp. 48–49. Matched all 144 cells by month and product against annexes 3–5. The first of each month is a period label. |
| [audit.csv](data/audit.csv) | One oil and year | Recalculated sums versus annual totals printed in annexes 3–5. The build checks each sum. |
| [case.csv](data/case.csv) | One planning month | Tables IV.1 and IV.2. Expected sales in pallets and hours available on the shared line in the three-shift case. |
| [products.csv](data/products.csv) | One pack size | Opening inventory from IV.1, SIPA rates from IV §1.2, bottles and kg per pallet from figures IV.1–3 and material tables. Dedicated rates are inferred assumptions. |
| [production.csv](data/production.csv) | One oil and planning month | Model output under reference demand and capacity, 15% target. Columns represent expected orders, dedicated and shared output, remaining stock and late orders, all in pallets. |
| [material_needs.csv](data/material_needs.csv) | One oil and month | Gross bottling requirements from the production plan. No supplier inventory or lead time inferred. |
| [forecasts.csv](data/forecasts.csv) | One forecast method per oil and test month | Predictions made one month ahead. Each observed value repeats for seven models. Never sum across models. |
| [scenarios.csv](data/scenarios.csv) | One combination of order change, capacity change and reserve, in percentage points | Costs in DA, fill, risk and overflow in percentage points, meanStock in pallets. p95 is the cost threshold for the most expensive 5%, tail is their average. |
| [purchasing.csv](data/purchasing.csv) | One illustrative periodic ordering rule, oil, target and lead time | Separate 2017 packaging experiment. Policy settings in pallet-equivalent bottle lots. |
| [results.json](data/results.json) | Full dashboard dataset | Model scores, predictions, product constants, forecast errors, replay rows and all 120 plans. exposure.json uses the same plan order. |

## Reconciliation decisions

- Sales totals over four years are 596,550 Elio, 582,050 Fleurial and 350,600 Fridor pallets. A pallet is a logistics unit. Do not interpret a count of pallets as litres, profit or customers.
- The shared line can serve all three oils. Chapter IV §1.4 assigns remaining volume to separate lines. Annexes 13–15 imply roughly 30, 28 and 15 pallets per hour from scheduled pallets divided by shifts of eight hours. These are scenario rates. Repeated schedule rows and shift counts are not audited machine logs.
- Some quantities do not reconcile. For example, in annex 14, July week 4, the extracted production figure is 12 despite 15 programmed shifts. That value is excluded. Table IV.1 is used once for demand and starting stock. Adding the shared-line schedules to the product-specific forecasts would risk double counting.
- The source describes a limit of 6,000 pallets for each product on printed page 86. We apply it at month end. Within-month peaks cannot be reconstructed. The schedule describes six hours of preventive maintenance weekly. We treat the published available hours as net of maintenance and assume ten more hours per month for changes. This avoids deducting maintenance twice.
- For Elio we use the total 0.78 tonnes in figure IV.1. The ingredient table has conflicting soybean and sunflower entries, so we exclude that split. For Fridor we use the 90 bottles confirmed in the material table.
- No 2018 actual outcomes, transaction-level data, current plant information, revenue, supplier records or actual cost rates are claimed. No daily or weekly observations were fabricated.

The repository records numeric observations and derived analyses with attribution. It does not include the original thesis, company logos or internal files. No third-party rights are granted.
