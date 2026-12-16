"""Anonymous portfolio reader checks. No credentials, cookies or files persisted."""
import concurrent.futures as cf
import collections
import hashlib
import ssl
import tempfile
import json
import os
from pathlib import Path
import re
import subprocess
import time
from urllib.parse import urlsplit, urldefrag, unquote

ROOT = 'https://pzg8794.github.io/Puzzle-Plan-Portfolio-Evidence/'
MAGIC = {'PDF': b'%PDF', 'JPG': b'\xff\xd8', 'DOCX': b'PK', 'PPTX': b'PK'}
FLYNN = 'https://www.tara.tcd.ie/items/ff13380a-190a-44b3-9f38-c6cf5aca32c6'
ABSTRACT = 'https://www.tandfonline.com/doi/full/10.1080/09687599.2022.2070061'
BOISE = 'https://scholarworks.boisestate.edu/cifs_facpubs/191/'
WENNER = 'https://scispace.com/pdf/the-theoretical-and-empirical-basis-of-teacher-leadership-a-4g2hq3kap5.pdf'
PAIRS = {FLYNN: ABSTRACT, WENNER: BOISE}


def repair_chain(url):
    # NYSED supplies the leaf only. Authenticate the missing intermediate
    # against both its fingerprint and the runner's existing trust roots.
    issuer = 'https://secure.globalsign.com/cacert/gsgccr46ovtlsca2025.crt'
    der = fetch(issuer)
    if hashlib.sha256(der).hexdigest() != 'd160e2de4e56cb10b66c1cb0adcb79cf93c78dcd9db30c2018220262c04063f9':
        raise ValueError('GlobalSign intermediate changed')
    pem = ssl.DER_cert_to_PEM_cert(der).encode()
    result = subprocess.run(['openssl', 'verify'], input=pem, capture_output=True)
    if result.returncode:
        raise ValueError('untrusted intermediate')
    with tempfile.NamedTemporaryFile() as bundle:
        bundle.write(Path(ssl.get_default_verify_paths().cafile).read_bytes() + b'\n' + pem)
        bundle.flush()
        return fetch(url, bundle.name)


def fetch(url, bundle=None):
    for attempt in range(3):
        r = subprocess.run(['curl', '-q', *(['--cacert', bundle] if bundle else []), '-sL', '--proto', '=https', '--max-redirs', '6',
                            '--max-time', '25', '--max-filesize', '80000000',
                            '-w', '\n%{http_code} %{url_effective}', url],
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if r.returncode == 60 and not bundle and urlsplit(url).hostname == 'www.nysed.gov':
            print('Retrying NYSED with verified GlobalSign intermediate')
            return repair_chain(url)
        data, _, meta = r.stdout.rpartition(b'\n')
        status = meta[:3].decode()
        if not r.returncode and status == '200' and data:
            if b'accounts.google.com/' in meta:
                raise ValueError('login redirect')
            if re.search(rb'<title[^>]*>[^<]*(sign in|request access|page not found)', data[:65536], re.I):
                raise ValueError('login or error page')
            if not re.search(rb'<title[^>]*>[^<]*(just a moment|captcha|attention required|access denied|forbidden)', data[:65536], re.I):
                return data
            status = 'challenge'
        if status in ('404', '410', '401'):
            break
        time.sleep(attempt + 1)
    raise ValueError('HTTP ' + status if not r.returncode else 'curl ' + str(r.returncode))


def inspect(url, fmt, fragments):
    try:
        data = fetch(url)
        if url.startswith('https://github.com/') and '/blob/' in url:
            data = fetch(url.replace('github.com/', 'raw.githubusercontent.com/', 1).replace('/blob/', '/', 1))
        elif url.startswith('https://drive.google.com/file/d/'):
            data = fetch('https://drive.google.com/uc?export=download&id=' + url.split('/d/')[1].split('/')[0])
        if fmt in MAGIC and not data.startswith(MAGIC[fmt]):
            raise ValueError('expected ' + fmt)
        if fmt == 'MP4' and data[4:8] != b'ftyp':
            raise ValueError('expected MP4')
        if fmt in ('MD', 'TXT', 'TEX') and b'<html' in data[:500].lower():
            raise ValueError('expected source text')
        if url == ABSTRACT and (b'abstract' not in data.lower() or b'Flynn' not in data or b'purpose of this article' not in data.lower()):
            raise ValueError('abstract not visible')
        if url == BOISE and (b'viewcontent.cgi' not in data or b'Wenner' not in data):
            raise ValueError('download control missing')
        pages = 0
        if fmt == 'PDF':
            info = subprocess.run(['pdfinfo', '-'], input=data, capture_output=True, timeout=15)
            m = re.search(rb'Pages:\s+(\d+)', info.stdout)
            if not m:
                raise ValueError('unreadable PDF')
            pages = int(m[1])
        text = data.decode(errors='replace') if not pages else ''
        lines = text.splitlines()
        heads = {re.sub(r'[^\w -]', '', l.strip('# ').lower()).replace(' ', '-') for l in lines if l.startswith('#')}
        bad = {}
        for full in fragments:
            f = unquote(urlsplit(full).fragment)
            if not f:
                continue
            if re.fullmatch(r'page=\d+', f):
                ok = 1 <= int(f[5:]) <= pages
            elif re.fullmatch(r'L\d+(-L\d+)?', f):
                nums = list(map(int, re.findall(r'\d+', f)))
                ok = 1 <= nums[0] <= nums[-1] <= len(lines)
            elif url == ROOT + 'activities/ede477-water/' and re.fullmatch(r'analysis|pg\d+', f):
                routes = re.search(r'const paperViews\s*=\s*\{([^}]+)', text)
                ok = routes and re.search(r'\b' + f + r':\[', routes[1])
            else:
                ok = f in heads or bool(re.search(r"""(?:id|name)=["']""" + re.escape(f) + """["']""", text))
            if not ok:
                bad[full] = 'missing locator'
        return bad
    except (ValueError, subprocess.TimeoutExpired) as e:
        return dict.fromkeys(fragments, str(e))


def classify(reason):
    if reason in ('HTTP 403', 'HTTP challenge', 'HTTP 429', 'HTTP 202'):
        return 'Access restricted or throttled'
    if reason in ('HTTP 404', 'HTTP 410', 'missing locator'):
        return 'Broken destination'
    if reason in ('HTTP 401', 'login redirect', 'login or error page'):
        return 'Login or error page'
    if reason.startswith('curl ') or reason.startswith('HTTP 5'):
        return 'Transport or server failure'
    return 'Content verification failed'


def main():
    groups = collections.defaultdict(list)
    owners = collections.defaultdict(list)
    formats = {}
    errors = []
    for key in ['cs', 'ot3']:
        path = key + '/evidence.json'
        live = json.loads(fetch(ROOT + path + '?audit=' + os.getenv('GITHUB_RUN_ID', 'local')))
        local = json.loads(Path('docs', path).read_text())
        if live['sources'] != local['sources'] or live['refs'] != local['refs'] or live['sections'] != local['sections']:
            errors.append(key + ' live index differs from Git')
        for i, src in enumerate(live['sources']):
            u = src['url']
            base = urldefrag(u).url
            if not owners[u]:
                groups[base].append(u)
            owners[u].append(f'{key} #{i}')
            formats[base] = src['format']
        if key == 'cs':
            sources = live['sources']
            p2 = next(s for s in live['sections'] if s['id'] == 'P2')
            for primary, alt in PAIRS.items():
                def paired(row):
                    urls = [sources[i]['url'] for i in row['links']]
                    return primary in urls and alt in urls
                if not any(map(paired, live['refs'])) or (primary == FLYNN and not any(map(paired, p2['parts']))):
                    errors.append('Missing paired fallback for ' + primary)
                label = 'abstract only (fallback)' if primary == FLYNN else 'Boise State'
                if not any(s['url'] == alt and label in s['title'] for s in sources):
                    errors.append('Missing fallback label for ' + alt)
    if len(owners) < 288:
        errors.append('Destination count below 288')
    bad = {}
    with cf.ThreadPoolExecutor(5) as pool:
        for result in pool.map(lambda u: inspect(u, formats[u], groups[u]), groups):
            bad.update(result)
    report = ['## Signed-out evidence check', f'{len(owners)} destinations across {len(groups)} addresses. '
              f'{len(owners)-len(bad)} passed directly. {len(bad)} flagged.', '']
    counts = collections.Counter(map(classify, bad.values()))
    for category, count in sorted(counts.items()):
        report.append(f'- {category}: {count}')
        print(report[-1])
    for u, reason in sorted(bad.items()):
        alt = PAIRS.get(u)
        status = classify(reason)
        if status == 'Access restricted or throttled':
            status += ' — manual browser review required'
        else:
            errors.append(status + ' ' + u)
        if alt:
            status += ' — fallback reachable' if alt in owners and alt not in bad else ' — fallback unverified'
        if u in PAIRS.values():
            status += ' — fallback link'
        msg = f'{status} ({reason}) {", ".join(owners[u])} {u}'
        print('::warning::' + msg)
        report.append('- ' + msg)
    for e in errors:
        print('::error::' + e)
        report.append('- **Error** ' + e)
    print(report[1])
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as out:
            print('\n'.join(report), file=out)
    return int(bool(errors))


if __name__ == '__main__':
    raise SystemExit(main())
