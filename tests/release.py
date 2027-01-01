"""Run the release checks against a temporary local site. No deployment."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
import sys
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]
BROWSER_TESTS = ('location_map.py', 'timezone.py', 'independent_location.py', 'location_resilience.py',
                 'saved_location.py', 'lab-education.py', 'lab-events.py', 'lab-field.py',
                 'lab-planning.py', 'lab-ui.py')


class QuietHandler(SimpleHTTPRequestHandler):
    def log_request(self, code='-', size='-'):
        if code not in (200, 304):
            super().log_request(code, size)


def main():
    os.chdir(ROOT)
    for path in sorted(Path('tests').glob('*.cjs')):
        print(f'Running {path}', flush=True)
        subprocess.run(['node', path], check=True, timeout=60)

    with ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler) as server:
        env = dict(os.environ, SKY_URL=f'http://127.0.0.1:{server.server_port}/')
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            for name in BROWSER_TESTS:
                print(f'Running tests/{name}', flush=True)
                subprocess.run([sys.executable, '-B', 'tests/' + name], env=env, check=True, timeout=120)
        finally:
            server.shutdown()
            thread.join()
    print('PASS: release checks')


if __name__ == '__main__':
    main()
