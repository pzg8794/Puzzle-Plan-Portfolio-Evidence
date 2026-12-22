"""Check the public portfolio crosswalk. Run from the repository root with Python 3."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import re, json, html

def urls_in(path):
    return set(re.findall(r'\]\((https://[^)]+)\)', path.read_text(encoding='utf-8')))

def check(root=Path('.'), site=Path('docs')):
    all_links=set()
    previews=set()
    comparisons={}
    openings=set()
    for key, pieces, total, refs, courses in [('CS',10,55,23,13),('OT3',5,48,7,16)]:
        directory=site/key.lower()
        data=json.loads((directory/'evidence.json').read_text(encoding='utf-8'))
        fallback=(directory/'index.html').read_text(encoding='utf-8')
        sources=data['sources']
        src={s['url'] for s in sources}
        assert len(src)==len(sources)
        for s in sources:
            if s['format'] == 'MD':
                item = sources[s['paired']]
                assert item.get('preview') and item['format'] not in ('MD', 'TXT', 'TEX'), s['title']
                assert s['pairNote'].strip()
            if s.get('preview'):
                name=s['preview']
                assert re.fullmatch(r'[0-9a-f]+[.]webp',name)
                image=site/'assets/previews'/name
                with image.open('rb') as preview:
                    assert preview.read(12)[8:]==b'WEBP', name
                previews.add(image)
            u=urlsplit(s['url'])
            assert u.scheme=='https' and u.hostname and not u.username and not u.password
            assert not re.search(r'/(?:tree|folders|edit)(?:/|$)',u.path), u.path
            assert s['title'].strip() and s['format'] and html.escape(s['url']) in fallback
        for url in src:
            assert fallback.count('href="'+html.escape(url)+'"')==1, url
        all_links.update(src)
        ids={s['id'] for s in data['sections']}
        assert ids=={p.stem for p in (root/key).glob('*.md') if p.stem!='README'}
        assert len(data['primary'])==pieces and set(data['primary'])<=ids
        assert len(data['refs'])==refs and len(data['courses'])==courses
        # Keep printed evidence numbers stable when a source is retired.
        retired={r['id'] for r in data.get('retired',[])}
        assert retired==({39} if key=='CS' else set())
        numbers=set(range(1,total+1+len(retired)))-retired
        assert [r['id'] for r in data['records']]==sorted(numbers)
        records={r['id']:r for r in data['records']}
        assert len(records)==data['counts']['evidence_keys']
        assert len(data['refs'])==data['counts']['references']
        if key=='CS':
            assert {n for n,r in records.items() if r['status']=='Private'}=={46,47,48}
            assert not records[46]['links'] and not records[47]['links'] and not records[48]['links']
            assert not data['retired'][0]['links']
            assert all(sources[i]['url'].endswith('export?format=pdf#page=9') for i in records[49]['links'])
        for s in data['sections']:
            if key == 'OT3':
                # A passage or slide by itself is not a classroom demonstration.
                for entry in [s, *s['parts']]:
                    frames = [sources[i] for i in entry.get('display', [])]
                    assert any(f.get('activity') or f.get('visualKind') in ('clip', 'photograph')
                               for f in frames), (s['id'], entry.get('h', 'opening'))
            opening = sources[s['display'][0]]['preview']
            assert opening not in openings, (key, s['id'], 'repeated opening visual')
            openings.add(opening)
            # Within one page every slide is a new view. A cross-portfolio
            # comparison can revisit an item while changing its context.
            views = [sources[i]['preview'] for entry in [s, *s['parts']] for i in entry.get('display', [])]
            assert len(views) == len(set(views)), (key, s['id'], 'repeated slide')
            if key == 'CS' and s['id'] in data['primary'] and s['id'] != 'P3':
                timeline = s['timeline']
                moments = timeline['moments']
                assert timeline['seconds'] > 0 and len({m['date'] for m in moments}) > 1
                assert len({sources[m['visual']]['preview'] for m in moments}) == len(moments)
                assert any(sources[m['visual']]['format'] == 'MP4' for m in moments)
                for m in moments:
                    assert m['caption'] and sources[m['visual']].get('visualKind'), m['heading']
                    if 'companion' in m:
                        assert m['companion'] in s['links']
                    assert m['visual'] in s['links'] and m['source'] in s['links']
                    assert m['heading'] and m['body'] and m['mark']
                    assert sources[m['visual']]['format'] in ('PDF', 'PPTX', 'JPG', 'MP4', 'DOCX')
                    if m['recorded']:
                        fragment = urlsplit(sources[m['source']]['url']).fragment
                        assert fragment == 't-' + m['mark'].replace(':', '').zfill(6)
                asset = site / 'assets/sequences' / s['id']
                with asset.with_suffix('.mp4').open('rb') as clip:
                    assert clip.read(8)[4:] == b'ftyp'
                with asset.with_suffix('.jpg').open('rb') as poster:
                    assert poster.read(2) == bytes.fromhex('ffd8')
            for entry in [s]+s['parts']:
                slides=entry.get('display',[])
                if slides:
                    group = tuple(sorted(sources[i]['preview'] for i in slides))
                    label = (key, s['id'], entry.get('h', 'opening'))
                    assert group not in comparisons, (label, 'repeats', comparisons.get(group))
                    comparisons[group] = label
                if entry is s or entry['links'] or s['id'] in data['primary']:
                    assert all(sources[i].get('visualKind') and (sources[i]['format'] in ('MP4','JPG') or not sources[i].get('portrait')) for i in slides), entry.get('h',s['id'])
                    assert set(slides)<=set(entry['links']), s['id']
                    assert len({sources[i]['preview'] for i in slides})>=2, s['id']
                    assert all(sources[i].get('role')!='context' for i in slides), s['id']
                else:
                    assert not slides
                for route in entry.get('related',{}).values():
                    head,_,tail=route.partition('/')
                    assert head in ids, route
                    if tail.startswith('part-'):
                        dest=next(x for x in data['sections'] if x['id']==head)
                        assert 1<=int(tail[5:])<=len(dest['parts']), route
        covered=set()
        for entry in data['records']+data['sections']+data['refs']+data['courses']:
            assert entry['title'].strip()
            assert set(entry['links'])<=set(range(len(sources)))
        for entry in data['records']:
            assert entry['pages'] and entry['sections'] and set(entry['sections'])<=ids
            assert bool(entry['status'])!=bool(entry['links'])
            assert entry['sections']==[s['id'] for s in data['sections'] if entry['id'] in s['numbers']]
            if key == 'OT3':
                assert entry['links'] and len(entry['links'])==len(set(entry['links']))
            # OT3 39 is the institutional program listing. All other public
            # entries must open with a visual artifact, including discussions.
            if entry['links'] and not (key=='OT3' and entry['id']==39):
                lead=sources[entry['links'][0]]
                assert lead.get('preview') and lead.get('role')!='context', (key,entry['id'])
                assert lead['format'] not in ('MD','TXT','TEX'), (key,entry['id'])
            assert entry['note'].strip()
        for s in data['sections']:
            assert set(s['numbers'])<=numbers
            covered.update(s['links'])
            for part in s['parts']:
                assert set(part['links'])<=set(s['links'])
                assert set(part['numbers'])<=numbers
            if s['id'] in data['primary']:
                assert s['branches'] and s['lesson'] and s['paragraphs'] and s['connection']
                assert set(s['numbers'])<={n for p in s['parts'] for n in p['numbers']}
            for i in s['links']:
                if sources[i]['format'] == 'MD':
                    assert sources[i]['paired'] in s['links'], (s['id'], i)
            links=urls_in(root/key/(s['id']+'.md'))
            assert links=={sources[i]['url'] for i in s['links']}, s['id']
            assert set(s['numbers'])=={n for p in s['parts'] for n in p['numbers']}
            for p in s['parts']:
                for n in p['numbers']:
                    if key=='CS' and records[n]['links']:
                        assert set(records[n]['links']) & set(p['links']), (s['id'],p['h'],n)
            assert len(s['links'])==len(set(s['links'])), s['id']
            body=(root/key/(s['id']+'.md')).read_text(encoding='utf-8')
            # GitHub readers should also see the document or visual beside a note.
            notes = [sources[i]['url'] for i in s['links'] if sources[i]['format']=='MD']
            for line in body.splitlines():
                if any(url in line for url in notes):
                    assert '<img ' in line or '[![' in line, (s['id'], 'missing companion')
            for img in re.findall(r'<img [^>]*src="([^"]+)"', body):
                assert (root/key/img).is_file(), (s['id'],img)
            assert sources[s['display'][0]]['preview'] in body, (key, s['id'], 'missing GitHub opening')
            played=set()
            for line in body.splitlines():
                part = re.search(r'/part-(\d+)">Play this comparison</a>', line)
                if part:
                    played.add(int(part[1]))
                    target = s['parts'][int(part[1])-1]
                    images = re.findall(r'previews/([a-f0-9]+\.webp)', line)
                    assert images == [sources[i]['preview'] for i in target['display']], (key, s['id'], part[1])
            assert played == {j for j, part in enumerate(s['parts'], 1) if part.get('display')}, s['id']
            for n in s['numbers']:
                assert body.count(f'id="item-{n}"')==1, (s['id'],n)
            if key == 'OT3':
                for url in links:
                    assert body.count(']('+url+')')==1, (s['id'],url)
        assert covered==set(range(len(sources)))
        public=sum(bool(r['links']) for r in data['records'])
        print(key,len(ids),'sections,',public,'of',total,'numbered entries with reader links,',len(src),'destinations')
    # OT3 player thumbnails are separate from the original artifact thumbnails.
    sources = json.loads((site / 'ot3' / 'evidence.json').read_text(encoding='utf-8'))['sources']
    cards = site / 'ot3' / 'previews'
    activities = {f['preview']: f['activity'] for f in sources if f.get('activity')}
    assert set(activities) == {p.name for p in cards.glob('*.webp')}
    workbench = (site / 'ot3' / 'workbench.js').read_text(encoding='utf-8')
    for preview, name in activities.items():
        assert (cards / preview).read_bytes()[8:12] == b'WEBP'
        assert 'lab.' + name + '=' in workbench, name
    assert previews==set((site/'assets/previews').glob('*.webp'))
    print(len(previews),'unique source previews,',len(comparisons),'distinct player selections')
    for f in (root/'Artifacts').rglob('*'):
        if f.is_file():
            assert any(unquote(urlsplit(u).path).endswith('/'+f.relative_to(root).as_posix()) for u in all_links), f
    print(len(all_links),'distinct destinations including passages across both sites')
if __name__=='__main__':
    check()
