from pathlib import Path
from playwright.sync_api import sync_playwright
import cv2
p=Path(__file__).resolve().parent
html=(p/'index.html').read_text()
paypal='https://www.paypal.com/donate/?hosted_button_id=UR3QDVNHJ22GA'
for lang in ('el','en'):
    decoded=cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(p/f'paypal-qr-{lang}.png')))[0]
    assert decoded==paypal
    print(f'PASS original {lang} QR decodes to exact donation URL')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    errors=[]
    for w,h in [(1280,800),(393,852),(852,393),(768,1024)]:
        page=b.new_page(viewport={'width':w,'height':h},color_scheme='dark')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.evaluate('''()=>{const store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>delete store[k]}})}''')
        page.set_content(html)
        def click(a):page.locator(f'[data-action="{a}"]').first.click()
        def no_overflow():assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        def image_ok(selector):assert page.locator(selector).evaluate('i=>i.complete&&i.naturalWidth>0')
        assert page.locator('.menu button').evaluate_all('els=>els.map(e=>e.dataset.action)')==['setup','load','online','stats','how','settings']
        assert page.locator('.menu button').evaluate_all('els=>els.map(e=>e.innerText)')==['NEW GAME','LOAD GAME','ONLINE GAME','STATISTICS','HOW TO','SETTINGS']
        page.locator('.one-logo').wait_for();image_ok('.one-logo');no_overflow()
        if w==393:page.screenshot(path='/mnt/data/ONE-0.1.2-menu-mobile.png',full_page=True)
        click('online');assert page.locator('[data-action=roomCreate]').is_visible() and page.locator('[data-action=roomJoin]').is_visible();click('home')
        click('how');assert page.locator('.rules p').count()==7;assert page.locator('#lang').count()==0;click('home')
        click('settings');assert page.locator('.rules').count()==0
        for id in ('lang','theme','sound'):assert page.locator('#'+id).is_visible()
        assert page.locator('.qr-link').get_attribute('href')==paypal
        assert page.locator('.donate-button').get_attribute('href')==paypal
        assert page.locator('.ck-link').get_attribute('href')=='https://ckmyapps.github.io/'
        assert page.get_by_text('Created by Christos A. Kazantzoglou',exact=True).is_visible()
        page.locator('.donation-qr').wait_for();image_ok('.donation-qr');image_ok('.ck-logo');no_overflow()
        en=page.locator('.donation-qr').get_attribute('src')
        if w==393:page.screenshot(path='/mnt/data/ONE-0.1.2-settings.png',full_page=True)
        page.locator('#lang').select_option('el');assert page.locator('html').get_attribute('lang')=='el';assert page.get_by_text('Δωρεά μέσω PayPal',exact=True).is_visible();assert page.locator('.donation-qr').get_attribute('src')!=en
        page.locator('#theme').select_option('light');assert page.locator('html').get_attribute('data-theme')=='light'
        page.locator('#sound').select_option('off');assert page.locator('#sound').input_value()=='off';no_overflow()
        if w==393:page.screenshot(path='/mnt/data/ONE-0.1.2-settings-el.png',full_page=True)
        click('home');click('how');assert page.locator('.rules p').count()==7;assert page.get_by_role('heading',name='Οδηγίες παιχνιδιού').is_visible()
        page.close();print(f'PASS {w}x{h}: menu sequence, logo, online lobby, separate rules, EN/EL settings, QR, Credits and responsive layout')
    assert not errors,errors
    b.close()
