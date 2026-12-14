"""Build the same standalone static-assets + D1 Worker layout used by BOWL."""
import base64,json,subprocess,sys
from pathlib import Path
p=Path(__file__).resolve().parent.parent
subprocess.run([sys.executable,str(p/'prepare-public.py')],check=True)
types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'}
assets={}
for f in sorted((p/'public').iterdir()):
    if f.is_file() and f.suffix in types:
        assets['/'+f.name]=[types[f.suffix],base64.b64encode(f.read_bytes()).decode('ascii')]
room=(p/'worker/room.mjs').read_text()
assert "import E from '../engine.js';" in room and 'env.ASSETS.fetch(req)' in room
room=room.replace("import E from '../engine.js';",'const E=globalThis.ONE;').replace('env.ASSETS.fetch(req)','serveAsset(req,url)')
serve="""
function serveAsset(req,url){
 if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
 const key=url.pathname==='/'?'/index.html':url.pathname;
 if(!Object.hasOwn(assets,key))return new Response('Not found',{status:404});
 const [type,body]=assets[key];
 return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(body),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':'no-cache'}});
}
"""
out=p/'dist/server/index.js';out.parent.mkdir(parents=True,exist_ok=True)
out.write_text('const assets='+json.dumps(assets,separators=(',',':'))+';\n'+(p/'engine.js').read_text()+'\n'+serve+'\n'+room)
print('Standalone Worker bundle:',out)
