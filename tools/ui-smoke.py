"""Exercise the shipped UI in Chromium with local synthetic data and no Hevy writes."""
from datetime import datetime, timedelta, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import sys
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

repo = Path(__file__).resolve().parents[1]
routes = {r["source"]: r["destination"] for r in json.loads((repo / "vercel.json").read_text())["rewrites"]}
output = Path(sys.argv[1]) if len(sys.argv)>1 else None
if output:
    output.mkdir(parents=True, exist_ok=True)

class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        path = urlsplit(self.path).path
        self.path = routes.get(path, path)
        super().do_GET()

def exercise_ui(browser, base, size, motion):
    w, h = size
    page = browser.new_page(viewport={"width":w,"height":h}, reduced_motion=motion,
                            is_mobile=w<600,has_touch=w<600)
    page.set_default_timeout(60000)
    expect.set_options(timeout=30000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:280]) if m.type=="error" else None)
    library = [{"id":"a","title":"Bench Press","muscle":"chest","equipment":"barbell","custom":False},
               {"id":"b","title":"Shoulder Press","muscle":"shoulders","equipment":"dumbbell","custom":False}]
    templates = [{"id":"a","primary":"chest","secondary":["shoulders"]},
                 {"id":"b","primary":"shoulders","secondary":[]}]
    workouts = [{"id":"local","title":"Test","date":(datetime.now(timezone.utc)-timedelta(hours=3)).isoformat(),
                 "exercises":[{"id":"a","name":"Bench press","sets":9,"failureSets":1}]}]
    def api(route):
        url = route.request.url
        if "/api/feedback" in url:
            assert json.loads(route.request.post_data)["message"]=="Local demo"
            route.fulfill(json={"sent":True})
        else:
            assert route.request.method=="GET",url
            items = library if "/api/exercises" in url else templates if "kind=templates" in url else workouts
            route.fulfill(json={"items":items, "pages":1})
    page.route("**/api/**",api)
    loc = page.locator
    def shot(name):
        page.wait_for_timeout(380)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), name
        assert not errors, errors
        if output:
            page.screenshot(path=str(output / f"{w}-{name}.png"))
        print(w,name,"OK",flush=True)
    def nav(name):
        loc('nav button').filter(has_text=name).click()
        expect(loc('nav button[aria-current=page]')).to_have_text(name)
    page.goto(base+"/app#home")
    expect(loc(".pill")).to_contain_text("Connected")
    assert loc(".logo img").evaluate("img=>img.complete && img.naturalWidth>0")
    if motion=="reduce":
        assert page.evaluate("document.getAnimations().length")==0
    else:
        page.wait_for_timeout(2150)
        loc('.hero').hover(position={'x':120,'y':70})
        page.wait_for_function("document.querySelector('.hero').style.getPropertyValue('--flow-x')!==''")
    shot("home")
    loc('.hero .primary').click()
    expect(loc("h1")).to_have_text("Choose a move")
    loc('.saveMove').first.click()
    expect(loc('.toast22')).to_contain_text('Added')
    nav('Exercises')
    loc('.chips button').filter(has_text="Favorites").click()
    expect(loc('.entry')).to_have_count(1)
    loc('.chips button').first.click()
    loc('.filterToggle').click()
    loc('.filters select').first.click()
    loc('.picker22 .item22').filter(has_text="chest").click()
    expect(loc('.entry')).to_have_count(1)
    loc('.filterToggle').click()
    loc('.chosenFilters button').click()
    loc('.search input').fill("xyzzy")
    expect(loc('.emptyList')).to_be_visible()
    loc('.clearSearch').click()
    loc('.search input').fill("Pull-up")
    shot("library")
    page.evaluate("""() => {
        const times=window.viewerTiming={};
        document.addEventListener('click',()=>times.click=performance.now(),{capture:true,once:true});
        const observer=new MutationObserver(()=>{
          if (document.querySelector('.moveDialog .loadingView img') && !times.cover)
            times.cover=performance.now();
          if (document.querySelector('.moveDialog canvas')) {
            times.canvas=performance.now();
            observer.disconnect();
          }
        });
        observer.observe(document.body,{subtree:true,childList:true});
    }""")
    loc('.entry').first.click()
    expect(loc('.moveDialog')).to_be_visible()
    loc('.moveDialog .saveMove').click()
    expect(loc('.moveDialog .saveMove')).to_have_attribute("aria-pressed","true")
    loc('.moveDialog canvas').wait_for()
    timing=page.evaluate("window.viewerTiming")
    print(w,"local click to cover / canvas DOM (ms)",
          [round(timing[k]-timing["click"]) if k in timing else None for k in ("cover","canvas")],flush=True)
    if loc('.hfPlay').text_content()=="Pause":
        loc('.hfPlay').click()
    loc('.hint22').click()
    expect(loc('.tip22')).to_be_visible()
    loc('.hint22').click()
    shot("exercise")
    expect(loc('.showMuscle')).to_contain_text('lats')
    loc('.hfTags button').filter(has_text='Biceps').click()
    expect(loc('.showMuscle')).to_contain_text('biceps')
    loc('.hfTags button').filter(has_text='Lats').click()
    loc('.showMuscle').click()
    expect(loc('.hfMode')).to_have_value('Anatomy')
    expect(loc('.hfSheetTitle strong')).to_have_text('Lats')
    shot("muscle")
    nav('Exercises')
    expect(loc('.search input')).to_have_value('Pull-up')
    loc('.clearSearch').click()
    loc('.entry').nth(19).scroll_into_view_if_needed()
    page.wait_for_timeout(160)
    scroll=page.evaluate("scrollY")
    assert scroll>10, scroll
    nav("Profile")
    nav("Exercises")
    page.wait_for_timeout(340)
    assert abs(page.evaluate("scrollY")-scroll)<3,(scroll,page.evaluate("scrollY"))
    nav('Home')
    loc('[data-view=Recovery]').click()
    expect(loc('.hfMode')).to_have_value('Recovery')
    loc('.hfRestLegend:not([hidden])').wait_for()
    loc('.hfMode').click()
    expect(loc('.picker22 .item22')).to_have_count(3)
    shot("picker")
    loc('.picker22 button.item22').filter(has_text='Activity').click()
    expect(loc('.hfMode')).to_have_value('Activity')
    loc('.hfPeriod').select_option('month')
    # The GPU in software-rendering environments can take longer than the toast lifetime.
    page.evaluate('''() => {
        new MutationObserver(records => {
          for(const record of records)for(const item of record.addedNodes)
            if(item.matches?.('.toast22')) window.lastNotice = item.textContent;
        }).observe(document.body,{childList:true});
    }''')
    loc('.hfRefresh').click()
    page.wait_for_function("window.lastNotice==='Training data updated'")
    nav("Profile")
    nav("Body")
    expect(loc('.hfPeriod')).to_have_value("month")
    loc('.hfBrowse').click()
    loc('.hfGroupRow').filter(has_text='Chest').first.click()
    loc('.hfGroupRow').first.click()
    shot("body")
    page.keyboard.press('Escape')
    expect(loc('.hfDock')).to_be_hidden()
    nav('Profile')
    shot("profile")
    loc('a[href="/app/feedback"]').click()
    loc('textarea').fill("Local demo")
    expect(loc('#count')).to_have_text('10 / 2000')
    loc('#send').click()
    expect(loc('#status')).to_contain_text('Feedback sent')
    expect(loc('#count')).to_have_text('0 / 2000')
    page.goto(base+'/app/motion?demo=squat')
    loc('#review').wait_for()
    loc('#tabs button').last.click()
    expect(loc('#advanced')).to_be_visible()
    loc('#chart button').first.click()
    expect(loc('#chart button').first).to_have_attribute('aria-current','true')
    loc('#tabs button').first.click()
    expect(loc('#overview42')).to_be_visible()
    shot("coach")
    assert not errors,errors
    page.close()

if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Local,directory=repo/"public")) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader'])
                for size,motion in [((390,844),"reduce"),((1366,900),"no-preference")]:
                    exercise_ui(browser,f"http://127.0.0.1:{server.server_port}",size,motion)
                browser.close()
        finally:
            server.shutdown()
