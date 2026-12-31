from pathlib import Path
import json
from fastapi import FastAPI, Query, HTTPException
from fastapi.staticfiles import StaticFiles
from .plan import scenario
from .build import draws

app = FastAPI(title="Béjaïa • Cooking oil planning", docs_url="/api/docs")
data = json.loads(Path("data/results.json").read_text())


@app.get("/api/sales")
def sales():
    return {p["product"]: s["y"] for p, s in zip(data["products"], data["series"])}


@app.get("/api/forecast")
def forecast():
    return {key: data[key] for key in ["models", "series"]}


@app.get("/api/plan")
def plan(
    demand: int = Query(0, ge=-40, le=60),
    capacity: int = Query(0, ge=-50, le=30),
    reserve: int = Query(10, ge=0, le=25),
    runs: int = Query(10000, ge=1000, le=50000),
):
    try:
        return scenario(demand, capacity, reserve, draws(data["errors"], runs))
    except RuntimeError as exc:
        raise HTTPException(422, str(exc)) from exc


app.mount("/", StaticFiles(directory="docs", html=True))
