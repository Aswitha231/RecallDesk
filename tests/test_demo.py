import os,tempfile
import urllib.request, urllib.error, json, threading
class Response:
 def __init__(self,status,body): self.status_code=status; self.text=body.decode()
 def json(self): return json.loads(self.text)
class TestClient:
 def __init__(self,app):
  self.server=app.server(port=0); threading.Thread(target=self.server.serve_forever,daemon=True).start(); self.url="http://127.0.0.1:"+str(self.server.server_port)
 def request(self,path,headers=None,json=None):
  import json as codec
  req=urllib.request.Request(self.url+path,data=codec.dumps(json).encode() if json is not None else None,headers={**(headers or {}),"Content-Type":"application/json"})
  try:
   with urllib.request.urlopen(req) as r: return Response(r.status,r.read())
  except urllib.error.HTTPError as r: return Response(r.code,r.read())
 get=request
 post=request
with tempfile.TemporaryDirectory() as d:
 os.environ['DB_PATH']=d+'/test.db'
 for k in ('GROQ_API_KEY','HINDSIGHT_URL'):os.environ.pop(k,None)
 from backend.main import app
 c=TestClient(app)
 def login(email):
  r=c.post('/api/login',json={'email':email,'password':'Recall123!'});assert r.status_code==200,r.text;return {'Authorization':'Bearer '+r.json()['token']}
 u=login('customer1@demo.in');a=login('admin@demo.in');g=login('agent@demo.in');v=login('customer2@demo.in')
 def state(h):return c.get('/api/state',headers=h).json()
 assert len(state(a)['customers'])==24
 assert len(state(u)['customers'])==1
 assert c.get('/').status_code==200
 r=c.post('/api/chat',headers=u,json={'body':'My internet disconnects again'});assert r.status_code==200,r.text;assert 'avoid repeating' in r.json()['reply'];assert r.json()['retrieved']
 assert c.post('/api/feedback',headers=u,json={'body':'Wired connection also failed'}).status_code==200
 assert c.post('/api/ticket',headers=u,json={'subject':'Demo recurring issue'}).status_code==200
 t=next(t for t in state(a)['tickets'] if t['subject']=='Demo recurring issue');assert any(x['id']==t['id'] for x in state(g)['tickets']);assert not any(x['id']==t['id'] for x in state(v)['tickets'])
 assert c.post('/api/status',headers=u,json={'id':t['id'],'status':'Resolved'}).status_code==403
 assert c.post('/api/status',headers=g,json={'id':t['id'],'status':'Resolved'}).status_code==200
 assert next(x for x in state(u)['tickets'] if x['id']==t['id'])['status']=='Resolved'
 assert c.post('/api/customer',headers=u,json={'id':3,'name':'X','email':'x@y.in','area':'X'}).status_code==403
 assert c.post('/api/customer',headers=a,json={'id':3,'name':'Sai Kiran Reddy','email':'customer1@demo.in','area':'Kondapur'}).status_code==200
 assert state(u)['me']['area']=='Kondapur'
 assert c.post('/api/customer',headers=a,json={'id':0,'name':'Test Customer','email':'new@example.in','area':'Hyderabad','password':'Recall123!'}).status_code==200
 assert len(state(a)['customers'])==25
 print('PASS: login, seed, isolation, memory-aware offline chat, feedback, shared ticket and agent resolution')

 c.server.shutdown(); c.server.server_close()
