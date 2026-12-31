"""Real Chromium playback and export. Synthetic demos and a local blank video with stub vision."""
import runpy
import subprocess
import tempfile
import sys
from pathlib import Path

globals().update({k:v for k,v in runpy.run_path(str(Path(__file__).with_name('ui-smoke.py'))).items() if not k.startswith('_')})

def save(page, name):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), name
    if output:
        page.screenshot(path=output/(name+'.png'))

def download(page):
    with page.expect_download() as grab:
        page.locator('#export').click()
    report=json.loads(grab.value.path().read_text())
    assert report['version']=='4.3.0'
    assert report['profileId']=='local:'+report['exercise']
    assert report['support']=='experimental'
    assert all(x not in report for x in ('frames','points','landmarks','video','blob'))
    assert all(set(r).isdisjoint({'trace','samples','p','landmarks'}) for r in report['rows'])
    stamps=[m['time'] for m in report['moments']]
    assert stamps==sorted(stamps)
    cue=report['coaching']
    if cue['moment'] is not None:
        assert cue['moment'] in stamps
        assert cue['moment']==cue['evidence'][0]['time']
    return report

def check_seek(page, at):
    page.wait_for_function("t=>Math.abs(+document.querySelector('#seek').value-t)<.011",arg=at)
    assert page.locator('#play').inner_text()=='Play'

def check_demo(page,base,case,width):
    squat=case=='squat'
    page.goto(base+'?demo='+case)
    page.locator('#review').wait_for()
    save(page,f'{width}-{case}-review')
    report=download(page)
    assert report['demo'] and report['model']=='simulation'
    assert report['score']==(5 if squat else 3)
    assert len(report['partials'])==(5 if squat else 0)
    assert report['coaching']['evidence'][0]['type']==('partial' if squat else 'alignment')
    page.locator('#play').click()
    page.locator('#moment42').click()
    check_seek(page,11 if squat else 4.5)
    assert ('Possible partial' if squat else 'Rep 2') in page.locator('#cue').inner_text()
    save(page,f'{width}-{case}-moment')
    page.locator('#tabs button').nth(1).click()
    if squat:
        partials=page.locator('#events button').filter(has_text='Possible partial')
        assert partials.count()==5
        partials.last.click()
        check_seek(page,19)
    page.locator('#tabs button').nth(2).click()
    assert page.locator('#chart button').count()==report['score']
    if squat:
        assert page.locator('#squatData button').count()==5
    page.locator('#rangechart button').last.click()
    last=report['rows'][-1]
    page.wait_for_function("t=>+document.querySelector('#seek').value>=t-.01",arg=last['at'])
    assert float(page.locator('#seek').input_value())<=last['end']+.01
    expect(page.locator('#play')).to_have_text('Play')
    check_seek(page,last['end'])
    page.locator('#loop').click()
    phase=page.locator('#phases button').first
    phase.click()
    expect(page.locator('#play')).to_have_text('Pause')
    bounds=[float(phase.get_attribute('data-'+k)) for k in ('start','end')]
    page.evaluate('''() => {
      window.previousPos=0;window.wrapped=false;
      function watch(){
        const t=+document.querySelector('#seek').value;
        if(t<previousPos-.03){window.wrapped=true;return}
        window.previousPos=t;requestAnimationFrame(watch)
      }
      watch()
    }''')
    page.wait_for_function('window.wrapped')
    page.locator('#play').click()
    assert bounds[0]-.01<=float(page.locator('#seek').input_value())<=bounds[1]+.01
    assert page.locator('#stage').evaluate("e=>e.getBoundingClientRect().top>=-1")
    save(page,f'{width}-{case}-advanced')
    page.locator('#fullSet').click()
    expect(page.locator('#selection')).to_be_hidden()
    expect(page.locator('#loop')).to_have_attribute('aria-pressed','false')
    page.locator('#play').click()
    page.locator('#tabs button').nth(1).click()
    page.locator('#events button').first.click()
    check_seek(page,report['moments'][0]['time'])
    save(page,f'{width}-{case}-timeline')
    print(width,case,'OK',report['score'],'counted',len(report['partials']),'possible partials')

def check_upload(page,base):
    page.route('**/vision_bundle.mjs',lambda r:r.fulfill(content_type='application/javascript',
        headers={'Access-Control-Allow-Origin':'*'},body="""
        export const FilesetResolver={forVisionTasks:async()=>({})};
        export const PoseLandmarker={createFromOptions:async()=>({close(){},detectForVideo(){
          const i=window.samples++;
          if(i>=18&&i<26)return {landmarks:[]};
          const points=[];
          [[110,180],[110,269],[198,269],[310,180],[410,180],[510,180]].forEach(([x,y],j)=>{
            points[[11,13,15,23,25,27][j]]={x:x/640,y:y/480,visibility:.93};
          });
          return {landmarks:[points]};
        }})};
        """))
    page.goto(base+'?exercise=Forearm%20plank')
    page.evaluate('window.samples=0')
    with tempfile.TemporaryDirectory() as work:
        clip=Path(work)/'blank.webm'
        subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','color=c=0x192e38:s=640x480:r=12:d=4',
                        '-c:v','libvpx','-g','6',str(clip)],check=True)
        page.locator('#file').set_input_files({'name':clip.name,'mimeType':'video/webm','buffer':clip.read_bytes()})
    page.wait_for_function("!document.getElementById('review').hidden || !document.getElementById('setup').hidden")
    assert page.locator("#review").is_visible(), (page.locator("#status").inner_text(),page.evaluate("window.samples"))
    report=download(page)
    assert not report['demo'] and report['exercise']=='Forearm plank'
    assert page.evaluate('window.samples')==48
    assert len(report['rows'])==2 and report['rows'][0]['breakReason']=='tracking'
    h=report['timing']
    assert abs(h['valid']-38/12)<.001 and abs(h['span']-47/12)<.001 and abs(h['longest']-21/12)<.001,h
    assert 80<=report['coverage']<=85
    page.locator('#moment42').click()
    check_seek(page,17/12)
    assert page.locator('video').evaluate('v=>v.paused && Math.abs(v.currentTime-17/12)<.01')
    page.locator('#tabs button').nth(2).click()
    page.locator('#review').evaluate("e=>e.scrollIntoView({block:'start'})")
    save(page,'390-plank-metrics')
    assert page.locator('#chart button').count()==2
    assert not page.locator('#rangeblock').is_visible()
    page.locator('#loop').click()
    page.locator('#chart button').last.click()
    expect(page.locator('#play')).to_have_text('Pause')
    page.wait_for_function("document.querySelector('video').currentTime>3")
    page.wait_for_function("document.querySelector('video').currentTime<2.95")
    expect(page.locator('#play')).to_have_text('Pause')
    page.locator('#loop').click()
    expect(page.locator('#play')).to_have_text('Play')
    check_seek(page,47/12)
    page.locator('#save').click()
    assert page.evaluate("JSON.parse(localStorage['form-local-42'])[0].timing.valid")==h['valid']
    print('Local WebM, simulated poses, pause, loop, report, saved metrics OK',h)

with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=repo/'public')) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    base=f'http://127.0.0.1:{server.server_port}/app/motion'
    for width in [1280,390]:
        page=browser.new_page(viewport={'width':width,'height':844},has_touch=width<600,is_mobile=width<600,reduced_motion='reduce')
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: errors.append(r.method) if r.method!='GET' else None)
        page.set_default_timeout(10000)
        for case in ['1','squat']:
            check_demo(page,base,case,width)
        if width==390:
            for w,h in [(320,568),(844,390)]:
                page.set_viewport_size({'width':w,'height':h})
                page.locator('#tabs button').last.click()
                page.locator('#phases button').first.click()
                player=page.locator('#stage').bounding_box()
                assert player['y']>=-1 and player['y']+player['height']<=h
                save(page,str(w)+'-small-review')
                expect(page.locator('#play')).to_have_text('Play')
                print(w,'small screen phase playback OK')
            page.set_viewport_size({'width':390,'height':844})
            check_upload(page,base)
            page.goto(base+'?exercise=Unknown%20exercise')
            expect(page.locator('#open')).to_be_disabled()
            expect(page.locator('#file')).to_be_disabled()
            expect(page.locator('#kind')).to_have_text('NO TRACKING PROFILE')
            expect(page.locator('#history')).to_be_hidden()
            page.locator('#exercise').select_option('Side plank')
            expect(page.locator('#kind')).to_have_text('BASIC ANALYSIS · FRONT VIEW')
            expect(page.locator('#open')).to_be_enabled()
            expect(page.locator('#file')).to_be_enabled()
            print('Unknown profile blocked and supported selection restored OK')
        assert not errors,errors
        page.close()
    browser.close()
    server.shutdown()
