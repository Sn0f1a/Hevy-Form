"""Run from the repository root with Playwright and Chromium. Synthetic Hevy data only."""
import json
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import sys
from threading import Thread
from urllib.parse import urlsplit, parse_qs

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if output:
    output.mkdir(parents=True, exist_ok=True)
routes = {r["source"]: r["destination"] for r in json.loads((root / "vercel.json").read_text())["rewrites"]}


class Serve(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        self.path = routes.get(path, path)
        super().do_GET()


def api(route):
    assert route.request.method == "GET"
    url = urlsplit(route.request.url)
    titles = ["Bench Press (Barbell)", "Squat (Bodyweight)", "Bicep Curl (Dumbbell)",
              "Squat (Smith Machine)", "Pull Up (Weighted)", "Bicep Curl (Cable)"]
    if url.path == "/api/exercises":
        templates = [{"id": str(i), "title": title, "custom": False} for i, title in enumerate(titles)]
        templates.append(dict(id="6", title="Kettlebell Deadlift", custom=True,
                              equipment="kettlebell", type="weight_reps"))
        route.fulfill(json={"items": templates, "pages": 1})
    elif url.path == "/api/lift":
        i = int(parse_qs(url.query)["id"][0])

        def row(kg):
            return dict(kg=kg, reps=9, date="2025-08-03T10:00:00Z", workout="Test session", id="test")
        route.fulfill(json={"unit": "kg", "pr": row([135, 0, 22.5, 120, 40, 0, 24][i]) if i != 5 else None,
                            "last": row(10 if i > 1 else 100) if i < 5 else None})
    else:
        route.fulfill(json={"items": [], "pages": 1})


def check(browser, base, width):
    errors = []
    page = browser.new_page(viewport={"width": width, "height": 844 if width < 600 else 950},
                            reduced_motion="reduce")
    page.set_default_timeout(60000)
    expect.set_options(timeout=30000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:280]) if m.type == "error" else None)
    page.route("**/api/**", api)
    loc = page.locator
    page.goto(base + "/app#home")
    expect(loc(".pill")).to_contain_text("Connected")

    def capture(name):
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        assert not errors, errors
        if output:
            page.screenshot(path=str(output / f"{width}-{name}.png"))
        print(width, name, "OK", flush=True)

    def load():
        return loc(".moveDialog hf-model").evaluate("el => el.hfLoad")

    capture("home")
    loc("nav button").filter(has_text="Exercises").click()
    loc(".search input").fill("Squat (Bodyweight)")
    # Other variants also end with "Squat (Bodyweight)". Match the leading
    # title separately from the small tracking label in the same button.
    squat = loc(".entry").filter(has_text=re.compile(r"^Squat \(Bodyweight\)"))
    expect(squat).to_have_count(1)
    squat.click()
    expect(loc(".moveTop")).to_contain_text("MOTION 4.2.2")
    loc(".moveDialog .close").click()
    for name in ["Bench Press (Barbell)", "Biceps Curl (Dumbbell)", "Squat (Smith Machine)",
                 "Pull-Up (Weighted)", "Biceps Curl (Cable)"]:
        loc(".search input").fill(name)
        loc(".entry").filter(has_text=re.compile("^" + re.escape(name))).click()
        expect(loc("#moveTitle")).to_have_text(name)
        if name.endswith("(Cable)"):
            expect(loc(".emptyLift")).to_contain_text("Example load")
            assert not loc(".liftValue").count()
        else:
            expect(loc(".liftValue")).to_be_visible()
            if name.startswith("Bench"):
                assert load()["plates"] == [25, 25, 5, 2.5]
                loc(".liftValue").click()
                expect(loc(".liftDetails a")).to_have_attribute("href", "https://hevy.com/workout/test")
                loc(".moveDialog canvas").wait_for()
                capture("pr")
                loc(".liftModes button").nth(1).click()
                assert load()["plates"] == [20, 20]
                loc(".liftRow select").select_option("lb")
                assert not load()["exact"]
                capture("last")
            elif name.startswith("Biceps"):
                assert load()["weight"] == 22.5
                loc(".liftValue").click()
                loc(".liftDetails select").select_option("pair")
                assert load()["weight"] == 11.25
            elif name.startswith("Squat"):
                assert not load()["exact"]
                loc(".liftDetails input").fill("20")
                assert load()["plates"] == [25, 25]
            elif name.startswith("Pull"):
                assert load()["plates"] == [20, 20]
        loc(".moveDialog .close").click()
        print(width, name, "OK", flush=True)
    loc(".search input").fill("Deadlift (Kettlebell)")
    loc(".entry").filter(has_text=re.compile(r"^Deadlift \(Kettlebell\)")).click()
    expect(loc(".emptyLift")).to_contain_text("Example load")
    loc(".liftSource select").select_option("6")
    expect(loc(".liftValue")).to_contain_text("24 kg")
    assert load()["weight"] == 24
    capture("custom")
    loc(".liftSource select").select_option("")
    expect(loc(".emptyLift")).to_contain_text("Example load")
    assert load() is None
    loc(".moveDialog .close").click()
    page.goto(base + "/app/motion?exercise=Bodyweight%20squat")
    expect(loc("#exercise")).to_have_value("Bodyweight squat")
    expect(loc("#exercise option:checked")).to_have_text("Squat (Bodyweight)")
    capture("motion")
    page.close()


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Serve, directory=root / "public")) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=shutil.which("chromium"), headless=True,
                                         args=["--enable-unsafe-swiftshader"])
            for width in [390, 1366]:
                check(browser, f"http://127.0.0.1:{server.server_port}", width)
            browser.close()
    finally:
        server.shutdown()
