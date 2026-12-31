-- Portable views for PostgreSQL and DuckDB. One row per oil and month.
CREATE OR REPLACE VIEW demand AS
WITH history AS (
 SELECT month,product,pallets,
   lag(pallets,12) OVER w AS prior_year,
   avg(pallets) OVER (PARTITION BY product ORDER BY month ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING) AS previous_three,
   sum(pallets) OVER (PARTITION BY month) AS market
 FROM sales WINDOW w AS (PARTITION BY product ORDER BY month)
)
SELECT *,100.0*(pallets-prior_year)/nullif(prior_year,0) AS yoy_pct,
       100.0*pallets/nullif(market,0) AS volume_share_pct FROM history;

CREATE OR REPLACE VIEW variability AS
SELECT product, avg(pallets) AS mean_sales, stddev_samp(pallets)/nullif(avg(pallets),0) AS cv,
 max(pallets) AS peak, sum(pallets) AS total FROM sales GROUP BY product;

CREATE OR REPLACE VIEW policy_ranking AS
SELECT *, dense_rank() OVER (PARTITION BY shock,change ORDER BY cost) AS cost_rank,
 max(CASE WHEN buffer=0 THEN cost END) OVER (PARTITION BY shock,change)-cost AS difference_da
FROM scenarios;

CREATE OR REPLACE VIEW material_needs AS
SELECT month,product,regular+flex AS pallets_to_make,
 (regular+flex)*bottles AS units,(regular+flex)*oil_kg AS kilograms,
 flex*1.0/sipa AS shared_hours,stock,late
FROM production JOIN products USING (product);

CREATE OR REPLACE VIEW forecast_accuracy AS
SELECT product,model,avg(abs(predicted-observed)) AS mae,
 100.0*sum(abs(predicted-observed))/nullif(sum(observed),0) AS wape,
 avg(predicted-observed) AS bias FROM forecasts GROUP BY product,model;
