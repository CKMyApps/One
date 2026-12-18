"""Run with python3 test-webrtc.py. Requires Chromium and Playwright."""
import os, sys, time, json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
os.chdir(Path(__file__).resolve().parent)
http=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/index.html'
errors=[]
def click(p,a):p.locator(f'[data-action="{a}"]').first.click()
def field(p):
    p.locator('#roomOutput').wait_for(timeout=20000)
    return p.locator('#roomOutput').input_value()
def player(browser,i):
    p=browser.new_page(viewport={'width':[1280,375,320,800][i],'height':800},service_workers='block')
    p.set_default_timeout(5000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""window.messages=[];const send=RTCDataChannel.prototype.send;
    RTCDataChannel.prototype.send=function(data){messages.push(JSON.parse(data));return send.call(this,data)};""")
    if os.getenv('TEST_STUN'):
        p.add_init_script("window.RTCPeerConnection=class extends RTCPeerConnection{constructor(){super({iceServers:[{urls:TEST_URL}]})}}".replace("TEST_URL",json.dumps(os.environ["TEST_STUN"])))
    p.route('https://static.cloudflareinsights.com/**',lambda r:r.abort())
    p.goto(url)
    skip=p.locator('dialog[open] button')
    if skip.count():skip.first.click()
    if i%2:click(p,'toggleLang')
    p.evaluate("localStorage.setItem('one.save.v1','unchanged')")
    click(p,'online')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    return p
def join(h,g,i,restore=False):
    click(g,'roomJoin')
    g.fill('#roomCode','invalid')
    click(g,'roomReply')
    assert g.locator('.notice').inner_text()
    click(h,f'roomRestore:{i}' if restore else 'roomCreate')
    offer=field(h)
    assert offer.startswith('ONE1-')
    assert h.evaluate('document.documentElement.scrollWidth<=innerWidth')
    g.fill('#roomCode',offer)
    click(g,'roomReply')
    reply=field(g)
    assert g.evaluate('document.documentElement.scrollWidth<=innerWidth')
    h.fill('#roomCode',offer);click(h,'roomAccept')
    assert h.locator('.notice').inner_text()
    h.fill('#roomCode',reply);click(h,'roomAccept')
    if restore:
        for p in [h,g]:p.locator('.hand').wait_for(timeout=15000)
        return
    h.locator('[data-action="roomStart"]').wait_for(timeout=15000)
    g.locator('.peer-count').wait_for(timeout=20000)
    print('PASS connected',i+1,'players',flush=True)
def play(b,n):
    pages=[player(b,i) for i in range(n)]
    h=pages[0];h.select_option('#roomTarget','500' if n==3 else '0')
    for i in range(1,n):join(h,pages[i],i)
    if n==2:
        click(h,'roomCreate');click(h,'roomCancelInvite')
        assert h.locator('[data-action=roomStart]').is_visible()
        print('PASS cancel another invitation without losing a player',flush=True)
    if n==4:assert h.locator('[data-action="roomCreate"]').count()==0
    click(h,'roomStart')
    for p in pages:
        p.locator('.hand').wait_for()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    def frames():
        return h.evaluate('n=>messages.slice(-n)',n-1)
    steps=set()
    for k in range(1200):
        views=frames()
        v=views[0]
        g=v['game']
        assert len(set(x['revision'] for x in views))==1
        assert len(set(x['seat'] for x in views))==n-1
        for x in views:
            data=x['game']
            assert not {'stock','hands','challenge','illegal','discard'}.intersection(data)
            assert len(data['hand'])==data['counts'][x['seat']]
            assert data['drawn']==None or data['turn']==x['seat']
        if g['phase'] in ('matchOver','roundOver'):
            for p in pages:
                p.locator('.result-score').wait_for()
                assert p.locator('.result-score').inner_text()=='+'+str(g['points'])
            print('PASS',n,'players',k,'moves',g['phase'],g['points'],'points',sorted(steps),flush=True)
            if n==3 and g['phase']=='roundOver':
                click(h,'roomNext')
                for p in pages:p.locator('.hand').wait_for()
                assert frames()[0]['game']['round']==2
                print('PASS next round',flush=True)
                old=frames()[-1]
                guest=pages[-1];guest.reload()
                h.locator('[data-action="roomRestore:2"]').wait_for(timeout=35000)
                click(guest,'online')
                join(h,guest,2,True)
                restored=next(x for x in frames() if x['seat']==2)
                assert restored['game']==old['game'] and not restored['paused']
                print('PASS guest reload, host reinvite, same hand and turn',flush=True)
            break
        turn=g['turn'];p=pages[turn]
        p.wait_for_function("""() => !!document.querySelector('.player.self.active') && !!document.querySelector('.hand-panel button:not(:disabled),[data-action^="roomColor:"]')""")
        a=p.evaluate("""()=>{
        const opts=[...document.querySelectorAll('.hand-panel button[data-action]:not(:disabled)')];
        const pick=a=>opts.find(b=>b.dataset.action.startsWith(a));
        const btn=pick('roomColor:')||pick('roomMove:one')||pick('roomMove:challenge')||pick('roomPlay:')||pick('roomMove:draw')||pick('roomMove:pass');
        if(!btn)throw Error('no move');
        btn.click();const color=document.querySelector('[data-action="roomColor:green"]');
        if(color && btn.dataset.action.startsWith('roomPlay:'))color.click();
        return btn.dataset.action;
        }""")
        steps.add(a.split(':')[0] if a.startswith('roomPlay') else a)
        h.wait_for_function('r=>messages.at(-1).revision>r',arg=v['revision'],polling=5)
    else:raise AssertionError('did not finish')
    for p in pages:
        assert p.evaluate("localStorage.getItem('one.save.v1')")== 'unchanged'
        if n!=3 and p!=pages[0]:
            assert p.locator('.result-score').is_visible()
        p.context.close()
    assert not errors,errors
with sync_playwright() as pw:
    if os.getenv('ONE_BROWSER')=='webkit':b=pw.webkit.launch()
    elif os.getenv('ONE_BROWSER')=='chrome':b=pw.chromium.launch(channel='chrome')
    elif not os.getenv('CHROMIUM') and not Path('/usr/bin/chromium').exists():b=pw.chromium.launch()
    else:b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns'])
    try:
        for n in map(int,sys.argv[1:] or [2,3,4]):play(b,n)
    except:
        print(errors)
        for c in b.contexts:
            for p in c.pages:print(p.locator('[role=status]').all_text_contents())
        raise
    finally:b.close()
http.shutdown()
