"""RecallDesk local server entry point."""
import argparse
from backend.main import app
if __name__ == '__main__':
    p=argparse.ArgumentParser(); p.add_argument('--port',type=int,default=8000); p.add_argument('--host',default='127.0.0.1'); a=p.parse_args()
    with app.server(a.host,a.port) as server:
        print(f'RecallDesk is running at http://localhost:{a.port}',flush=True)
        try: server.serve_forever()
        except KeyboardInterrupt: pass
