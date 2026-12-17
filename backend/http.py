"""Small standard-library HTTP adapter for the local prototype."""
import json
import inspect
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
class HTTPException(Exception):
    def __init__(self, status, detail='Request rejected'):
        self.status, self.detail = status, detail
class Request:
    def __init__(self, headers): self.headers = headers
class FileResponse:
    def __init__(self, path): self.path = path
class Router:
    def __init__(self): self.routes = {}
    def route(self, method, path):
        def register(fn): self.routes[method,path] = fn; return fn
        return register
    def get(self,path): return self.route('GET',path)
    def post(self,path): return self.route('POST',path)
    def server(self, host='127.0.0.1', port=8000):
        routes=self.routes
        class Handler(BaseHTTPRequestHandler):
            def do_GET(self): self.dispatch()
            def do_POST(self): self.dispatch()
            def dispatch(self):
                status=200; kind='application/json; charset=utf-8'
                try:
                    fn=routes.get((self.command,urlsplit(self.path).path))
                    if not fn: raise HTTPException(404,'Not found')
                    args={}
                    if 'r' in inspect.signature(fn).parameters: args['r']=Request(self.headers)
                    if 'd' in inspect.signature(fn).parameters:
                        n=int(self.headers.get('Content-Length','0'))
                        if not 0<n<=65536: raise HTTPException(400,'Invalid body size')
                        args['d']=json.loads(self.rfile.read(n))
                        if not isinstance(args['d'],dict): raise HTTPException(400,'Expected JSON object')
                    result=fn(**args)
                    if isinstance(result,FileResponse): kind='text/html; charset=utf-8'; body=result.path.read_bytes()
                    else: body=json.dumps(result).encode()
                except HTTPException as e: status=e.status; body=json.dumps({'detail':e.detail}).encode()
                except (ValueError,KeyError,TypeError): status=400; body=b'{"detail":"Invalid request"}'
                except Exception:
                    import traceback; traceback.print_exc(); status=500; body=b'{"detail":"Internal server error"}'
                self.send_response(status); self.send_header('Content-Type',kind); self.send_header('Content-Length',str(len(body))); self.send_header('Cache-Control','no-store'); self.end_headers(); self.wfile.write(body)
        return ThreadingHTTPServer((host,port),Handler)
