"""Run against the local production build. Capture reproducible portfolio views."""

from playwright.sync_api import sync_playwright
import os, subprocess, time, sys


def exercise(t):
    errors = []
    t.on("pageerror", lambda error: errors.append(str(error)))
    for width in [390, 1440]:
        t.set_viewport_size({"width": width, "height": 1010})
        for i in range(9):
            t.goto("http://127.0.0.1:8123/#" + str(i))
            t.wait_for_timeout(240)
            assert (
                t.locator("h1").is_visible()
                and t.evaluate("document.documentElement.scrollWidth") <= width
            )
            if width == 1440 and i in [0, 2, 3, 4, 5, 6]:
                t.screenshot(
                    path="assets/"
                    + [
                        "overview",
                        "",
                        "forecast",
                        "stock",
                        "production",
                        "materials",
                        "scenario",
                    ][i]
                    + ".jpg",
                    quality=88,
                )

    def btn(name):
        t.get_by_role("button", name=name, exact=True).first.click(timeout=3000)

    t.goto("http://127.0.0.1:8123/?lang=en#0")
    btn("Guide")
    btn("Try 0%")
    assert "94.6" in t.locator(".stats").inner_text()
    btn("15%")
    assert "98.3" in t.locator(".stats").inner_text()
    btn("Pin for comparison")
    btn("+20%")
    assert "78.6" in t.locator(".stats").inner_text()
    btn("Reset")
    btn("Materials")
    t.locator("input[type=number]").fill("1000")
    assert "168,000" in t.locator(".math").inner_text()
    btn("Forecasts")
    btn("Band 95 %")
    btn("Reveal actual sales")
    btn("Inventory")
    btn("June")
    btn("Production")
    with t.expect_download(timeout=4000) as f:
        btn("CSV")
    assert len(f.value.path().read_text().splitlines()) == 10
    btn("Report")
    t.pdf(
        path="reports/Decision.pdf",
        format="A4",
        print_background=True,
        margin={k: "12mm" for k in ["top", "bottom", "left", "right"]},
    )
    assert not errors, errors


if __name__ == "__main__":
    server = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "http.server",
            "8123",
            "--bind",
            "127.0.0.1",
            "--directory",
            "docs",
        ],
        stderr=subprocess.DEVNULL,
    )
    try:
        time.sleep(0.5)
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
            exercise(b.new_page(reduced_motion="reduce"))
            b.close()
            print(
                "All nine routes, both layouts, English guide, stress test, material conversion and CSV passed"
            )
    finally:
        server.terminate()
