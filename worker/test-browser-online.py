from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,time,os,urllib.request,urllib.error,json
root=Path(__file__).resolve().parent.parent; port=8791;base=f'http://127.0.0.1:{port}/'
server=subprocess.Popen(['node',str(root/'worker/dev-server.mjs')],env={**os.environ,'PORT':str(port)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
try:
 time.sleep(.5)
 html=(root/'index.html').read_text()
 # The container blocks Chromium network navigation. Use the original UI with
 # a test-only location/storage shim and bridge fetch to the real HTTP server.
 html=html.replace('location.href','window.testURL').replace('location.origin','new URL(window.testURL).origin').replace('location.protocol','new URL(window.testURL).protocol').replace('location.hostname','new URL(window.testURL).hostname').replace("history.replaceState(null,'',u)","window.testURL=u.href")
 def bridge(source,url,opts):
  req=urllib.request.Request(url, data=opts.get('body','').encode() if 'body' in opts else None, headers=opts.get('headers',{}),method=opts.get('method','GET'))
  try:r=urllib.request.urlopen(req,timeout=8)
  except urllib.error.HTTPError as e:r=e
  return {'status':r.status,'body':r.read().decode()}
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);errors=[]
  a=b.new_page(viewport={'width':393,'height':852},color_scheme='dark');z=b.new_page(viewport={'width':1280,'height':800})
  def init(page,url):
   page.expose_binding('bridgeFetch',bridge);page.on('pageerror',lambda e:errors.append(str(e)))
   page.evaluate('''url=>{window.testURL=url;window.testStore={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>testStore[k]??null,setItem:(k,v)=>{testStore[k]=String(v)},removeItem:k=>delete testStore[k]}});window.fetch=async(url,opts={})=>{const r=await bridgeFetch(url,{method:opts.method,headers:opts.headers,...(opts.body!==undefined?{body:opts.body}:{})});return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}})}}''',url);page.set_content(html);page.locator('.menu,.panel').first.wait_for()
  def click(page,action):page.locator(f'[data-action="{action}"]').first.click()
  init(a,base);click(a,'setup');click(a,'start');a.locator('.game').wait_for();click(a,'leave');saved=a.evaluate("localStorage.getItem('one.save.v1')");assert saved
  click(a,'settings');a.locator('#lang').select_option('el');click(a,'home');click(a,'online');a.locator('#roomTarget').select_option('0');click(a,'roomCreate');a.locator('#inviteLink').wait_for(timeout=10000);invite=a.locator('#inviteLink').input_value();assert 'lang=' not in invite
  init(z,invite);assert z.locator('html').get_attribute('lang')=='en';click(z,'roomJoin');z.locator('#inviteLink').wait_for(timeout=10000)
  a.locator('[data-action="roomStart"]:enabled').wait_for(timeout=10000);a.screenshot(path='/mnt/data/ONE-0.1.2-online-lobby.png',full_page=True);click(a,'roomStart');a.locator('.game').wait_for(timeout=10000);z.locator('.game').wait_for(timeout=10000)
  assert a.locator('html').get_attribute('lang')=='el';assert z.locator('html').get_attribute('lang')=='en';assert a.evaluate("localStorage.getItem('one.save.v1')")==saved
  assert a.locator('.hand .playing').count()>=7 and z.locator('.hand .playing').count()>=7
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth');assert z.evaluate('document.documentElement.scrollWidth<=innerWidth');a.screenshot(path='/mnt/data/ONE-0.1.2-online-mobile.png',full_page=True)
  click(z,'onlineBack');click(z,'online');click(z,'roomResume');z.locator('.game').wait_for(timeout=10000)
  for i in range(3):
   chosen=None
   for page in (a,z):
    for selector in ('[data-action^="roomColor:"]:enabled','[data-action="roomMove:accept"]:enabled','[data-action^="roomPlay:"]:enabled','[data-action="roomMove:pass"]:enabled','[data-action="roomMove:draw"]:enabled'):
     loc=page.locator(selector)
     if loc.count():chosen=loc.first;break
    if chosen:break
   if chosen:chosen.click()
   a.wait_for_timeout(1700);z.wait_for_timeout(100)
  assert a.evaluate("localStorage.getItem('one.save.v1')")==saved;assert not errors,errors
  click(a,'onlineBack');assert a.locator('[data-action="load"]').is_enabled();click(a,'load');a.locator('.game').wait_for();assert a.locator('html').get_attribute('lang')=='el'
  print('PASS 2 independent Chromium pages with HTTP bridge: create/join/start, invite, EN/EL persistence, hands, resume, UI moves, mobile/desktop width, offline save unchanged. Direct Chromium navigation blocked by administrator; PWA/network behavior not verified.');b.close()
finally:server.terminate();server.wait(timeout=5)
