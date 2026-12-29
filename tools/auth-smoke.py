"""Run from repository root with Node, openssl, Python Playwright, Chromium and WebKit."""
import os
import subprocess
import tempfile
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out=Path(sys.argv[1]) if len(sys.argv)>1 else None
if out: out.mkdir(exist_ok=True,parents=True)

def check(browser, base, label, width):
    context=browser.new_context(ignore_https_errors=True, viewport=dict(width=width,height=844),
        is_mobile=width<600,has_touch=width<600,reduced_motion="reduce")
    page=context.new_page()
    page.set_default_timeout(30000)
    expect.set_options(timeout=30000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def shot(name):
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        if out: page.screenshot(path=str(out/f'{label}-{width}-{name}.png'))
    def state(s):
        expect(page.locator('.pill')).to_contain_text(s)
    def click(text):
        page.get_by_text(text,exact=True).first.click()
    def provider():
        page.wait_for_url('https://localhost:*/authorize**')
    page.goto(base+'/app#profile')
    state('Sign in')
    click('Continue with Hevy')
    provider()
    click('Deny')
    expect(page.locator('h1')).to_have_text('Connection cancelled')
    shot('cancel')
    click('Try again with Hevy')
    provider()
    click('Allow')
    state('Connected')
    assert page.url==base+'/app#profile'
    expect(page.locator('.account')).to_contain_text('1 exercise template loaded')
    shot('profile')
    cookies=context.cookies()
    assert any(c['name']=='__Host-hevy_session' and c['secure'] and c['httpOnly'] and c['sameSite']=='Lax' for c in cookies)
    assert not any(c['name'].startswith('__Host-hevy_oauth_') for c in cookies)
    page.reload()
    state('Connected')
    other=context.new_page()
    other.goto(base+'/app#home')
    expect(other.locator('.pill')).to_contain_text('Connected')
    click('Sign out of H/FORM')
    state('Sign in')
    expect(other.locator('.pill')).to_contain_text('Sign in')
    other.close()
    page.goto(base+'/api/auth/hevy/login?view=recovery')
    provider()
    context.clear_cookies()
    click('Allow')
    expect(page.locator('small')).to_contain_text('browser')
    shot('missing')
    click('Try again with Hevy')
    provider()
    click('Allow')
    state('Connected')
    assert page.url==base+'/app'
    page.evaluate("fetch('/expire').then(r=>r.ok)")
    page.reload()
    state('Sign in')
    page.goto(base+'/api/auth/hevy/login?view=profile')
    provider()
    click('Allow')
    state('Connected')
    page.route('**/api/exercises?*',lambda r:r.fulfill(status=503,json={}))
    click('Refresh library')
    state('Offline')
    expect(page.locator('.account')).to_contain_text('Could not sync')
    page.unroute('**/api/exercises?*')
    click('Refresh library')
    state('Connected')
    if label=='chromium' and width==390:
        # Keep Body open in a separate tab while the user signs in again.
        click('Sign out of H/FORM')
        state('Sign in')
        page.goto(base+'/app?bodyView=Recovery#body')
        expect(page.locator('.hfActivityLine')).to_contain_text('Continue with Hevy',timeout=90000)
        href=page.locator('.hfActivityLine a').get_attribute('href')
        assert href=='/api/auth/hevy/login?view=recovery'
        other=context.new_page()
        other.goto(base+href)
        with other.expect_response('**/api/auth/hevy/callback?*') as returned:
            other.get_by_text('Allow',exact=True).click()
        assert returned.value.status==303
        assert returned.value.headers['location']=='/app?bodyView=Recovery#body'
        # The model consumes bodyView and removes it from the address bar.
        expect(other.locator('.pill')).to_contain_text('Connected',timeout=90000)
        expect(other.locator('.hfBody .hfMode')).to_have_value('Recovery',timeout=90000)
        expect(other.locator('.hfActivityLine')).to_contain_text('Time, volume and logged failure',timeout=90000)
        assert other.url==base+'/app#body'
        other.close()
        page.bring_to_front()
        # Headless tabs may all be visible. Simulate the OS resume signal.
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        expect(page.locator('.hfActivityLine')).to_contain_text('Time, volume and logged failure',timeout=90000)
        state('Connected')
        print('Chromium 390 Recovery return and simulated tab resume OK',flush=True)
    assert not errors,errors
    context.close()
    print(label,width,'cancel, retry, sync, reload, logout, second tab, lost cookie, expiry, first success, offline and retry OK',flush=True)

with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    key,cert=[str(Path(folder)/x) for x in ('key','cert')]
    subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','1',
       '-keyout',key,'-out',cert,'-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost,IP:127.0.0.1'],
       stderr=subprocess.DEVNULL,check=True)
    proc=subprocess.Popen(['node','tools/auth-fixture.mjs',key,cert],stdout=subprocess.PIPE,text=True)
    try:
        base=proc.stdout.readline().strip()
        assert base.startswith('https://127.0.0.1:')
        for name in os.environ.get('HF_ENGINES','chromium webkit').split():
            browser=getattr(pw,name).launch(args=['--enable-unsafe-swiftshader'] if name=='chromium' else [],executable_path=shutil.which("chromium") if name=='chromium' else os.getenv('HF_WEBKIT'))
            for width in [390,1366]:
                check(browser,base,name,width)
            browser.close()
    finally:
        proc.terminate()
        proc.wait()
