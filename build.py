from pathlib import Path
import base64,json
p=Path(__file__).parent
assets={}
for k,name,mime in [('logo','one-logo.webp','image/webp'),('ck','ckmyapps-logo.png','image/png'),('qrEn','paypal-qr-en.png','image/png'),('qrEl','paypal-qr-el.png','image/png')]:
    assets[k]='data:'+mime+';base64,'+base64.b64encode((p/name).read_bytes()).decode('ascii')
app=(p/'app.js').read_text().replace('/*EMBEDDED_ASSETS*/null',json.dumps(assets))
app=app.replace('/*ONLINE_MODULE*/',(p/'online-config.js').read_text()+'\n'+(p/'online.js').read_text())
html=(p/'index.template.html').read_text().replace('/*CSS*/',(p/'styles.css').read_text()).replace('/*ENGINE*/',(p/'engine.js').read_text()).replace('/*APP*/',app)
(p/'index.html').write_text(html)

public=p/'public'
if public.is_dir():
    (public/'index.html').write_text(html)
    (public/'sw.js').write_bytes((p/'sw.js').read_bytes())
