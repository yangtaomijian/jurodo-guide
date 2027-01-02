import os
import hashlib
"""Validate and sanitize only the generated publication directory."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree
import json
import re
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'_site'
SITE = "https://jurodo.carambi.com/"
HOME_ALIAS = SITE + "index.html"
PRIVATE_PATH = re.compile(r'(?:/(?:Users|home|tmp)/|/private/var/|file://|[A-Za-z]:[\\/](?:Users|Documents and Settings|Temp)[\\/])', re.IGNORECASE)
class Page(HTMLParser):
    def __init__(self,text):
        super().__init__(); self.ids=[]; self.links=[]; self.canonical=[]; self.policies=[]; self.scripts=[]; self.robots=[]; self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='meta' and a.get('name','').lower()=='robots':self.robots.append(a.get('content',''))
        if tag=='meta' and a.get('http-equiv','').lower()=='content-security-policy':
            self.policies.append(a.get('content',''))
        if tag=='script':self.scripts.append(a.get('src') or '')
        if 'id' in a:self.ids.append(a['id'])
        for key in ('href','src','data-catalog','data-converter'):
            if a.get(key):self.links.append(a[key])
        if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
for f in OUT.rglob('.DS_Store'):f.unlink()
pages={p:Page(p.read_text()) for p in OUT.rglob('*.html')}
errors=[]
def check(source,link):
    u=urlsplit(link)
    if u.scheme or u.netloc:return
    target=OUT/u.path.lstrip('/') if u.path.startswith('/') else source.parent/unquote(u.path) if u.path else source
    target=target.resolve()
    if target.is_dir():target=target/'index.html'
    if not target.exists():errors.append(f'missing {source.relative_to(OUT)}: {link}');return
    if u.fragment and target in pages and unquote(u.fragment) not in pages[target].ids:errors.append(f'anchor {link}')
for shape in ('rest', 'knit', 'knit-down'):
    for scale in ('', '@2x'):
        asset = Path('assets/cursors') / f'{shape}{scale}.png'
        if not (OUT/asset).is_file() or (OUT/asset).read_bytes() != (ROOT/asset).read_bytes():
            errors.append(f'missing or changed cursor asset: {asset}')
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]

index_version = digest(OUT/'guide-search.json')
profile_version = digest(OUT/'profile-search.json')
versions = {}
for source in (OUT/'assets').rglob('*'):
    if source.suffix not in ('.css', '.js') or re.search(r'\.[a-f0-9]{12}\.', source.name):
        continue
    variant = source.with_name(f"{source.stem}.{digest(source)}{source.suffix}")
    if not variant.is_file() or source.read_bytes() != variant.read_bytes():
        errors.append(f'missing or incorrect asset: {variant.name}')
    versions[source.relative_to(OUT/'assets').as_posix()] = variant.relative_to(OUT/'assets').as_posix()
# Reader bundles are content-addressed at packaging time. Check both source and output.
from reader.reader_assets import bundles
from reader import reader_upgrade, community
for name, expected in (*bundles(), *reader_upgrade.bundles(), *community.bundles()):
    path = OUT / 'assets/reader' / name
    if not path.is_file() or path.read_bytes() != expected:
        errors.append(f'missing or incorrect reader asset: {name}')
    if path.suffix in ('.js', '.css'):
        versions['reader/' + name] = 'reader/' + name
profiles = OUT/'background/profiles.html'
world = OUT/'background/world.html'
if profiles not in pages: errors.append('missing character profiles')
if world not in pages: errors.append('missing world reader')
reader_script = (OUT/'assets/jd-profiles.js').read_text()
if reader_script.count('https://static.cloudflareinsights.com/beacon.min.js') != 1:
    errors.append('missing or duplicate reader analytics loader')
world_data = json.JSONDecoder().raw_decode((OUT/'assets/jd-world-data.js').read_text().split('const WORLD=',1)[1])[0]
if len(world_data) != 9 or sum(len(b['rows']) for b in world_data.values()) < 140:
    errors.append('incomplete world catalogue')

checker = OUT/'save-check/index.html'
timeline = OUT/'collectibles/timeline-completion.html'
if checker not in pages:errors.append('missing save checker')
# The WOFF subset is built with fontTools.subset from Quarto's bundled
# bootstrap-icons.woff using the code points in guide-icons.css. Catch
# new icon classes and changes to upstream mappings before publishing.
icons = (OUT/'assets/guide-icons.css').read_text()
upstream = (OUT/'site_libs/bootstrap/bootstrap-icons.css').read_text()
icon_rules = {line.split('::')[0][1:]: line for line in icons.splitlines() if line.startswith('.bi-')}
if not icon_rules or not all(rule in upstream for rule in icon_rules.values()):
    errors.append('check Bootstrap icon subset against upstream')
font = OUT/'assets/fonts/bootstrap-icons-1.13.1-guide.woff'
if not font.is_file() or font.name not in icons or not font.read_bytes().startswith(b'wOFF'):
    errors.append('missing guide icon font')
used_icons = set()
for source in OUT.rglob('*'):
    if source.suffix in ('.html', '.js', '.css') and source.name != 'bootstrap-icons.css' and not source.name.startswith('guide-icons.'):
        used_icons.update(re.findall(r'(?<![\w-])bi-[a-z0-9-]+\b', source.read_text()))
if used_icons.difference(icon_rules):
    errors.append(f'extend guide icon subset: {sorted(used_icons.difference(icon_rules))}')
# The target catalogue is lazy-loaded, so the HTML link walk cannot see these IDs.
def catalogue(script, name):
    source=(OUT/'assets'/script).read_text()
    return json.JSONDecoder().raw_decode(source.split(f'const {name} = ',1)[1])[0]
days=catalogue('save-data.js','jdTimelineDays')
groups=catalogue('save-data.js','jdTimelineGroups')
targets=catalogue('save-targets.js','jdTimelineTargets')
if len(groups)!=170 or len(targets)!=1019 or set(days)!=set(map(str,range(1,36))):
    errors.append('unexpected 1.3.1 timeline catalogue size')
if Counter(str(i) for ids in days.values() for i in ids)!=Counter(targets.keys()):
    errors.append('timeline targets must match unique item IDs')
for day,ids in days.items():
    assigned=[i for key,row in groups.items() if key.startswith('D'+day+'/') for i in row]
    if sorted(assigned)!=sorted(ids):errors.append(f'incorrect timeline groups D{day}')
for ident,(place,label,href) in targets.items():
    if not place or not label or not re.fullmatch(r'\.\./(?:guide/d[0-9]+(?:-lunch)?|collectibles/achievements)\.html#[a-zA-Z0-9_-]+',href):
        errors.append(f'invalid timeline target {ident}')
    else:
        check(checker,href)
if any(f.suffix.lower() in ('.rmmzsave','.rpgsave') for f in OUT.rglob('*')):
    errors.append('game save in publication')
for p,h in pages.items():
    for link in h.links:check(p,link)
    for k,n in Counter(h.ids).items():
        if n>1 and k not in ('quarto-text-highlighting-styles','quarto-bootstrap'):errors.append(f'duplicate {p.name} {k}')
    relative = p.relative_to(OUT).as_posix()
    if relative == '404.html':
        if (p.read_bytes() != (ROOT/'scripts/reader/not-found.html').read_bytes() or
                'noindex,follow' not in p.read_text() or h.canonical or h.scripts != ['', '']):
            errors.append('invalid standalone recovery page')
        continue
    expected = SITE if relative == "index.html" else SITE + relative
    for link in h.links:
        target = urlsplit(urljoin(SITE + relative, link))
        if target.scheme == "https" and target.netloc == "jurodo.carambi.com" and target.path == "/index.html":
            errors.append(f"legacy homepage link {relative}: {link}")
    if p==checker:expected=SITE+'save-check/'
    if h.canonical!=[expected]:errors.append(f'canonical {p.name} {h.canonical}')
    t=p.read_text()
    if PRIVATE_PATH.search(t):errors.append(f'private local path {p.name}')
    for bad in ('chatgpt-conversation://','../research/','../reference/','__pwDiscussion','site: \'password\''):
        if bad in t:errors.append(f'private or wrong site marker {p.name}: {bad}')
    if p in (checker, timeline):
        if any(token in t for token in ('data-jd-analytics','cloudflareinsights.com','data-cf-beacon')):
            errors.append(f'analytics on file reader: {relative}')
        if any(urlsplit(src).scheme or urlsplit(src).netloc for src in h.scripts):
            errors.append(f'external script on file reader: {relative}')
    elif any('save-core.' in link or 'save-targets.' in link or 'save-data.' in link for link in h.links):
        errors.append(f'unrelated page loads save reader data: {relative}')
    if p in (profiles, world):
        # Only local, versioned script tags. The production loader runs from the reader bundle.
        if (len(h.policies) != 1 or "script-src 'self' https://static.cloudflareinsights.com/beacon.min.js https://challenges.cloudflare.com;" not in h.policies[0]
                or "connect-src 'self' https://cloudflareinsights.com https://discussion.carambi.com; frame-src https://challenges.cloudflare.com;" not in h.policies[0]):
            errors.append(f'invalid reader analytics policy: {relative}')
        expected_scripts = ['../assets/'+versions[name] for name in ('jd-profiles-data.js', 'jd-world-data.js', 'jd-profiles.js')]
        for ext, links in [('js', expected_scripts), ('css', [])]:
            candidates = list((OUT / 'assets/reader').glob(f'reference-feedback.*.{ext}'))
            valid = [f for f in candidates if f.name == 'reference-feedback.' + hashlib.sha256(f.read_bytes()).hexdigest()[:12] + '.' + ext and '/' + f.relative_to(OUT).as_posix() in h.scripts + h.links]
            if len(valid) != 1:
                errors.append(f'invalid feedback {ext} on {relative}')
            elif ext == 'js':
                links.append('/' + valid[0].relative_to(OUT).as_posix())
        if h.scripts != expected_scripts or '../assets/'+versions['jd-profiles.css'] not in h.links:
            errors.append('invalid character reader assets')
        source = (OUT/'assets/jd-profiles-data.js').read_text()
        data, names, heads = json.JSONDecoder().raw_decode(source.split('const [DATA,NAMES,HEAD]=',1)[1])[0]
        _, edition, art = json.JSONDecoder().raw_decode(source.split('const [SITE,VERSION,ART]=',1)[1])[0]
        if p == world:
            if h.robots != ['nosnippet'] or '<h1>兽劳动世界志</h1>' not in t or not h.policies:
                errors.append('check world reader title and snippet protection')
            for k,b in world_data.items():
                if k not in h.ids or b['intro'] not in t or not (OUT/'assets/world'/(k+'.svg')).is_file():
                    errors.append('missing world entry or illustration: '+k)
                if set(b['see']) - world_data.keys() or any(k not in world_data[v]['see'] for v in b['see']):
                    errors.append('check world crosslinks: '+k)
                ids = {r['id'] for r in b['rows']}
                if len(ids)!=len(b['rows']) or any(not r['body'] or not r['source'] or not r['sec'] for r in b['rows']):
                    errors.append('invalid world paragraphs: '+k)
                for member,(i,j) in b['peers'].items():
                    if j not in ids or not any(r['id']==i and not r.get('other') for r in data.get(member,[])):
                        errors.append('invalid world/profile pair: '+k+' / '+member)
            continue
        if h.robots != ['nosnippet'] or '<h1 id="compare">兽劳动人物志</h1>' not in t or not h.policies:
            errors.append('check character reader title and snippet protection')
        if index_version not in (OUT/'assets/jd-profiles.js').read_text():
            errors.append('stale character reader guide index')
        summaries = re.findall(r'<section id="(\w+)"><h2><a href="([^"]+)">([^<]+)</a></h2><p>([^<]+)</p></section>', t)
        if [key for key, _, _, _ in summaries] != list(data):
            errors.append('missing or incomplete static character index')
        for key, href, name, excerpt in summaries:
            if (key not in heads or name != heads[key][5] or not heads[key][2].startswith(excerpt)
                    or not excerpt.endswith('。') or href != '#'+key):
                errors.append(f'check public character introduction or link: {key}')
        roster = json.loads((ROOT/'assets/jd-discussion-badges.json').read_text())['characters']
        if (len(roster) != 12 or set(data) != set(roster) or set(data) != set(art) or
                set(data) != set(heads) or not set(roster).issubset(h.ids)):
            errors.append('character navigation does not match badge catalogue')
        expected = {}
        relations = set()
        for key, rows in data.items():
            prefix = 'background/profiles.html#'+key
            expected[prefix] = (heads[key][2], heads[key][3])
            if not art[key].startswith('data:image/') or not names.get(key):
                errors.append(f'check character portrait and label: {key}')
            for i, row in enumerate(rows):
                other = row.get('other')
                route = prefix+'/r'+str(i)+('/'+other if other else '')
                expected[route] = (row['body'], row['src'])
                if (i != row['id'] or not all(row.get(field) for field in ('sec','title','body','src'))
                        or bool(other) != (row['sec']=='人际关系')):
                    errors.append(f'check character entry: {route}')
                if not other:
                    continue
                if other not in names or other == key:
                    errors.append(f'check relation title: {route}')
                if other not in data and not other.startswith(key+'-f'):
                    errors.append(f'unknown character relation: {route}')
                if other in data:
                    relations.add((key,other))
        for key,other in relations:
            if (other,key) not in relations:
                errors.append(f'missing reciprocal character relation: {key} -> {other}')
        if edition != '1.3.1' or len(relations)<86 or len(expected)<393:
            errors.append('incomplete 1.3.1 character catalogue')
        for k,b in world_data.items():
            prefix = 'background/world.html#'+k
            expected[prefix] = (b['intro'], b['source'])
            for r in b['rows']:
                expected[prefix+'/r'+str(r['id'])] = (r['body'], r['source'])
        records = json.loads((OUT/'profile-search.json').read_text())
        if [r['href'] for r in records] != list(expected):
            errors.append('inconsistent character search destinations')
        for r in records:
            if not all(part in r['terms'] for part in expected.get(r['href'], ())):
                errors.append('missing character text or source: '+r['href'])
        continue
    if p==checker:
        # Share local navigation only. No analytics or remote transports.
        scripts = ['jd-mobile-shell.js', 'save-data.js', 'save-targets.js', 'save-core.js', 'save-check.js']
        allowed = ['../assets/'+versions[name] for name in scripts]
        if re.findall(r'<script defer src="([^"]+)"></script>',t)!=allowed or t.count('<script')!=len(scripts):
            errors.append('unexpected save checker scripts')
        for css in ('kt-publication.css','guide.css','jd-mobile-shell.css','jd-reading.css','save-check.css'):
            if '../assets/'+versions[css] not in h.links:
                errors.append('missing versioned checker stylesheet: '+css)
        if ('navbar-brand-container' not in t or 'kt-search-launcher' not in h.ids
            or re.search(r'<[^>]+\son\w+\s*=', t, re.I)):
            errors.append('invalid checker navigation or inline event handler')
        policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
        if not any(link.startswith('data:image/png;base64,') for link in h.links):
            errors.append('missing inline reader icon')
        if (h.policies != [policy] or t.index(policy) > t.index('<script') or
            'noindex,nofollow' not in t or '<meta name="referrer" content="no-referrer">' not in t):
            errors.append('missing save checker privacy restrictions')
        continue
    if t.count('class="jd-publication-footer"') != 1:errors.append(f'publication footer {p.name}')
    if h.ids.count('cursor-style') != 1:errors.append(f'missing cursor switch: {p.name}')
    if 'class="jd-feedback-slot"' not in t or '__jdFeedbackDialog' not in t:errors.append(f'feedback entry/dialog {p.name}')
    required = ['jd-cursor.css', 'jd-feedback.css', 'guide-lookup.js', 'guide-icons.css', 'vendor/opencc-js/t2cn.js']
    if not re.search(r'bootstrap-dark-[a-f0-9]+\.min\.css" rel="disabled-stylesheet"', t):
        errors.append(f'missing lazy dark stylesheet: {relative}')
    if any('/vendor/opencc-js/' in src for src in h.scripts):
        errors.append(f'unexpected search converter loading: {relative}')
    if relative == 'discussions.html':
        required.append('jd-discussion-index.css')
        if 'jd-discussion-list.' in t:
            errors.append('duplicate legacy discussion stylesheet')
    else:
        sheet = Path(os.path.relpath(OUT/'assets'/versions['jd-discussion.css'], p.parent)).as_posix()
        if (f'data-discussion-href="{sheet}"' not in t or 'id="jd-comment-layout"' not in t
                or 'sheet.href = sheet.dataset.discussionHref' not in t):
            errors.append(f'invalid lazy discussion stylesheet: {relative}')
        layout = re.search(r'<style id="jd-comment-layout">(.*?)</style>', t, re.S)
        if not layout or '.jd-publication-footer-links {' not in layout[1]:
            errors.append(f'missing initial footer layout: {relative}')
    if p == timeline:
        required.extend(['save-data.js','save-core.js','save-targets.js','completion-progress.js','completion-progress.css'])
    if p == OUT/'index.html':
        required.extend(['jd-home.css', 'jd-home.js'])
    linked = set()
    for link in h.links:
        u = urlsplit(link)
        if u.scheme or u.netloc or not u.path.endswith(('.css','.js')): continue
        asset = (OUT/u.path[1:] if u.path.startswith('/') else p.parent/u.path).resolve()
        if OUT/'assets' in asset.parents:
            linked.add(asset.relative_to(OUT/'assets').as_posix())
    for name in required:
        if versions.get(name) not in linked:errors.append(f'missing versioned asset {name}: {relative}')
    for path in linked.difference(versions.values()):
        errors.append(f'unversioned asset {path}: {relative}')
    for name in ('jd-discussion-article.js', 'jd-discussion-hub.js'):
        if name not in versions or f"'/assets/{versions[name]}'" not in t:
            errors.append(f'missing lazy discussion bundle {name}: {relative}')
    if f'data-guide-index="{index_version}"' not in t:errors.append(f'stale search index: {relative}')
    if f'data-profile-index="{profile_version}"' not in t:errors.append(f'stale profile index: {relative}')
    if 'window.__jdQuartoStorage =' not in t or 'window.localStorage.' in t:
        errors.append(f'unguarded Quarto storage: {relative}')
locs = [el.text for el in ElementTree.parse(OUT / "sitemap.xml").findall(".//{*}loc")]
expected_locs = {SITE if p == OUT / "index.html" else SITE + p.relative_to(OUT).as_posix() for p in pages if p not in (checker, OUT/'404.html')}
if len(locs) != len(expected_locs) or set(locs) != expected_locs:
    errors.append("sitemap URLs must match canonical pages without duplicates")
for row in json.loads((OUT/'guide-search.json').read_text()):
    href = row["href"]
    if urlsplit(urljoin(SITE, href))._replace(query="", fragment="").geturl() == HOME_ALIAS:
        errors.append(f"legacy home search target: {href}")
    check(OUT/'index.html', href)
if (OUT/'CNAME').read_text().strip()!='jurodo.carambi.com':errors.append('CNAME')
if any(p.name.endswith('fixtures.html') for p in OUT.rglob('*')):errors.append('fixtures in publication')
runtime=(ROOT/'assets/jd-discussion-runtime.html').read_text()
registry=json.loads(re.search(r"const pageKeys = Object.freeze\((\{.*?\})\);",runtime,re.S)[1])
for path,key in {'/guide/minigame.html':'guide.minigame','/background/characters.html':'background.characters','/background/construction.html':'background.construction','/collectibles/timeline-completion.html':'collectibles.timeline-completion'}.items():
    if registry.get(path)!=key:errors.append(f'missing independent discussion {path}')
for path,key in registry.items():
    day=re.fullmatch(r'/guide/d(\d+)(-lunch)?\.html',path)
    if day and key!=f'guide.week-{(int(day[1])-1)//7+1}':errors.append(f'weekly discussion changed {path}')
for path in ['/index.html','/','/guide/index.html','/guide/lunch-calendar.html','/discussions.html']:
    if path in registry:errors.append(f'unexpected discussion {path}')
if len(set(registry.values()))!=15:errors.append('expected five weekly + ten topical discussion groups')
if [path for path,key in registry.items() if key == 'guide.minigame'] != ['/guide/minigame.html']:errors.append('minigame discussion must be exclusive to its article')
if errors:raise SystemExit('\n'.join(errors[:30]))
print(f'Publication checks passed: {len(pages)} pages, all local links and search targets, canonical URLs, CNAME, source boundary.')
