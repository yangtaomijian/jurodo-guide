"""Attach grouped guide search and the device manager to the rendered guide."""
import hashlib
import json
from pathlib import Path
import re

SITE = 'jd'
HERE = Path(__file__).resolve().parent
EDITION = HERE / 'edition'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def bundles():
    manifest = json.loads((EDITION / 'files.json').read_text(encoding='utf-8'))
    for name, checksum in manifest.items():
        if not re.fullmatch(r'(?:guide16|locate16|privacy|library(?:-home)?|shelf)\.[a-f0-9]{12}\.(?:js|css)', name):
            raise ValueError(f'Unexpected reader module: {name}')
        data = (EDITION / name).read_bytes()
        if digest(data) != checksum or name.split('.')[1] != checksum[:12]:
            raise ValueError(f'Corrupt reader module: {name}')
        yield name, data


def once(s, old, new):
    if s.count(old) != 1:
        raise ValueError(f'Expected a unique reader hook: {old[:62]!r}')
    return s.replace(old, new)


def version(path, text):
    content = text.encode()
    target = path.with_name(path.stem + '.' + digest(content)[:12] + path.suffix)
    target.write_bytes(content)
    return target.name


def adapt_jd(s):
    begin=s.index('    for (const { entry } of matches.slice(0, resultLimit)) {')
    end=s.index('    if (matches.length > resultLimit)',begin)
    body=s[begin:end]
    make=body[body.index('      const link ='):body.index('      item.append(link);')]
    return s[:begin]+'''    function resultLink(entry) {
'''+make+'''      return link;
    }
    if (matches.length && window.guide16) {
      const rows = matches.map(({entry})=>({href:entry.href,title:entry.name,entry}));
      window.guide16.render(results,status,rawQuery,rows,item=>resultLink(item.entry));
      return;
    }
    for (const {entry} of matches.slice(0,resultLimit)) {
      const item = document.createElement("li");
      item.append(resultLink(entry));
      results.append(item);
    }
'''+s[end:]


def apply(root):
    root = Path(root).resolve()
    assets = root / 'assets/reader'
    if digest((assets / 'locate.ac1ded150fd3.js').read_bytes()) != 'ac1ded150fd3f2724daa0158a014acb8300e2e9541a5c33a98b127abe3040e3b':
        raise ValueError('Rebuild the search return module for this edition')
    if sorted(p.name for p in assets.glob('locations.*.json')) != ['locations.631913f331d0.zh.json']:
        raise ValueError('Update device manager destinations for this edition')
    urls = {}
    for name, data in bundles():
        (assets / name).write_bytes(data)
        if name in ('guide16.1e5718107b6d.css', 'guide16.d8d50ac3a22a.js'):
            continue
        urls[name.split('.')[0] + Path(name).suffix] = '/assets/reader/' + name
    tags = (f'<link rel="stylesheet" href="{urls["guide16.css"]}">'
            f'<script defer src="{urls["guide16.js"]}" data-guide="{SITE}"></script>')
    lookup = root / 'assets/guide-lookup.js'
    original = lookup.read_bytes()
    old = 'guide-lookup.' + digest(original)[:12] + '.js'
    updated = adapt_jd(original.decode())
    lookup.write_text(updated, encoding='utf-8')
    new = version(lookup, updated)
    count = 0
    for page in root.rglob('*.html'):
        if 'save-check' in page.parts:
            continue
        text = page.read_text(encoding='utf-8')
        if '/assets/reader/locate.' not in text:
            continue
        text = once(text, '/assets/reader/locate.ac1ded150fd3.js', urls['locate16.js'])
        text = once(text, '</head>', tags + '</head>')
        for family in ('library', 'library-home'):
            text, changes = re.subn(r'/assets/reader/' + family + r'\.[a-f0-9]{12}\.js', urls[family + '.js'], text)
            if changes > 1:
                raise ValueError(f'Duplicate reader module in {page.name}')
        text = once(text, old, new)
        page.write_text(text, encoding='utf-8')
        count += 1
    if not count:
        raise ValueError('No reader pages found')
