"""Business workbook. Blue inputs reprice fixed plans and recalculate order rules."""

import json
from pathlib import Path
import pandas as pd
import xlsxwriter
from .tables import data, plans


def build():
    exp = json.loads(Path("data/exposure.json").read_text())
    book = xlsxwriter.Workbook("reports/Cevital_Inventory_Planning.xlsx")
    title = book.add_format(
        dict(
            bg_color="#103D38",
            font_color="white",
            bold=True,
            font_size=16,
            valign="vcenter",
        )
    )
    sub = book.add_format(
        dict(font_color="#245951", bg_color="#DDF4E9", valign="vcenter", text_wrap=True)
    )
    head = book.add_format(
        dict(font_color="white", bg_color="#087567", bold=True, valign="vcenter")
    )
    num = book.add_format(dict(num_format="#,##0", font_color="#1F5149"))
    inp = book.add_format(
        dict(num_format="#,##0", font_color="#09599A", bg_color="#E2F1FF", bold=True)
    )

    def page(name, caption, note, n):
        w = book.add_worksheet(name)
        w.hide_gridlines(2)
        w.set_landscape()
        w.fit_to_pages(1, 0)
        w.freeze_panes(4, 1)
        w.set_column(0, n - 1, 19)
        w.set_row(0, 36)
        w.set_row(1, 33)
        w.merge_range(0, 0, 0, n - 1, caption, title)
        w.merge_range(1, 0, 1, n - 1, note, sub)
        w.set_row(3, 25)
        w.set_default_row(20)
        return w

    first = page(
        "Décision",
        "Béjaïa    /    Quel stock garder ?",
        "Mai à juillet 2018   •   Étude indépendante   •   10 000 essais par plan. Les prix en bleu sont fictifs. Les modifier recalcule les coûts des plans fixes.",
        7,
    )
    first.write_row(
        3,
        0,
        [
            "Réserve (%)",
            "Coût moyen DA",
            "Livré (%)",
            "Manque (%)",
            "Espace + (%)",
            "Stock moyen",
            "Écart vs 0 %",
        ],
        head,
    )
    ref = next(p for p in plans if p["shock"] == p["change"] == p["buffer"] == 0)
    for r, i in enumerate(
        [i for i, p in enumerate(plans) if p["change"] == p["shock"] == 0], 5
    ):
        p = plans[i]
        first.write_row(
            r - 1,
            0,
            [p[k] for k in ["buffer", "cost", "fill", "risk", "overflow", "meanStock"]],
        )
        first.write_formula("B" + str(r), f"=Scénarios!L{i + 5}", num, p["cost"])
        first.write_formula("G" + str(r), f"=$B$5-B{r}", num, ref["cost"] - p["cost"])
    first.conditional_format("B5:B8", {"type": "data_bar", "bar_color": "#A6DDC9"})
    first.write_row(10, 0, ["Tarif", "DA", "Unité"], head)
    for r, (k, v, u) in enumerate(
        [
            ("Stockage", 100, "par palette et par mois"),
            ("Retard", 1800, "par palette et par mois"),
            ("Dépassement", 300, "par palette au-delà de la limite et par mois"),
            ("Lancement", 12000, "par produit actif sur la ligne commune et par mois"),
            ("Ligne commune", 30, "par palette fabriquée sur cette ligne"),
        ],
        11,
    ):
        first.write(r, 0, k)
        first.write(r, 1, v, inp)
        first.merge_range(r, 2, r, 6, u, sub)
    first.data_validation(
        "B12:B16",
        dict(validate="integer", criteria="between", minimum=0, maximum=1000000),
    )
    for r, note in enumerate(
        [
            "Livré = part des palettes servies à temps. Manque = fréquence des essais avec au moins une palette en retard.",
            "Espace + = fréquence de dépassement de 6 000 palettes pour une huile. Le stock moyen regroupe les trois huiles.",
            "Écart positif = coût évité dans la simulation. Les ventes observées s’arrêtent en 2017. Les montants sont hypothétiques.",
        ],
        18,
    ):
        first.merge_range(r, 0, r, 6, note, sub)
        first.set_row(r, 30)
    w = page(
        "Scénarios",
        "120 plans    /    Coûts variables",
        "Variation en % des commandes et de la capacité. D à H donnent les quantités moyennes à multiplier par les prix de la feuille Décision.",
        12,
    )
    w.write_row(
        3,
        0,
        [
            "Commandes %",
            "Capacité %",
            "Réserve %",
            "Stockage",
            "Retard",
            "Dépassement",
            "Lancement",
            "Commune",
            "Livré %",
            "Manque %",
            "Espace + %",
            "Coût moyen DA",
        ],
        head,
    )
    for r, (p, e) in enumerate(zip(plans, exp), 5):
        w.write_row(
            r - 1,
            0,
            [
                p["shock"],
                p["change"],
                p["buffer"],
                *e,
                p["fill"],
                p["risk"],
                p["overflow"],
            ],
        )
        w.write_formula(
            "L" + str(r),
            "=ROUND("
            + "+".join(
                f"{col}{r}*'Décision'!$B${k}" for k, col in enumerate("DEFGH", 12)
            )
            + ",0)",
            num,
            p["cost"],
        )
    w.autofilter("A4:L124")
    w = page(
        "Besoins",
        "Conditionnement    /    Calcul par palette",
        "Changez le nombre de palettes en bleu. Les résultats donnent les besoins bruts, avant déduction des achats déjà réalisés.",
        6,
    )
    w.write_row(
        3,
        0,
        ["Huile", "Palettes", "Bouteilles / pal.", "kg / pal.", "Bouteilles", "Tonnes"],
        head,
    )
    for r, p in enumerate(data["products"], 5):
        w.write_row(r - 1, 0, [p["product"], 1000, p["bottles"], p["oil_kg"]])
        w.write("B" + str(r), 1000, inp)
        w.write_formula("E" + str(r), f"=B{r}*C{r}", num, p["bottles"] * 1000)
        w.write_formula("F" + str(r), f"=B{r}*D{r}/1000", None, p["oil_kg"])
    w.data_validation(
        "B5:B7",
        dict(validate="integer", criteria="between", minimum=0, maximum=1000000),
    )
    for name, source, note in [
        ("Ventes", "sales", "Tableaux III.1 à III.3 • ventes mensuelles en palettes"),
        (
            "Prévisions",
            "forecasts",
            "Test 2017 • prévisions à un mois. Filtrer par méthode avant de sommer.",
        ),
        (
            "Plan",
            "production",
            "Plan simulé • réserve visée 15 % • quantités en palettes",
        ),
        (
            "Matières",
            "material_needs",
            "Besoins bruts du plan à 15 % • unités, kg et heures",
        ),
        (
            "Achats",
            "purchasing",
            "Illustration distincte • commandes de bouteilles en équivalents palettes",
        ),
        ("Contrôle", "audit", "Totaux calculés et publiés • annexes 3 à 5"),
    ]:
        df = pd.read_csv("data/" + source + ".csv")
        w = page(name, "Atelier    /    " + name, note, len(df.columns))
        w.add_table(
            3,
            0,
            len(df) + 3,
            len(df.columns) - 1,
            {
                "columns": [{"header": c} for c in df.columns],
                "data": df.values.tolist(),
                "style": "Table Style Medium 4",
            },
        )
    w = page(
        "Historique",
        "Ventes observées    /    2014 – 2017",
        "Palettes vendues par mois et par huile",
        10,
    )
    df = (
        pd.read_csv("data/sales.csv")
        .pivot(index="month", columns="product", values="pallets")
        .reset_index()
    )
    w.write_row(3, 0, df.columns, head)
    for i, row in enumerate(df.values.tolist(), 4):
        w.write_row(i, 0, row)
    chart = book.add_chart({"type": "line"})
    for i, col in enumerate(["#087567", "#CC7B27", "#5375BA"], 1):
        chart.add_series(
            {
                "name": df.columns[i],
                "categories": ["Historique", 4, 0, 51, 0],
                "values": ["Historique", 4, i, 51, i],
                "line": {"color": col, "width": 2},
            }
        )
    chart.set_size({"width": 680, "height": 365})
    chart.set_legend({"position": "bottom"})
    chart.set_x_axis({"interval_unit": 8})
    w.insert_chart("E5", chart)
    book.close()


if __name__ == "__main__":
    build()
