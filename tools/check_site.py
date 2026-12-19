"""Check the public portfolio crosswalk. Run from the repository root with Python 3."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import re, json, html

def urls_in(path):
    return set(re.findall(r'\]\((https://[^)]+)\)', path.read_text(encoding='utf-8')))

def check(root=Path('.'), site=Path('docs')):
    all_links=set()
    for key, pieces, total, refs, courses in [('CS',10,55,52,13),('OT3',5,46,7,16)]:
        directory=site/key.lower()
        data=json.loads((directory/'evidence.json').read_text(encoding='utf-8'))
        fallback=(directory/'index.html').read_text(encoding='utf-8')
        sources=data['sources']
        src={s['url'] for s in sources}
        assert len(src)==len(sources)
        for s in sources:
            u=urlsplit(s['url'])
            assert u.scheme=='https' and u.hostname and not u.username and not u.password
            assert not re.search(r'/(?:tree|folders|edit)(?:/|$)',u.path), u.path
            assert s['title'].strip() and s['format'] and html.escape(s['url']) in fallback
        if key=='OT3':
            for url in src:
                assert fallback.count('href="'+html.escape(url)+'"')==1, url
        all_links.update(src)
        ids={s['id'] for s in data['sections']}
        assert ids=={p.stem for p in (root/key).glob('*.md') if p.stem!='README'}
        assert len(data['primary'])==pieces and set(data['primary'])<=ids
        assert len(data['refs'])==refs and len(data['courses'])==courses
        assert [r['id'] for r in data['records']]==list(range(1,total+1))
        numbers=set(range(1,total+1))
        covered=set()
        for entry in data['records']+data['sections']+data['refs']+data['courses']:
            assert entry['title'].strip()
            assert set(entry['links'])<=set(range(len(sources)))
        for entry in data['records']:
            assert entry['pages'] and entry['sections'] and set(entry['sections'])<=ids
            assert bool(entry['status'])!=bool(entry['links'])
            if key == 'OT3':
                assert entry['sections']==[s['id'] for s in data['sections'] if entry['id'] in s['numbers']]
                assert entry['links'] and len(entry['links'])==len(set(entry['links']))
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
            links=urls_in(root/key/(s['id']+'.md'))
            assert links<={sources[i]['url'] for i in s['links']}, s['id']
            if key == 'OT3':
                assert len(s['links'])==len(set(s['links'])), s['id']
                body=(root/key/(s['id']+'.md')).read_text(encoding='utf-8')
                for n in s['numbers']:
                    assert body.count(f'id="item-{n}"')==1, (s['id'],n)
                for url in links:
                    assert body.count(']('+url+')')==1, (s['id'],url)
                assert links=={sources[i]['url'] for i in s['links']}, s['id']
                assert set(s['numbers'])=={n for p in s['parts'] for n in p['numbers']}
                for n in s['numbers']:
                    assert set(data['records'][n-1]['links']) & set(s['links']), (s['id'],n)
        assert covered==set(range(len(sources)))
        public=sum(bool(r['links']) for r in data['records'])
        print(key,len(ids),'sections,',public,'of',total,'numbered entries with reader links,',len(src),'destinations')
    for f in (root/'Artifacts').rglob('*'):
        if f.is_file():
            assert any(unquote(urlsplit(u).path).endswith('/'+f.relative_to(root).as_posix()) for u in all_links), f
    print(len(all_links),'distinct destinations including passages across both sites')
if __name__=='__main__':
    check()
