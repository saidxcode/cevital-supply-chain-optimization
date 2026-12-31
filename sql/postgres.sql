-- Run once from repository root with psql -v ON_ERROR_STOP=1 -f sql/postgres.sql
BEGIN;
CREATE SCHEMA atelier;
SET search_path TO atelier;
CREATE TABLE products(product text PRIMARY KEY, litres int, start int,sipa int,bottles int,oil_kg int,dedicated_rate int);
CREATE TABLE sales(month date, product text REFERENCES products,pallets int NOT NULL CHECK(pallets>=0), PRIMARY KEY(month,product));
CREATE TABLE production(month date, product text REFERENCES products,orders int,regular int,flex int,stock int,late int,PRIMARY KEY(month,product));
CREATE TABLE scenarios(shock int,change int,buffer int,cost bigint,fill numeric,risk numeric,overflow numeric,p95 bigint,tail bigint,meanStock numeric,PRIMARY KEY(shock,change,buffer));
CREATE TABLE forecasts(month date,product text REFERENCES products,model text,observed int,predicted int,PRIMARY KEY(month,product,model));
\copy products FROM 'data/products.csv' CSV HEADER
\copy sales FROM 'data/sales.csv' CSV HEADER
\copy production FROM 'data/production.csv' CSV HEADER
\copy scenarios FROM 'data/scenarios.csv' CSV HEADER
\copy forecasts FROM 'data/forecasts.csv' CSV HEADER
\ir analytics.sql
COMMIT;
