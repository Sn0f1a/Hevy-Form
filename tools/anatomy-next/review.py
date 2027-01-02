"""Generate and exercise a self-contained offline review without accessing Hevy."""
from pathlib import Path
from base64 import b64encode
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]/'public'
lab = root/'anatomy-lab'


def offline():
    html = (lab/'index.html').read_text()
    html = html.replace('<link rel="preload" href="body.bin" as="fetch" crossorigin>', '')
    html = html.replace('<link rel="preload" href="faces.bin" as="fetch" crossorigin>', '')
    html = html.replace('<link rel="preload" href="studio.bin" as="fetch" crossorigin>', '')
    html = html.replace('<link rel="preload" href="arms.bin" as="fetch" crossorigin>', '')
    press = b64encode((lab/'press.bin').read_bytes()).decode('ascii')
    arms = b64encode((lab/'arms.bin').read_bytes()).decode('ascii')
    patch = b64encode((lab/'studio.bin').read_bytes()).decode('ascii')
    logo = b64encode((root/'hform.svg').read_bytes()).decode('ascii')
    html = html.replace('../hform.svg', 'data:image/svg+xml;base64,'+logo)
    body = b64encode((lab/'body.bin').read_bytes()).decode('ascii')
    keys = b64encode((lab/'faces.bin').read_bytes()).decode('ascii')
    for filename in ['../three43.js', 'upper-arm.js', 'studio.js', 'motion.js', 'atlas.js', 'viewer.js']:
        script = (lab/filename).read_text()
        if filename=='viewer.js':
            a = script.index('  const [data,variants,patch,arms]=')
            b = script.index('  let basePress')
            script = script.replace("await fetch('press.bin')", f"{{ok:true,arrayBuffer:()=>Uint8Array.from(atob('{press}'),c=>c.charCodeAt(0)).buffer}}")
            script = script[:a]+f"  const data=Uint8Array.from(atob('{body}'),c=>c.charCodeAt(0)).buffer,variants=Uint8Array.from(atob('{keys}'),c=>c.charCodeAt(0)).buffer,patch=Uint8Array.from(atob('{patch}'),c=>c.charCodeAt(0)).buffer,arms=Uint8Array.from(atob('{arms}'),c=>c.charCodeAt(0)).buffer;\n"+script[b:]
        html = html.replace(f'<script src="{filename}"></script>', '<script>'+script+'</script>')
    return html


def capture(browser, url, output, width, height):
    mobile = width<600
    errors, requests = [], []
    page = browser.new_page(viewport={'width':width,'height':height},
                            is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda r: requests.append(r.url) if r.url.startswith('http') else None)
    if isinstance(url,Path):
        page.set_content(url.read_text())
    else:
        page.goto(url)
    page.wait_for_selector('canvas',timeout=20000)
    assert page.locator('#notice').is_hidden()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert page.evaluate('document.documentElement.scrollHeight<=innerHeight')
    def click(b):
        if mobile:
            b.tap()
        else:
            b.click()
    def photo(name):
        page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))")
        page.screenshot(path=output/f'{width}-{name}.png')
    photo('body')
    labels=['front','oblique','side','back']
    for i,part in enumerate(['body','head','torso','hand','legs','foot']):
        click(page.locator('nav button').nth(i))
        if i==5:
            photo('foot-above')
        for j,label in enumerate(labels):
            if mobile and j not in (0,1):
                continue
            if mobile and i not in (0,1,3,5):
                continue
            click(page.locator('.angles button').nth(j))
            assert page.locator('.angles button').nth(j).get_attribute('aria-pressed')=='true'
            photo(part+'-'+label)
            if i==1 and j<3:
                for k,style in [(1,'natural'),(2,'sculpted'),(3,'soft'),(4,'realistic'),(0,'studio')]:
                    click(page.locator('.styles button').nth(k))
                    assert page.locator('.angles button').nth(j).get_attribute('aria-pressed')=='true'
                    photo(style+'-'+label)
    click(page.locator('#reset'))
    if not mobile:
        page.mouse.move(width//2,height//2)
        page.mouse.down()
        page.mouse.move(width//2+140,height//2+43,steps=4)
        page.mouse.up()
        assert page.locator('.angles [aria-pressed=true]').count()==0
        photo('orbit')
    for button in ['plus','minus','wire']:
        click(page.locator('#'+button))
    assert page.locator('#wire').get_attribute('aria-pressed')=='true'
    photo('wire')
    assert not errors,errors
    if isinstance(url,Path):
        assert not requests,requests
    print(width,height,'OK',len(requests),'HTTP requests',flush=True)
    page.close()


if __name__=='__main__':
    out = Path(sys.argv[1]).resolve()
    out.mkdir(exist_ok=True,parents=True)
    demo = out/'H-Form-Anatomy.html'
    demo.write_text(offline())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                    args=['--enable-unsafe-swiftshader'])
        capture(browser,demo,out,390,844)
        capture(browser,sys.argv[2] if len(sys.argv)>2 else demo,out,1366,1000)
        browser.close()
