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
MAGIC = {'PNG': b'\x89PNG\r\n\x1a\n', 'PDF': b'%PDF', 'JPG': b'\xff\xd8', 'DOCX': b'PK', 'PPTX': b'PK'}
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


NEA = 'https://www.nea.org/resource-library/code-ethics-educators'
BROWSER = {NEA: 'NEA', FLYNN: 'Trinity', ABSTRACT: 'Publisher abstract',
           WENNER: 'SciSpace PDF', BOISE: 'Boise State PDF'}


def check_pdf(path):
    pdf = subprocess.run(['pdftotext', str(path), '-'], capture_output=True, timeout=20)
    pages = [p for p in pdf.stdout.lower().split(b'\f') if p.strip()]
    return (not pdf.returncode and len(pages) == 29 and
            all(word in pdf.stdout.lower() for word in
                (b'wenner', b'campbell', b'teacher leadership', b'references')))


def visit(page, url):
    from playwright.sync_api import Error
    target = url
    if url == BOISE:
        response = page.goto(url, wait_until='domcontentloaded')
        if not response or not response.ok:
            return status_of(response)
        link = page.locator('a#pdf')
        if not link.count():
            return 'unknown: no download control'
        from urllib.parse import urljoin
        target = urljoin(url, link.first.get_attribute('href') or '')
        if not target.startswith('https://scholarworks.boisestate.edu/cgi/viewcontent.cgi?'):
            return 'unknown: download route changed'
    if url in (WENNER, BOISE):
        # Chrome emits a download instead of rendering the PDF.
        downloads = []
        page.on('download', lambda download: downloads.append(download))
        try:
            response = page.goto(target, wait_until='domcontentloaded')
        except Error as e:
            if 'download' not in str(e).lower() and 'ERR_ABORTED' not in str(e):
                raise
            if not downloads:
                downloads.append(page.wait_for_event('download', timeout=5000))
            response = None
        if downloads:
            file = downloads[0]
            try:
                return 'verified' if check_pdf(file.path()) else 'unknown: unexpected PDF'
            finally:
                file.delete()
        return status_of(response)
    response = page.goto(target, wait_until='domcontentloaded')
    if not response or not response.ok:
        return status_of(response)
    terms = {NEA: ['code of ethics for educators', 'principle i', 'principle ii',
                   'commitment to the profession', 'shall not accept any gratuity'],
             ABSTRACT: ['susan flynn', 'abstract', 'the purpose of this article',
                        'affirmative non-tragedy'],
             FLYNN: ['flynn', 'non-tragedy', 'full_manuscript']}[url]
    for _ in range(8):
        body = ' '.join(page.locator('body').inner_text().lower().split())
        if all(term in body for term in terms):
            return 'verified'
        page.wait_for_timeout(750)
    return 'unknown: expected text unavailable'


def status_of(response):
    code = response.status if response else 0
    return ('failed' if code in (401, 404, 410) else 'unknown') + f': HTTP {code}'


def reader_id(url):
    return hashlib.sha256(url.encode()).hexdigest()


def browser_checks(targets=BROWSER, headless=False):
    from playwright.sync_api import sync_playwright, Error
    results = {}
    with sync_playwright() as pw:
        for url, name in targets.items():
            attempts = []
            for attempt in range(2):
                with tempfile.TemporaryDirectory(prefix='reader-') as profile:
                    default = Path(profile, 'Default')
                    default.mkdir()
                    (default / 'Preferences').write_text(json.dumps({
                        'plugins': {'always_open_pdf_externally': True}
                    }))
                    context = pw.chromium.launch_persistent_context(
                        profile, channel='chrome', headless=headless, accept_downloads=True)
                    try:
                        page = context.new_page()
                        page.set_default_timeout(35000)
                        attempts.append(visit(page, url))
                    except (Error, subprocess.TimeoutExpired, OSError) as exc:
                        attempts.append('unknown: ' + type(exc).__name__)
                    finally:
                        context.close()
                if attempts[-1] == 'verified':
                    break
                if attempt == 0:
                    time.sleep(2)
            result = attempts[-1]
            if result.startswith('failed:') and not attempts[0].startswith('failed:'):
                result = 'unknown: inconsistent responses'
            results[url] = result
            print(name, result, flush=True)
    return results


def apply_mac(results):
    notes = []
    try:
        payload = json.loads(os.environ.get('MAC_READER_V1', ''))
        age = time.time() - int(payload['at'])
        states = payload['results']
        if not 0 <= age <= 86400 or not isinstance(states, dict):
            raise ValueError()
    except (KeyError, TypeError, ValueError, OverflowError):
        return ['Mac report stale, invalid or unavailable. Using hosted checks only.']
    notes.append(f'Mac report age: {int(age // 60)} minutes')
    for url, hosted in results.items():
        if url == BOISE:
            continue
        state = states.get(reader_id(url))
        if state not in ('ok', 'failed', 'unknown'):
            state = 'unavailable'
        notes.append(f'{BROWSER[url]} — hosted {hosted}, Mac {state}')
        if hosted.startswith('unknown:'):
            if state == 'ok':
                results[url] = 'verified'
            elif state == 'failed':
                results[url] = 'failed: repeated Mac browser denial'
    return notes


def reconcile(bad, results):
    errors = []
    for u, result in results.items():
        if result == 'verified':
            bad.pop(u, None)
        else:
            bad[u] = result
    for primary, alt in [*PAIRS.items(), (NEA, None)]:
        routes = [primary, alt] if alt else [primary]
        if all(results[u].startswith('failed:') for u in routes):
            errors.append('No accessible route after two browser attempts for ' + primary)
    return errors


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
                # Flynn is cited in the paper. Wenner and Campbell are now supplementary reading.
                bibliography = live['refs']
                if primary == WENNER:
                    guide = next(s for s in live['sections'] if s['id'] == 'References')
                    bibliography = [p for p in guide['parts'] if p['h'].startswith('Supplementary')]
                if not any(map(paired, bibliography)) or (primary == FLYNN and not any(map(paired, p2['parts']))):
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
    results = browser_checks()
    mac_notes = apply_mac(results)
    for line in mac_notes:
        print(line)
    errors.extend(reconcile(bad, results))
    report = ['## Signed-out evidence check', f'{len(owners)} destinations across {len(groups)} addresses. '
              f'{len(owners)-len(bad)} passed directly. {len(bad)} not verified directly.', '']
    for url, name in BROWSER.items():
        report.append(f'- {name}: {results[url]}')
    report.extend(["", "### Signed-out Mac cross-check", *mac_notes, ""])
    counts = collections.Counter(classify(v) for k,v in bad.items() if k not in BROWSER)
    for category, count in sorted(counts.items()):
        report.append(f'- {category}: {count}')
        print(report[-1])
    for u, reason in sorted(bad.items()):
        alt = PAIRS.get(u)
        if u in BROWSER:
            status = 'Browser verification inconclusive' if reason.startswith('unknown') else 'Browser failure'
        else:
            status = classify(reason)
        if u not in BROWSER:
            if status == 'Access restricted or throttled':
                status += ' — review pending'
            else:
                errors.append(status + ' ' + u)
        if alt:
            status += ' — fallback reachable' if alt in owners and alt not in bad else ' — fallback unverified'
        if u in PAIRS.values():
            status += ' — fallback link'
        msg = f'{status} ({reason}) {", ".join(owners[u])} {u}'
        print(msg)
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
