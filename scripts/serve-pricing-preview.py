from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit,parse_qs,unquote
import re,json,subprocess
ROOT=Path(__file__).resolve().parents[1]
class Preview(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  target=(ROOT/unquote(urlsplit(path).path).lstrip('/')).resolve()
  return str(target) if target.is_relative_to(ROOT) else str(ROOT/'not-found')
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
 def do_POST(self):
  if self.path!='/preview/order':self.send_error(403);return
  data=self.rfile.read(int(self.headers.get('Content-Length','0')))
  result=subprocess.run(['node','scripts/preview-order-backend.cjs'],input=data,cwd=ROOT,capture_output=True)
  body=result.stdout if result.returncode==0 else json.dumps({'ok':False,'error':result.stderr.decode()}).encode()
  self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(body)
 def do_GET(self):
  p=Path(self.translate_path(self.path));q=parse_qs(urlsplit(self.path).query)
  if p.is_dir():p=p/'index.html'
  if p.suffix=='.html' and p.is_file():
   s=p.read_text(encoding='utf-8')
   s=re.sub(r'<script\b([^>]*)>([\s\S]*?)</script>',lambda m:'' if any(x in (m[1]+m[2]).lower() for x in ['googletagmanager.com','gtag(','analytics-events.js','tiktok-pixel.js','lead-capture.js','openai.com','ttq.']) else m[0],s)
   guard="""<meta name="robots" content="noindex,nofollow"><style>html{scroll-behavior:auto!important}*{content-visibility:visible!important}</style><script>document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const u=new URL(a.href);if(['www.jonezielabs.com','jonezielabs.com'].includes(u.hostname)){e.preventDefault();location.href=location.origin+u.pathname+u.search+u.hash;}},true);</script>"""
   if 'scenario' in q:
    catalog=json.loads((ROOT/'pricing-catalog.json').read_text());scenario=q['scenario'][0]
    def item(slug,qty):
     product=next(p for p in catalog['products'] if p['slug']==slug);option=product['options'][0]
     return dict(slug=slug,name=product['name'],code=option['code'],mgOption=option['mgOption'],packKey='singleVialPrice',packLabel='Single Vial',quantity=qty,unitPrice=float(option['singleVialPrice'].replace('$','').replace(',','')),unitPriceDisplay=option['singleVialPrice'],inventoryStatus='in_stock',image=product['image'])
    qty={'empty':0,'one':1,'two':2,'three':3,'vixen':2,'partner':2}.get(scenario,1)
    cart=[item('ahk-cu',qty)] if qty else []
    code='VIXEN' if scenario=='vixen' else 'ZLEONARD' if scenario=='partner' else ''
    guard+='<script>localStorage.setItem("jonezie_cart",'+json.dumps(json.dumps(cart))+');localStorage.setItem("jonezie_promo_code",'+json.dumps(code)+');localStorage.setItem("jonezie_age_gate_ack_v2","true");</script>'
   s=s.replace('<head>','<head>'+guard,1)
   s=s.replace('<script src="checkout.js', '<script>window.JONEZIE_ORDER_REQUEST_CONFIG={endpoint:"/preview/order",fallbackEmail:"orders@jonezielabs.com"};</script><script src="checkout.js')
   b=s.encode();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(b)
  else:super().do_GET()
 def log_message(self,*args):pass
print('Isolated pricing preview http://127.0.0.1:8877/ (emails captured locally)',flush=True)
ThreadingHTTPServer(('127.0.0.1',8877),Preview).serve_forever()
