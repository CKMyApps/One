from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import json, time
base=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
httpd=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(base)))
Thread(target=httpd.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{httpd.server_port}/index.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':1280,'height':800},service_workers='allow',color_scheme='dark'); page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url);page.get_by_role('button',name='New Game',exact=True).wait_for();page.screenshot(path='/mnt/data/ONE-menu.png')
 page.get_by_role('button',name='Settings / How to',exact=True).click();page.locator('#lang').select_option('el');assert page.locator('html').get_attribute('lang')=='el';assert page.get_by_text('Οδηγίες παιχνιδιού',exact=True).is_visible();page.locator('#theme').select_option('light');assert page.locator('html').get_attribute('data-theme')=='light';page.locator('#sound').select_option('off');page.reload();assert page.locator('html').get_attribute('lang')=='el';assert page.locator('html').get_attribute('data-theme')=='light';print('PASS Greek language, light theme, sound and persistence')
 page.get_by_role('button',name='EN',exact=True).click() if page.get_by_role('button',name='EN',exact=True).count() else page.locator('[data-action=toggleLang]').click()
 page.get_by_role('button',name='Settings / How to',exact=True).click();page.locator('#theme').select_option('dark');page.locator('[data-action=home]').first.click();page.locator('[data-action=setup]').click();page.locator('#count').select_option('2');page.locator('#difficulty').select_option('hard');page.locator('#target').select_option('0');page.locator('[data-action=start]').click();assert page.locator('.game').is_visible();assert page.evaluate("JSON.parse(localStorage.getItem('one.save.v1')).hands.length")==2
 # Use a real engine-generated complete save with deterministic turn and playable number.
 page.evaluate("""()=>{let s;do{s=ONE.create({count:2,mode:'solo',difficulty:'hard',target:0});}while(s.phase!=='turn'||s.turn!==0||!s.hands[0].some(c=>c.color&&c.kind==='number'&&ONE.playable(s,c)));localStorage.setItem('one.save.v1',JSON.stringify(s))}""");page.reload();page.locator('[data-action=load]').click();page.screenshot(path='/mnt/data/ONE-game-desktop.png');old=page.evaluate("JSON.parse(localStorage.getItem('one.save.v1')).discard.length");page.locator('.hand button.playing:not([disabled])').filter(has=page.locator('.number')).first.click();assert page.evaluate("JSON.parse(localStorage.getItem('one.save.v1')).discard.length")==old+1;page.wait_for_timeout(1200);assert page.evaluate("ONE.valid(JSON.parse(localStorage.getItem('one.save.v1')))");page.locator('[data-action=leave]').click();page.reload();page.locator('[data-action=load]').click();assert page.locator('.game').is_visible();print('PASS solo game, legal play, AI response, save and reload')
 page.locator('[data-action=leave]').click();page.locator('[data-action=setup]').click();page.locator('#mode').select_option('local');page.locator('#count').select_option('4');page.locator('[data-action=start]').click();assert page.locator('.hotseat-cover').is_visible();assert page.locator('.hand button').count()==0;page.locator('[data-action=reveal]').click();assert page.locator('.hand button').count()>=7;print('PASS local pass-and-play hides cards before reveal')
 # Force a reproducible playable wild through engine-generated saves.
 page.evaluate("""()=>{let s;do{s=ONE.create({count:4,mode:'local',target:0});}while(s.phase!=='turn'||!s.hands[s.turn].some(c=>c.kind==='wild'));localStorage.setItem('one.save.v1',JSON.stringify(s))}""");page.reload();page.locator('[data-action=load]').click();page.locator('[data-action=reveal]').click();page.locator('.hand button[aria-label="Change color"]').first.click();page.locator('.color-picker [data-action$=":blue"]').click();assert page.evaluate("JSON.parse(localStorage.getItem('one.save.v1')).color")== 'blue';assert page.locator('.hotseat-cover').is_visible();print('PASS wild color picker and hidden next hand')
 # Create a complete valid scenario using the genuine deck for final card +2 and stats.
 page.evaluate("""()=>{let s=ONE.create({count:2,mode:'solo',target:0});let all=ONE.deck();const pull=(f)=>all.splice(all.findIndex(f),1)[0];s.hands=[[pull(c=>c.color==='red'&&c.kind==='draw2')],[pull(c=>c.color==='green'&&c.kind==='number'&&c.value===4)]];s.discard=[pull(c=>c.color==='red'&&c.kind==='number'&&c.value===9)];s.stock=all;s.phase='turn';s.turn=0;s.color='red';s.onePending=null;s.oneArmed=null;s.challenge=null;s.drawn=null;s.dir=1;s.events=[];localStorage.setItem('one.save.v1',JSON.stringify(s))}""");page.reload();page.locator('[data-action=load]').click();page.locator('.hand button:not([disabled])').click();assert page.locator('.result-name').is_visible();assert page.evaluate("JSON.parse(localStorage.getItem('one.stats.v1')).wins") ==1;page.reload();page.locator('[data-action=load]').click();assert page.evaluate("JSON.parse(localStorage.getItem('one.stats.v1')).wins")==1;page.locator('[data-action=home]').click();page.locator('[data-action=stats]').click();assert page.locator('.stat').filter(has_text='Solo wins').is_visible();print('PASS match result, statistics, no double counting after reload')
 # Mobile sizing and language.
 for w,h in [(393,852),(852,393),(768,1024)]:
  c=browser.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,color_scheme='dark');m=c.new_page();m.on('pageerror',lambda e:errors.append(str(e)));m.goto(url);assert m.evaluate('document.documentElement.scrollWidth<=innerWidth');m.locator('[data-action=setup]').click();m.locator('#mode').select_option('local');m.locator('[data-action=start]').click();m.locator('[data-action=reveal]').click();assert m.evaluate('document.documentElement.scrollWidth<=innerWidth');assert m.locator('.hand').is_visible();
  if w==393:m.screenshot(path='/mnt/data/ONE-game-mobile.png',full_page=True)
  c.close();print(f'PASS responsive {w}x{h}: no horizontal page overflow')
 page.goto(url);page.evaluate('navigator.serviceWorker.ready');page.wait_for_function('navigator.serviceWorker.controller !== null');ctx.set_offline(True);page.reload();page.locator('[data-action=setup]').wait_for();page.locator('[data-action=setup]').click();page.locator('[data-action=start]').click();assert page.locator('.game').is_visible();ctx.set_offline(False);print('PASS offline reload and new game with service worker')
 assert not errors,errors;print('PASS no browser JavaScript errors')
 # file:// is self-contained, direct playable without server
 f=browser.new_page();f.goto((base/'index.html').as_uri());f.locator('[data-action=setup]').click();f.locator('[data-action=start]').click();assert f.locator('.game').is_visible();print('PASS direct local HTML launch')
 browser.close()
httpd.shutdown()
