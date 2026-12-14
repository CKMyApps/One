from pathlib import Path
import shutil,subprocess,sys
p=Path(__file__).resolve().parent
subprocess.run([sys.executable,str(p/'build.py')],check=True)
(p/'.nojekyll').touch(exist_ok=True)
public=p/'public';public.mkdir(exist_ok=True)
for name in ['index.html','sw.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','one-logo.webp','ckmyapps-logo.png','paypal-qr-en.png','paypal-qr-el.png','.nojekyll']:
    shutil.copy2(p/name,public/name)
print('Public web files ready in public/')
