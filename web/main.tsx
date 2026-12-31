import { useState, useEffect, useRef, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  ChartSpline,
  Boxes,
  Factory as Plant,
  PackageOpen,
  SlidersHorizontal,
  FileText,
  BookOpen,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Download,
  Printer,
  Play,
  Pause,
  Menu,
  X,
  RotateCcw,
  Check,
  Layers3,
  CircleHelp,
  Globe2,
} from "lucide-react";
import data from "../data/results.json";
import Factory from "./Factory";
import "./style.css";

const { products, series, plans, models } = data;
type Plan = (typeof plans)[number];
const home = "https://github.com/saidxcode/cevital-supply-chain-optimization";
const source =
  "https://www.univ-bejaia.dz/xmlui/bitstream/handle/123456789/11113/Planification%20de%20la%20production.pdf?isAllowed=y&sequence=1";
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const made = (p: Plan, m: number, j: number) => p.regular[m][j] + p.flex[m][j];
const ids = [0, 1, 2],
  buffers = [0, 5, 10, 15],
  colors = ["#087567", "#cc7b27", "#5375ba"];
const signs = (x: number) => (x > 0 ? "+" : "") + x + "%";
import exposures from "../data/exposure.json";
const hash = Number(location.hash.slice(1));
const icons = [
  LayoutDashboard,
  ChartNoAxesCombined,
  ChartSpline,
  Boxes,
  Plant,
  PackageOpen,
  SlidersHorizontal,
  FileText,
  BookOpen,
];
const labels = products.map((p) => p.product + " " + p.litres + " L");
function save(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + content], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Table({ heads, rows }: { heads: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table">
      <table>
        <thead>
          <tr>
            {heads.map((s, i) => (
              <th key={i}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((s, j) => (
                <td key={j}>{s}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Chart({
  lists,
  names,
  ticks,
  unit,
  fmt,
  band,
  tip,
}: {
  lists: number[][];
  names: string[];
  ticks: string[];
  unit: string;
  fmt: (n: number) => string;
  band?: number;
  tip: string;
}) {
  const n = ticks.length,
    [over, set] = useState(-1),
    max =
      Math.ceil((Math.max(...lists.flat()) + (band || 0)) / 400) * 400 || 400;
  const x = (i: number) => 57 + (666 * i) / (n - 1),
    y = (z: number) => 216 - (191 * z) / max;
  const pts = (d: number[]) => d.map((z, i) => x(i) + "," + y(z)).join(" ");
  return (
    <>
      <div className="legend">
        {names.map((a, i) => (
          <span key={a}>
            <i style={{ background: colors[i] }} />
            {a}
          </span>
        ))}
        <small>{unit}</small>
      </div>
      <div className="graph">
        <svg
          viewBox="0 0 750 254"
          role="img"
          aria-label={names.join(", ")}
          onMouseLeave={() => set(-1)}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path
                d={"M57 " + y((i * max) / 4) + "H723"}
                stroke="#e0e7e3"
                strokeDasharray="4 4"
              />
              <text x="48" textAnchor="end" y={y((i * max) / 4) + 4}>
                {fmt((i * max) / 4)}
              </text>
            </g>
          ))}
          {band !== undefined && (
            <polygon
              fill="#f6e1be"
              opacity=".72"
              points={
                pts(lists[1].map((v) => v + band)) +
                " " +
                pts(lists[1].map((v) => Math.max(0, v - band)))
                  .split(" ")
                  .reverse()
                  .join(" ")
              }
            />
          )}
          {lists.map((d, k) => (
            <polyline
              key={k}
              fill="none"
              points={pts(d)}
              stroke={colors[k]}
              strokeWidth="3.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {ticks.map((s, i) => (
            <g key={i}>
              {i % Math.ceil(n / 6) === 0 && (
                <text x={x(i)} y="242" textAnchor="middle">
                  {s}
                </text>
              )}
              {lists.map((d, k) => (
                <circle
                  key={k}
                  cx={x(i)}
                  cy={y(d[i])}
                  r={i === over ? 5 : n > 15 ? 1.6 : 3.6}
                  stroke="white"
                  strokeWidth={n > 15 ? 0 : 1.5}
                  fill={colors[k]}
                />
              ))}
              <rect
                fill="transparent"
                x={x(i) - 333 / (n - 1)}
                y="14"
                width={666 / (n - 1)}
                height="211"
                onPointerEnter={() => set(i)}
                onClick={() => set(i)}
              />
            </g>
          ))}
        </svg>
        {over >= 0 && (
          <div
            className="tooltip"
            style={{ left: Math.min(66, (over * 75) / n) + "%" }}
          >
            {ticks[over]}
            {lists.map((d, i) => (
              <div key={i}>
                {names[i]} · {fmt(d[over])}
              </div>
            ))}
          </div>
        )}
      </div>
      <details>
        <summary>{tip}</summary>
        <Table
          heads={[unit, ...names]}
          rows={ticks.map((s, i) => [s, ...lists.map((d) => fmt(d[i]))])}
        />
      </details>
    </>
  );
}

function App() {
  const [en, lang] = useState(
    new URLSearchParams(location.search).get("lang") === "en",
  );
  const t = (fr: string, english: string) => (en ? english : fr);
  const fmt = (v: number, d = 0) =>
    v.toLocaleString(en ? "en-US" : "fr-FR", {
      maximumFractionDigits: d,
      minimumFractionDigits: d,
    });
  const f = (v: number) => fmt(v),
    pct = (v: number) => fmt(v, 1) + " %",
    money = (v: number) => fmt(v / 1e6, 2) + " M DA";
  const [level, setLevel] = useState(0),
    [holding, storage] = useState(100),
    [lateFee, fee] = useState(1800);
  const [page, setPage] = useState(icons[hash] ? hash : 0),
    [drawer, open] = useState(false),
    [j, select] = useState(0),
    [month, move] = useState(0),
    [playing, play] = useState(false),
    [shock, demand] = useState(0),
    [change, capacity] = useState(0),
    [buffer, reserve] = useState(15),
    [model, choose] = useState(-1),
    [horizon, h] = useState(0),
    [reveal, show] = useState(false),
    [date, pick] = useState(6),
    [qty, count] = useState<number | null>(null),
    [yr, year] = useState(0),
    [budget, setBudget] = useState(100),
    [pin, setPin] = useState<Plan | null>(null);
  const guide = useRef<HTMLDialogElement>(null);
  const go = (i: number) => {
    location.hash = String(i);
    open(false);
    window.scrollTo(0, 0);
    play(false);
  };
  useEffect(() => {
    const nav = () => {
      const v = Number(location.hash.slice(1));
      setPage(icons[v] ? v : 0);
    };
    window.addEventListener("hashchange", nav);
    return () => window.removeEventListener("hashchange", nav);
  }, []);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "fr";
    history.replaceState(
      null,
      "",
      location.pathname + (en ? "?lang=en" : "") + location.hash,
    );
  }, [en]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => move((v) => (v + 1) % 3), 1700);
    return () => clearInterval(timer);
  }, [playing]);
  const choices = plans.filter((p) => p.shock === shock && p.change === change),
    p = choices.find((x) => x.buffer === buffer)!,
    ref = choices[0];
  const best = choices.reduce((a, b) => (a.cost <= b.cost ? a : b));
  const s = series[j],
    product = products[j],
    k = model < 0 ? s.winner : model;
  const tabs = en
    ? [
        "Overview",
        "Sales",
        "Forecasts",
        "Inventory",
        "Production",
        "Materials",
        "Try a scenario",
        "Report",
        "Data & method",
      ]
    : [
        "Vue d’ensemble",
        "Ventes",
        "Prévisions",
        "Stocks",
        "Production",
        "Matières premières",
        "Simulateur",
        "Rapport",
        "Données et méthode",
      ];
  const months = en ? ["May", "June", "July"] : ["Mai", "Juin", "Juillet"];
  const times = Array.from({ length: 48 }, (_, i) =>
    new Date(2014, i, 1).toLocaleString(en ? "en-GB" : "fr-FR", {
      month: "short",
      year: "2-digit",
    }),
  );
  const pallet = t("palettes", "pallets"),
    quantity = qty ?? made(p, month, j);
  const title = t("Combien faut-il produire ?", "How much should we make?");
  const scope = t("Mai – juil. 2018", "May – Jul 2018");
  const sim = t("Simulation", "Simulation");
  const table = t("Voir les chiffres", "View numbers");
  const mode = t("Étude indépendante", "Independent study");
  const entries = (
    v: number[],
    value: number,
    action: (x: number) => void,
    display = (x: number) => signs(x),
  ) => (
    <div className="seg">
      {v.map((x) => (
        <button key={x} aria-pressed={value === x} onClick={() => action(x)}>
          {display(x)}
        </button>
      ))}
    </div>
  );
  const sku = entries(
    ids,
    j,
    (x) => {
      select(x);
      choose(-1);
      count(null);
    },
    (x) => labels[x],
  );
  const mo = entries(
    ids,
    month,
    (x) => {
      move(x);
      count(null);
    },
    (x) => months[x],
  );
  const menu = (
    <>
      {tabs.map((a, i) => {
        let Icon = icons[i];
        return (
          <div key={a}>
            {[0, 3, 6].includes(i) && (
              <small>
                {i === 0
                  ? t("Comprendre", "Explore")
                  : i === 3
                    ? t("Planifier", "Plan")
                    : t("Décider", "Decide")}
              </small>
            )}
            <button
              onClick={() => go(i)}
              aria-current={page === i ? "page" : undefined}
            >
              <Icon size={18} />
              {a}
            </button>
          </div>
        );
      })}
    </>
  );
  const reset = () => {
    demand(0);
    capacity(0);
    reserve(15);
    storage(100);
    fee(1800);
  };
  const settings = (
    <div className="settings">
      {[
        [t("Commandes", "Orders"), signs(shock)],
        [t("Capacité", "Capacity"), signs(change)],
        [t("Réserve", "Reserve"), buffer + "%"],
      ].map(([l, v]) => (
        <span key={l}>
          {l} <b>{v}</b>
        </span>
      ))}
      <button onClick={() => go(6)}>
        <SlidersHorizontal size={15} />
        {t("Modifier", "Edit")}
      </button>
    </div>
  );
  const sentence = t(
    "Sur 100 palettes commandées, environ " +
      f(p.fill) +
      " seraient disponibles à temps.",
    "For every 100 pallets ordered, about " +
      f(p.fill) +
      " would be ready on time.",
  );
  const stats = (
    <section className="stats">
      {[
        [
          t("Commandes prévues", "Expected orders"),
          f(sum(p.demand.flat())),
          pallet + " · 3 " + t("mois", "months"),
        ],
        [
          t("Livré à temps", "Filled on time"),
          pct(p.fill),
          t("Part du volume demandé", "Share of volume ordered"),
        ],
        [
          t("Risque de manque", "Shortage risk"),
          pct(p.risk),
          t("Au moins un manque sur 3 mois", "Any shortage in 3 months"),
        ],
        [
          t("Coût moyen simulé", "Mean simulated cost"),
          money(p.cost),
          t("Millions de dinars · hypothèse", "Million dinars · illustrative"),
        ],
      ].map(([a, b, c]) => (
        <div key={a}>
          <span>{a}</span>
          <strong>{b}</strong>
          <small>{c}</small>
        </div>
      ))}
    </section>
  );
  const overview = (
    <div className="two">
      <section>
        <div className="line">
          <h2>{t("Ventes mensuelles", "Monthly sales")}</h2>
          <button className="link" onClick={() => go(1)}>
            2014 – 2017 <ArrowUpRight size={16} />
          </button>
        </div>
        <Chart
          lists={series.map((z) => z.y)}
          names={labels}
          ticks={times}
          unit={pallet}
          fmt={f}
          tip={table}
        />
      </section>
      <section>
        <h2>
          {t(
            "Où risque-t-on de manquer d’huile ?",
            "Which oil could run short?",
          )}
        </h2>
        <p>
          {t(
            "Sur 10 000 simulations, part des cas où il manque au moins une palette.",
            "Share of 10,000 trials with at least one pallet missing for this product.",
          )}
        </p>
        {ids.map((i) => (
          <button
            className="risk"
            key={i}
            onClick={() => {
              select(i);
              go(3);
            }}
          >
            <span>
              {labels[i]} <b>{pct(p.byProduct[i])}</b>
            </span>
            <div>
              <i
                style={{ width: p.byProduct[i] + "%", background: colors[i] }}
              />
            </div>
          </button>
        ))}
        <button className="link" onClick={() => go(6)}>
          {t("Tester une hausse des ventes", "Try higher demand")}
          <ArrowRight size={16} />
        </button>
      </section>
    </div>
  );
  const ranked = choices
    .map((a) => ({
      b: a.buffer,
      fill: a.fill,
      price: Math.round(
        sum(
          exposures[plans.indexOf(a)].map(
            (v, i) => v * [holding, lateFee, 300, 12000, 30][i],
          ),
        ),
      ),
    }))
    .sort((a, b) => a.price - b.price);
  const min = ranked[0].price,
    dx = Math.max(100000, ranked[3].price - min),
    lo = Math.min(...ranked.map((r) => r.fill)),
    dy = Math.max(0.1, Math.max(...ranked.map((r) => r.fill)) - lo);
  const comparison = (
    <Table
      heads={[
        t("Réserve visée", "Reserve target"),
        t("Coût moyen", "Mean cost"),
        t("Livré à temps", "On time"),
        t("Risque de manque", "Shortage risk"),
        t("Stock moyen", "Avg. stock"),
        t("Espace en plus", "Extra space"),
      ]}
      rows={choices.map((a) => [
        <button className="link" onClick={() => reserve(a.buffer)}>
          {a === p && <Check size={16} />}
          {a.buffer} % {a === best ? " ★" : ""}
        </button>,
        money(a.cost),
        pct(a.fill),
        pct(a.risk),
        f(a.meanStock),
        pct(a.overflow),
      ])}
    />
  );
  const takeaway =
    best.cost === ref.cost
      ? t(
          "Dans ces conditions, viser une réserve plus élevée ne réduit pas le coût moyen. Vérifiez les heures disponibles.",
          "Here, aiming for a higher reserve does not reduce mean cost. Check available production hours.",
        )
      : t(
          "Parmi les quatre choix, viser " +
            best.buffer +
            " % coûte en moyenne " +
            money(ref.cost - best.cost) +
            " de moins que viser 0 %.",
          "Of the four choices, a " +
            best.buffer +
            "% target has the lowest mean cost, " +
            money(ref.cost - best.cost) +
            " below a 0% target.",
        );
  const planRows = ids.flatMap((m) =>
    ids.map((i) => [
      months[m],
      labels[i],
      p.demand[m][i],
      p.regular[m][i],
      p.flex[m][i],
      p.stock[m][i],
      p.late[m][i],
      made(p, m, i) * products[i].bottles,
      made(p, m, i) * products[i].oil_kg,
    ]),
  );
  const headers = en
    ? [
        "Month",
        "Oil",
        "Orders",
        "Dedicated",
        "Shared",
        "Remaining",
        "Late",
        "Bottles",
        "Oil kg",
      ]
    : [
        "Mois",
        "Huile",
        "Commandes",
        "Ligne dédiée",
        "Ligne commune",
        "Reste",
        "Retard",
        "Bouteilles",
        "Huile kg",
      ];
  const download = () =>
    save(
      "plan-" + [shock, change, buffer].join("_") + ".csv",
      [headers, ...planRows].map((r) => r.join(";")).join("\n"),
    );
  const context = t("Plan simulé · ", "Simulated plan · ") + scope;
  const csv = (
    <button className="outline" onClick={download}>
      <Download size={16} />
      CSV
    </button>
  );
  const selected = yr
    ? series.map((z) => z.y.slice((yr - 2014) * 12, (yr - 2013) * 12))
    : series.map((z) => z.y);
  const left = month
    ? p.stock[month - 1][j] - p.late[month - 1][j]
    : product.start;
  const pageContent = () => {
    switch (page) {
      case 0:
        return (
          <>
            <div className="hero">
              <div>
                <small>
                  Béjaïa &nbsp; / &nbsp;{" "}
                  {t("Huiles alimentaires", "Cooking oils")}
                </small>
                <h1>{title}</h1>
                <p>
                  {t(
                    "Trop peu et les magasins attendent. Trop et le stockage coûte cher. Combien de palettes en plus faut-il garder ?",
                    "Too little oil keeps shops waiting. Too much costs money to store. Try keeping some extra pallets in reserve.",
                  )}
                </p>
                <button className="primary" onClick={() => go(6)}>
                  {t("Tester une décision", "Try a decision")}{" "}
                  <ArrowRight size={17} />
                </button>
              </div>
              <Factory />
            </div>
            <div className="line">
              <h3>{context}</h3>
              {settings}
            </div>
            {stats}
            {overview}
            <section>
              <h2>
                {t(
                  "Quel niveau de réserve choisir ?",
                  "How much extra stock to keep?",
                )}
              </h2>
              <p>{takeaway}</p>
              {comparison}
            </section>
          </>
        );
      case 1:
        return (
          <>
            <div className="line">
              <h1>
                {t("Combien de palettes ont été vendues ?", "What sold?")}
              </h1>
              {entries([0, 2014, 2015, 2016, 2017], yr, year, (v) =>
                v ? String(v) : t("Tout", "All"),
              )}
            </div>
            <section>
              <h2>
                {t("Ventes publiées en palettes", "Published pallet sales")}
              </h2>
              <p>
                {t(
                  "Chaque point correspond à un mois. Une palette regroupe plusieurs bouteilles. La quantité varie selon le produit.",
                  "Each point represents one month. A pallet holds a batch of bottles. The count depends on the oil.",
                )}
              </p>
              <Chart
                lists={selected}
                names={labels}
                ticks={
                  yr ? times.slice((yr - 2014) * 12, (yr - 2013) * 12) : times
                }
                unit={pallet}
                fmt={f}
                tip={table}
              />
            </section>
            <section>
              <div className="line">
                <h2>{t("Les mois les plus chargés", "Busy months")}</h2>
                {sku}
              </div>
              <p>
                {t(
                  "Plus la couleur est foncée, plus les ventes sont élevées. Les quatre années restent visibles pour comparer les saisons.",
                  "Darker cells mean more sales. All four years stay visible to compare seasons.",
                )}
              </p>
              <div className="table">
                <div className="heat">
                  <span />
                  {times.slice(0, 12).map((m) => (
                    <b key={m}>{m.split(" ")[0]}</b>
                  ))}
                  {[0, 1, 2, 3].map((y) => (
                    <div key={y} style={{ display: "contents" }}>
                      <b>{2014 + y}</b>
                      {s.y.slice(y * 12, y * 12 + 12).map((v, i) => {
                        let z =
                          (v - Math.min(...s.y)) /
                          (Math.max(...s.y) - Math.min(...s.y));
                        return (
                          <span
                            key={i}
                            style={{
                              background:
                                "rgba(0,100,87," + (0.06 + 0.91 * z) + ")",
                              color: z > 0.64 ? "white" : "#103431",
                            }}
                          >
                            {f(v)}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        );
      case 2:
        return (
          <>
            <div className="line">
              <h1>
                {t("Aurait-on pu le prévoir ?", "Could we have predicted it?")}
              </h1>
              {sku}
            </div>
            <section>
              <div className="line">
                <h2>
                  {t(
                    "Test sur 2017 · un mois à l’avance",
                    "2017 test · one month ahead",
                  )}
                </h2>
                <select
                  aria-label="Model"
                  value={k}
                  onChange={(e) => choose(+e.target.value)}
                >
                  {models.map((a, i) => (
                    <option key={i} value={i}>
                      {a}
                      {i === s.winner ? " ★" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <p>
                {t(
                  "On masque le mois suivant avant chaque prévision. La zone beige utilise les écarts observés en 2016. En 2017, elle contient ",
                  "We hide the next month before each prediction. The tan band uses 2016 errors. In 2017, it contains ",
                )}
                {pct(s.coverage[k][level])}
                {t(" des ventes observées.", " of actual observations.")}
              </p>
              {entries(
                [0, 1],
                level,
                setLevel,
                (i) => t("Intervalle ", "Band ") + (i ? 95 : 80) + " %",
              )}
              <Chart
                lists={[s.y.slice(36), s.pred[k].slice(12)]}
                names={[t("Ventes", "Sales"), t("Prévision", "Forecast")]}
                ticks={times.slice(36)}
                unit={pallet}
                band={s.width[k][level]}
                fmt={f}
                tip={table}
              />
              <div className="line">
                <select
                  aria-label="Month"
                  value={date}
                  onChange={(e) => {
                    pick(+e.target.value);
                    show(false);
                  }}
                >
                  {times.slice(36).map((m, i) => (
                    <option key={m} value={i}>
                      {m}
                    </option>
                  ))}
                </select>
                <b>
                  {t("Prévu", "Predicted")} · {f(s.pred[k][date + 12])}
                </b>
                <button className="outline" onClick={() => show(!reveal)}>
                  {reveal
                    ? t("Vendu", "Sold") + " · " + f(s.y[36 + date])
                    : t("Voir la vente réelle", "Reveal actual sales")}
                </button>
              </div>
            </section>
            <section>
              <div className="line">
                <h2>
                  {t(
                    "Quelle méthode se trompe le moins ?",
                    "Which method misses by least?",
                  )}
                </h2>
                {entries(
                  ids,
                  horizon,
                  h,
                  (i) => [1, 3, 6][i] + " " + t("mois", "months"),
                )}
              </div>
              <p>
                {t(
                  "★ Méthode choisie sur 2016 à un mois. La première colonne chiffrée donne l’écart moyen en palettes sur 2017. Plus il est faible, mieux c’est. Un biais positif indique une surestimation.",
                  "★ Selected on 2016 one-month errors. The first number is the 2017 average miss in pallets. Lower is better. Positive bias means overprediction.",
                )}
              </p>
              <Table
                heads={[
                  t("Méthode", "Method"),
                  t("Écart moyen", "Average miss"),
                  "WAPE",
                  "RMSE",
                  t("Biais", "Bias"),
                  "MASE",
                ]}
                rows={models.map((v, i) => {
                  const z = s.scores[1][horizon][i];
                  return [
                    <button className="link" onClick={() => choose(i)}>
                      {v}
                      {i === s.winner ? " ★" : ""}
                    </button>,
                    f(z[0]),
                    pct(z[2]),
                    f(z[1]),
                    f(z[3]),
                    fmt(z[4], 2),
                  ];
                })}
              />
            </section>
          </>
        );
      case 3:
        return (
          <>
            <div className="line">
              <h1>{t("Que reste-t-il en stock ?", "What is left?")}</h1>
              {sku}
            </div>
            {settings}
            <section>
              <div className="line">
                {mo}
                <button className="outline" onClick={() => play(!playing)}>
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                  {t("Défilement", "Playback")}
                </button>
              </div>
              <div key={month + ":" + j} className="math">
                {[
                  t("Départ net", "Net opening"),
                  t("Production", "Made"),
                  t("Commandes", "Orders"),
                  t("Solde", "Balance"),
                ].map((a, i) => (
                  <div key={a}>
                    <small>{a}</small>
                    <strong>
                      {["", "+ ", "− ", "= "][i]}
                      {f(
                        [
                          left,
                          made(p, month, j),
                          p.demand[month][j],
                          p.stock[month][j] - p.late[month][j],
                        ][i],
                      )}
                    </strong>
                  </div>
                ))}
              </div>
              <p>
                {t(
                  "Une valeur négative représente des commandes en retard. Le stock prévu tient compte de la production du mois et des retards précédents.",
                  "A negative balance means orders are late. Each month includes production and previous delays.",
                )}
              </p>
            </section>
            <section>
              <h2>{t("Si les ventes changent", "If sales change")}</h2>
              <p>
                {t(
                  "Dans 8 simulations sur 10 environ, le solde se situe entre les colonnes basse et haute.",
                  "In roughly eight out of ten trials, the balance falls between the low and high columns.",
                )}
              </p>
              <Table
                heads={[
                  pallet,
                  t("Cible de réserve", "Reserve target"),
                  t("Bas", "Low"),
                  t("Médiane", "Middle"),
                  t("Haut", "High"),
                ]}
                rows={ids.map((m) => [
                  months[m],
                  f(Math.round((p.demand[m][j] * buffer) / 100)),
                  ...p.bands.map((z) => f(z[m][j])),
                ])}
              />
            </section>
          </>
        );
      case 4:
        return (
          <>
            <div className="line">
              <h1>
                {t(
                  "Que doit fabriquer chaque ligne ?",
                  "What should each line make?",
                )}
              </h1>
              {csv}
            </div>
            {settings}
            <section>
              <h2>
                {t(
                  "Temps utilisé sur la ligne commune",
                  "Hours on the shared line",
                )}
              </h2>
              <p>
                {t(
                  "Chaque huile possède sa ligne. Une machine commune, appelée SIPA, peut aider les trois. Le gris indique le temps libre après une marge de réglage.",
                  "Each oil has its own line. A shared machine called SIPA can help all three. Grey shows spare time after a setup allowance.",
                )}
              </p>
              <div className="legend">
                {labels.map((a, i) => (
                  <span key={a}>
                    <i style={{ background: colors[i] }} />
                    {a}
                  </span>
                ))}
              </div>
              {ids.map((m) => (
                <div key={m} className="stack">
                  <div className="line">
                    {months[m]}
                    <b>
                      {fmt(p.hours[m], 1)} / {p.available[m]} h
                    </b>
                  </div>
                  <div>
                    {ids.map((i) => (
                      <i
                        key={i}
                        style={{
                          width:
                            (100 * p.flex[m][i]) /
                              products[i].sipa /
                              p.available[m] +
                            "%",
                          background: colors[i],
                        }}
                        title={
                          labels[i] +
                          " · " +
                          fmt(p.flex[m][i] / products[i].sipa, 1) +
                          " h"
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </section>
            <section>
              <h2>
                {t("Plan mensuel en palettes", "Monthly plan in pallets")}
              </h2>
              <Table
                heads={headers.slice(0, 7)}
                rows={planRows.map((r) =>
                  r.slice(0, 7).map((a) => (typeof a === "number" ? f(a) : a)),
                )}
              />
              <p>
                {t(
                  "Le calcul autorise des retards. Une ligne pleine peut donc laisser des commandes en attente. Écart du solveur",
                  "Late orders are allowed when lines are full. Solver gap",
                )}{" "}
                · {fmt(p.gap * 100, 4)} %
              </p>
            </section>
          </>
        );
      case 5:
        return (
          <>
            <div className="line">
              <h1>
                {t(
                  "Combien de bouteilles prévoir ?",
                  "How many bottles do we need?",
                )}
              </h1>
              {sku}
            </div>
            {settings}
            <section>
              <div className="line">
                {mo}
                <button className="link" onClick={() => count(null)}>
                  <RotateCcw size={16} />
                  {t("Reprendre le plan", "Use plan")}
                </button>
              </div>
              <label className="field">
                {t("Palettes à fabriquer", "Pallets to make")}
                <input
                  type="number"
                  min="0"
                  max="100000"
                  value={quantity}
                  onChange={(e) =>
                    count(
                      Math.min(
                        100000,
                        Math.max(0, Math.floor(+e.target.value)),
                      ),
                    )
                  }
                />
              </label>
              <div className="math">
                <div>
                  <small>{t("Palettes", "Pallets")}</small>
                  <strong>{f(quantity)}</strong>
                </div>
                <div>
                  <small>
                    {t("Bouteilles par palette", "Bottles per pallet")}
                  </small>
                  <strong>× {product.bottles}</strong>
                </div>
                <div>
                  <small>
                    {t("Bouteilles nécessaires", "Bottles required")}
                  </small>
                  <strong>= {f(quantity * product.bottles)}</strong>
                </div>
              </div>
              <p>
                {t("Il faut également ", "You also need ")}
                <b>{fmt((quantity * product.oil_kg) / 1000, 2)} t</b>
                {t(
                  " d’huile. Modifier cette quantité ne change pas le plan.",
                  " of oil. This quick calculation leaves the plan unchanged.",
                )}
              </p>
              <label className="field">
                {t(
                  "Bouteilles disponibles en % du besoin",
                  "Bottles available as % of need",
                )}{" "}
                · {budget}%
                <input
                  type="range"
                  min="50"
                  max="110"
                  value={budget}
                  onChange={(e) => setBudget(+e.target.value)}
                />
              </label>
              <p>
                {t(
                  "Palettes bloquées faute de bouteilles",
                  "Pallets blocked by missing bottles",
                )}{" "}
                ·{" "}
                <b>
                  {f(
                    Math.max(
                      0,
                      quantity - Math.floor((quantity * budget) / 100),
                    ),
                  )}
                </b>
              </p>
            </section>
            <section>
              <h2>{t("Besoins du plan de production", "Plan requirements")}</h2>
              <Table
                heads={[headers[0], headers[1], ...headers.slice(7)]}
                rows={planRows.map((r) => [
                  ...r.slice(0, 2),
                  ...r.slice(7).map((v) => f(+v)),
                ])}
              />
            </section>
          </>
        );
      case 6:
        return (
          <>
            <div className="line">
              <h1>
                {t("Et si les commandes changent ?", "What if orders change?")}
              </h1>
              <button className="outline" onClick={reset}>
                <RotateCcw size={16} />
                {t("Réinitialiser", "Reset")}
              </button>
            </div>
            <section className="opts">
              <div>
                <h3>{t("Commandes", "Orders")}</h3>
                {entries([-10, 0, 10, 20, 30, 40], shock, demand)}
                <small>
                  {t(
                    "Par rapport aux prévisions de 2018",
                    "Compared with the 2018 forecasts",
                  )}
                </small>
              </div>
              <div>
                <h3>{t("Capacité de production", "Factory capacity")}</h3>
                {entries([-30, -20, -10, 0, 10], change, capacity)}
                <small>
                  {t(
                    "Temps disponible sur toutes les lignes",
                    "Time available on all lines",
                  )}
                </small>
              </div>
              <div>
                <h3>{t("Réserve visée", "Target reserve")}</h3>
                {entries(buffers, buffer, reserve, (x) => x + "%")}
                <small>
                  {t(
                    "Stock souhaité en fin de mois, en % des commandes",
                    "Extra stock desired at month end, as % of orders",
                  )}
                </small>
              </div>
            </section>
            {stats}
            <section>
              <div className="line">
                <h2>
                  {t("Quatre décisions possibles", "Four possible decisions")}
                </h2>
                <button className="outline" onClick={() => setPin(p)}>
                  {t("Garder pour comparer", "Pin for comparison")}
                </button>
              </div>
              <p>
                {takeaway}{" "}
                {t(
                  "★ Coût moyen le plus bas. Cliquez sur une réserve pour la sélectionner.",
                  "★ Lowest mean cost. Choose a reserve to see its effect.",
                )}
              </p>
              {comparison}
              {pin && (
                <div className="note">
                  {t("Choix conservé", "Pinned")} · {signs(pin.shock)} /{" "}
                  {signs(pin.change)} / {pin.buffer}% · {money(pin.cost)} ·{" "}
                  {pct(pin.fill)}
                  <br />
                  {t(
                    "Écart de coût du choix actuel",
                    "Current cost difference",
                  )}{" "}
                  · {money(p.cost - pin.cost)}{" "}
                  <button className="link" onClick={() => setPin(null)}>
                    {t("Effacer", "Clear")}
                  </button>
                </div>
              )}
            </section>
            <section>
              <div className="line">
                <h2>
                  {t(
                    "Le choix change-t-il si les prix changent ?",
                    "Would different prices change the decision?",
                  )}
                </h2>
                <button
                  className="outline"
                  onClick={() => {
                    fee(1800);
                    storage(100);
                  }}
                >
                  <RotateCcw size={16} />
                  {t("Prix initiaux", "Default prices")}
                </button>
              </div>
              <p>
                {t(
                  "Ce graphique seul recalcule le coût des quatre plans déjà établis. Un point vert offre plus de livraisons à temps ou un coût plus bas sans perdre sur l’autre critère. Les plans identiques se superposent.",
                  "This chart alone reprices four fixed plans. A green dot means no other choice beats it on cost or service without giving something up. Identical choices overlap.",
                )}
              </p>
              <div className="actions">
                <label className="field">
                  {t("Stockage", "Storage")} · {holding} DA
                  <input
                    type="range"
                    min="0"
                    max="800"
                    step="25"
                    value={holding}
                    onChange={(e) => storage(+e.target.value)}
                  />
                </label>
                <label className="field">
                  {t("Retard", "Delay")} · {lateFee} DA
                  <input
                    type="range"
                    min="0"
                    max="4000"
                    step="100"
                    value={lateFee}
                    onChange={(e) => fee(+e.target.value)}
                  />
                </label>
              </div>
              <p>
                {t(
                  "Par palette et par mois. Le choix le moins cher vise ",
                  "Per pallet per month. The cheapest target is ",
                )}
                <b>
                  {ranked[0].b}% · {money(ranked[0].price)}
                </b>
              </p>
              <div className="graph">
                <svg
                  viewBox="0 0 740 178"
                  style={{ maxHeight: 230 }}
                  aria-label="Cost vs service"
                >
                  {[0, 0.5, 1].map((i) => (
                    <g key={i}>
                      <path
                        d={"M72 " + (130 - i * 110) + "h600"}
                        stroke="#d9e3db"
                        strokeDasharray="4 3"
                      />
                      <text x="5" y={134 - i * 110}>
                        {pct(lo + i * dy)}
                      </text>
                      <text textAnchor="middle" x={72 + 600 * i} y="162">
                        {money(min + i * dx)}
                      </text>
                    </g>
                  ))}
                  {ranked.map((r) => {
                    const efficient = !ranked.some(
                      (z) =>
                        z.price <= r.price &&
                        z.fill >= r.fill &&
                        (z.price < r.price || z.fill > r.fill),
                    );
                    return (
                      <g
                        key={r.b}
                        transform={
                          "translate(" +
                          (72 + (600 * (r.price - min)) / dx) +
                          " " +
                          (130 - (110 * (r.fill - lo)) / dy) +
                          ")"
                        }
                        style={{ cursor: "pointer" }}
                        onClick={() => reserve(r.b)}
                      >
                        <circle
                          r={buffer === r.b ? 9 : 6}
                          fill={efficient ? "#09776b" : "#a0aeb2"}
                          stroke="white"
                          strokeWidth={2}
                        />
                        <text x="12" y="5">
                          {r.b}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <Table
                heads={[
                  t("Réserve", "Reserve"),
                  t("Coût recalculé", "Repriced cost"),
                  t("Livré à temps", "On time"),
                ]}
                rows={ranked.map((r) => [
                  r.b + "%",
                  money(r.price),
                  pct(r.fill),
                ])}
              />
            </section>
            <div className="two">
              <section>
                <h2>
                  {t(
                    "Du moins cher au plus cher",
                    "From cheapest to most expensive",
                  )}
                </h2>
                <p>
                  {t(
                    "Les 10 000 essais sont classés par coût. Chaque point marque un pas de 5 % dans le classement.",
                    "10,000 trials ranked by cost. Each point moves five percentage points through the ranking.",
                  )}
                </p>
                <Chart
                  lists={[p.dist.map((v) => v / 1e6)]}
                  names={[t("Coût simulé", "Simulated cost")]}
                  ticks={p.dist.map((_, i) => i * 5 + "%")}
                  unit="M DA"
                  fmt={(v) => fmt(v, 1)}
                  tip={table}
                />
              </section>
              <section>
                <h2>{t("Si tout se passe mal", "When things go wrong")}</h2>
                <div className="big">{money(p.tail)}</div>
                <p>
                  {t(
                    "Coût moyen des 500 essais les plus chers.",
                    "Average cost of the 500 most expensive trials.",
                  )}
                </p>
                <p>
                  {pct(p.overflow)}{" "}
                  {t(
                    "des essais nécessitent un espace de stockage supplémentaire.",
                    "of trials require extra storage space.",
                  )}
                </p>
                <button className="link" onClick={() => go(4)}>
                  {t("Vérifier les capacités", "Check capacity")}
                  <ArrowRight size={16} />
                </button>
              </section>
            </div>
          </>
        );
      case 7:
        return (
          <>
            <div className="line">
              <h1>{t("Note de décision", "Decision brief")}</h1>
              <div className="actions">
                {csv}
                <button className="outline" onClick={() => window.print()}>
                  <Printer size={16} />
                  PDF
                </button>
              </div>
            </div>
            <h3>{context}</h3>
            {settings}
            {stats}
            <section>
              <h2>{sentence}</h2>
              <p>{takeaway}</p>
              <p>
                {t(
                  "Une seule palette en retard suffit pour compter un essai avec rupture. Le volume livré à temps peut donc rester élevé.",
                  "Even one late pallet counts as a shortage. Most volume can still be served on time.",
                )}
              </p>
              {comparison}
            </section>
            <section>
              <h2>{t("Quantités à produire", "Pallets to produce")}</h2>
              <Table
                heads={[pallet, ...months, t("Total", "Total")]}
                rows={ids.map((i) => [
                  labels[i],
                  ...ids.map((m) => f(made(p, m, i))),
                  f(sum(ids.map((m) => made(p, m, i)))),
                ])}
              />
              <p>
                {t(
                  "Avant toute décision réelle, vérifier les heures par ligne, les commandes non servies et le coût des retards. Ces coûts sont fictifs.",
                  "Before acting, verify hours per line, unfilled orders and delay costs. All prices here are illustrative.",
                )}
              </p>
            </section>
            <section>
              <h2>{t("Scénario et données", "Scenario and data")}</h2>
              <p>
                {t(
                  "Les coûts couvrent le stockage, les retards et la ligne commune. Les ventes de 2014 à 2017 servent à représenter l’incertitude autour des prévisions publiées pour 2018.",
                  "Costs cover storage, delays and shared production. Sales from 2014 to 2017 inform uncertainty around published forecasts for 2018.",
                )}
              </p>
              <div className="actions">
                <button
                  className="outline"
                  onClick={() =>
                    save("scenario.json", JSON.stringify(p, null, 2))
                  }
                >
                  JSON
                </button>
                <a href={home + "/tree/main/reports"}>Excel & PDF ↗</a>
              </div>
            </section>
          </>
        );
      default:
        return (
          <>
            <h1>
              {t(
                "D’où viennent les chiffres ?",
                "Where do the numbers come from?",
              )}
            </h1>
            {[
              [
                t("Ventes observées", "Observed sales"),
                t(
                  "Les trois huiles ont chacune 48 mois de ventes. Les 12 totaux annuels concordent avec les annexes. Les ventes ne révèlent pas les demandes refusées.",
                  "Each oil has 48 months of sales. All 12 yearly sums match the appendices. Sales do not reveal rejected orders.",
                ),
              ],
              [
                t("Prévisions publiées", "Published forecasts"),
                t(
                  "Pour mai à juillet 2018, le mémoire indique les commandes attendues et le stock initial. Les ventes réelles de ces mois sont inconnues ici. Le test de nos modèles porte sur 2017.",
                  "For May to July 2018 the study gives expected orders and opening stock. Actual sales for these months are unavailable here. Our own forecast test uses 2017.",
                ),
              ],
              [
                t("Hypothèses de travail", "Working assumptions"),
                t(
                  "Chaque ligne dédiée dispose de 360 heures par mois. La ligne commune réserve 10 heures aux changements. Chaque palette restante coûte 100 DA par mois, chaque palette en retard 1 800 DA. La ligne commune coûte 12 000 DA par produit actif et par mois plus 30 DA par palette. Dépasser 6 000 palettes par huile ajoute 300 DA par palette excédentaire et par mois.",
                  "Each dedicated line has 360 hours a month. The shared line reserves 10 hours for setup. Monthly holding costs 100 DA per pallet and delays cost 1,800 DA. Shared production costs 12,000 DA per active product per month plus 30 DA per pallet. Above 6,000 pallets per oil, excess storage adds 300 DA per pallet per month.",
                ),
              ],
              [
                t("Pourquoi 10 000 essais ?", "Why 10,000 trials?"),
                t(
                  "On rejoue les erreurs de prévision de 24 mois en gardant les trois huiles ensemble. Les mêmes tirages servent à comparer les plans. Répéter les essais ne crée pas de nouvelles observations.",
                  "We replay forecast misses from 24 months, keeping the three oils together. Plans face the same draws. Repetition does not create new observations.",
                ),
              ],
              [
                t("Pour aller plus loin", "Read further"),
                t(
                  "Le code compare sept méthodes de prévision. Le plan répartit ensuite la production en respectant le temps disponible. Le simulateur charge 120 calculs préparés, sans connexion aux systèmes de Cevital.",
                  "The code compares seven forecast methods. A planner allocates output within available hours. The simulator loads 120 precomputed plans and has no connection to Cevital systems.",
                ),
              ],
            ].map(([a, b]) => (
              <section key={a}>
                <h2>{a}</h2>
                <p>{b}</p>
              </section>
            ))}
            <div className="actions">
              <a href={source}>{t("Mémoire original", "Original study")} ↗</a>
              <a href={home + "/blob/main/METHODS.md"}>
                {t("Méthode détaillée", "Methods")} ↗
              </a>
              <a href={home}>GitHub ↗</a>
            </div>
          </>
        );
    }
  };
  return (
    <>
      <aside className={drawer ? "open" : ""}>
        <div className="brand">
          <span>
            <Layers3 size={24} />
          </span>
          Atelier{" "}
          <button
            className="phone"
            onClick={() => open(false)}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        <nav>{menu}</nav>
        <a className="repo" href={home}>
          GitHub <ArrowUpRight size={16} />
        </a>
      </aside>
      <main>
        <header>
          <div className="actions">
            <button
              className="phone"
              aria-label="Menu"
              onClick={() => open(true)}
            >
              <Menu />
            </button>
            <b>Cevital</b>
            <ChevronRight size={14} />
            <span>{tabs[page]}</span>
          </div>
          <div className="actions">
            <button onClick={() => guide.current?.showModal()}>
              <CircleHelp size={17} />
              {t("Guide", "Guide")}
            </button>
            <button onClick={() => lang(!en)}>
              <Globe2 size={16} />
              {en ? "FR" : "EN"}
            </button>
          </div>
        </header>
        <article key={page}>
          {page > 0 && (
            <small className="eyebrow">
              {[1, 2].includes(page)
                ? t("Historique • 2014 – 2017", "History • 2014 – 2017")
                : page === 8
                  ? mode
                  : sim + " • " + scope}
            </small>
          )}
          {pageContent()}
          <footer>
            {mode} · Béjaïa, Algérie ·{" "}
            {t(
              "Coûts fictifs, données historiques",
              "Illustrative costs, historical data",
            )}{" "}
            <a href={source}>Source ↗</a>
          </footer>
        </article>
      </main>
      <dialog ref={guide}>
        <div className="line">
          <h2>{t("Votre première décision", "Your first decision")}</h2>
          <button aria-label="Close" onClick={() => guide.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          {t(
            "Une palette est un lot de bouteilles transportées ensemble. Imaginez 100 palettes commandées. Avec 20 en stock et 70 fabriquées ce mois-ci, il en manque 10.",
            "A pallet is a batch of bottles moved together. Imagine orders for 100 pallets. With 20 in storage and 70 made this month, you are 10 short.",
          )}
        </p>
        <p>
          {t(
            "Dans le simulateur, passez de 0 % à 15 % de réserve. Observez le risque de manque et le coût. Puis augmentez les commandes de 20 %. La réserve reste-t-elle possible ?",
            "In the simulator, move the reserve from 0% to 15%. Watch shortage risk and cost. Then increase orders by 20%. Can the factory still build a reserve?",
          )}
        </p>
        <button
          className="primary"
          onClick={() => {
            reset();
            reserve(0);
            guide.current?.close();
            go(6);
          }}
        >
          {t("Essayer avec 0 %", "Try 0%")}
          <ArrowRight size={16} />
        </button>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
