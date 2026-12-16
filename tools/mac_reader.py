"""Run locally from a reviewed snapshot, never as a public repo runner."""
import json
import subprocess
import time
from pathlib import Path
from check_access import BROWSER, BOISE, browser_checks, reader_id

repo = 'pzg8794/Puzzle-Plan-Portfolio-Evidence'
targets = {u: n for u, n in BROWSER.items() if u != BOISE}
results = browser_checks(targets, headless=True)
payload = {'at': int(time.time()), 'results': {}}
for url, result in results.items():
    state = ('ok' if result == 'verified' else
             'failed' if result.startswith('failed:') else 'unknown')
    payload['results'][reader_id(url)] = state
subprocess.run(['gh', 'variable', 'set', 'MAC_READER_V1', '--repo', repo],
               input=json.dumps(payload), text=True, check=True, timeout=60)
Path('latest.json').write_text(json.dumps(payload))
