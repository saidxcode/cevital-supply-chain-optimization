.PHONY: all data build test serve
all: data build test
data:
	python -m src.build
	python -m src.tables
	python -m src.exposure
	python -m src.procurement
	python -m src.workbook
build:
	npm ci
	npm run build
test:
	python -m pytest -q
serve:
	python -m uvicorn src.api:app --host 0.0.0.0 --port 8000
