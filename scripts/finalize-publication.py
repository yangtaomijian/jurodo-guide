"""Add canonical links and page-specific sharing URLs to generated pages."""
from pathlib import Path
from base64 import b64encode
import re
import hashlib
import json
from urllib.parse import urljoin, urlsplit, urlunsplit

SITE = "https://jurodo.carambi.com/"
HOME_ALIAS = SITE + "index.html"
ANCHOR_HREF = re.compile(r"""(<a\b[^>]*?\s+href=(["']))(.*?)\2""", re.IGNORECASE)

def prefer_root_home(match, page_url):
    target = urlsplit(urljoin(page_url, match[3]))
    if target.scheme == "https" and target.netloc == "jurodo.carambi.com" and target.path == "/index.html":
        return match[1] + urlunsplit(("", "", "/", target.query, target.fragment)) + match[2]
    if target.netloc == "jurodo.carambi.com" and target.path == "/save-check/index.html":
        return match[1] + urlunsplit(("", "", "/save-check/", target.query, target.fragment)) + match[2]
    return match[0]

root=Path(__file__).resolve().parents[1]/'_site'
assets = root / 'assets'
sources = root.parent / 'assets'
# Reuse the existing, independently maintained script fragments. Only the
# article UI needs the composer. Neither bundle owns the host/API checks.
def discussion_script(name, bundle):
    fragment = (sources / f'jd-discussion-{name}.html').read_text()
    script, = re.findall(r'<script>(.*?)</script>', fragment, re.S)
    if name == 'badges':
        # The read-only hub displays badges and remembers their visibility,
        # but only article pages expose the editor. Keep a single badge source.
        before, rest = script.split('  // BEGIN badge composer\n')
        editor, after = rest.split('  // END badge composer\n')
        if bundle == 'hub':
            full = 'window.__jdBadges = {append,visibility,create};'
            if after.count(full) != 1:
                raise ValueError('Check badge exports for the discussion hub')
            after = after.replace(full, 'window.__jdBadges = {append,visibility};')
            editor = ''
        script = before + editor + after
    return script.strip()

for bundle, parts in [('article', ('expressions', 'badges', 'community', 'images', 'ui')),
                      ('hub', ('badges', 'hub'))]:
    (assets / f'jd-discussion-{bundle}.js').write_text(
        '\n'.join(discussion_script(name, bundle) for name in parts) + '\n')

# Keep stable filenames for old links. New pages use content-addressed copies.
def digest(data):
    return hashlib.sha256(data).hexdigest()[:12]

def version(source, data):
    variant = source.with_name(f"{source.stem}.{digest(data)}{source.suffix}")
    variant.write_bytes(data)
    return variant.name

# Preserve the original rule order. The hub has no article editor.
discussion = (assets / 'jd-discussion.css').read_text()
article = discussion.index('#jd-public-discussion .jd-discussion {')
shared = discussion.index(':is(#jd-public-discussion,#jd-discussion-hub)')
assert article < shared and '#jd-discussion-hub' not in discussion[:shared]
assert discussion[:article].rstrip().endswith('}')
# Reactions, the editor, upload viewer and subscription forms only mount on articles.
editor = discussion.index('/* Compact comment toolbar;', shared)
footer = discussion.index('/* Publication footer', editor)
badge_picker = discussion.index('#jd-public-discussion .jd-badge-row {', footer)
pixels = discussion.index('/* Pixel badges,', badge_picker)
assert '#jd-discussion-hub' not in discussion[editor:footer] + discussion[badge_picker:pixels]
# Preserve the original sheet and its content-addressed URL for cached pages.
(assets / 'jd-discussion-list.css').write_bytes((Path(__file__).parent / 'compatible/assets/jd-discussion-list.css').read_bytes())
(assets / 'jd-discussion-index.css').write_text(discussion[:article] + discussion[shared:editor] + discussion[footer:badge_picker] + discussion[pixels:])
critical = discussion[:article] + next(line for line in discussion.splitlines() if line.startswith('.jd-discussions-entry {'))
# The publication footer also appears on pages that never request comments.
# Keep it available from first paint without fetching the editor stylesheet.
critical += discussion[footer:discussion.index('/* Optional player badges.', footer)]


# The standalone reader loads the guide's matching code only on demand.
reader = Path(__file__).parent / 'reader'
lookup = (sources / 'guide-lookup.js').read_text()
core = lookup[lookup.index('const foldSearchScript ='):lookup.index('async function updateResults()')]
engine = (reader / 'search.js').read_text() + """
;(() => {
const guideIndexURL = new URL('../guide-search.json', location.href);
guideIndexURL.searchParams.set('v','INDEX_VERSION');
const converterURL = '/assets/vendor/opencc-js/t2cn.js';
""" + core + """
let titles;
window.castLookup = async raw => {
  const entries = await loadIndex();
  titles ??= new Map(entries.filter(e => !e.href.includes('#')).map(e => [e.href,e.name]));
  const query = normalize(window.guide7.query(foldSearchScript(raw)));
  return findMatches(entries,query).map(({entry}) => {
    const page = entry.href.split('#')[0];
    const section = page === 'background/profiles.html' && entry.href.includes('#')
      ? entry.name.split(' · ')[0] : '';
    return {href:entry.href,title:titles.get(page) || '兽劳动攻略首页',section};
  });
};
})();
"""
engine = engine.replace('INDEX_VERSION',digest((root/'guide-search.json').read_bytes()))
lookup_name = version(assets / 'jd-profile-lookup.js', engine.encode())
(assets / 'jd-profiles.js').write_text((sources / 'jd-profiles.js').read_text() + '\n' +
    (reader / 'profile-search.js').read_text().replace('LOOKUP_URL','/assets/'+lookup_name))

versions = {}
for source in assets.rglob('*'):
    if source.suffix not in ('.css', '.js') or re.search(r'\.[a-f0-9]{12}\.', source.name):
        continue
    versions[source.relative_to(root).as_posix()] = version(source, source.read_bytes())

# Quarto 1.9.38 reads preferences outside try/catch, even on pages with no
# tabsets. Patch generated copies only, keeping native Storage intact.
libs = root / 'site_libs'
for path in ('quarto-html/tabsets/tabsets.js', 'quarto-html/quarto.js', 'quarto-nav/quarto-nav.js'):
    source = libs / path
    script = re.sub(r'\b(?:window\.)?localStorage\.', 'window.__jdQuartoStorage.', source.read_text())
    if path == 'quarto-html/quarto.js':
        script = script.replace('./tabsets/tabsets.js', './tabsets/' + versions['site_libs/quarto-html/tabsets/tabsets.js'])
    versions[source.relative_to(root).as_posix()] = version(source, script.encode())

resource = re.compile(r"""(["'](?:[./]*))((?:assets|site_libs)/[\w./-]+\.(?:css|js))(?=["'])""")
def version_link(match):
    path = match[2]
    original = re.sub(r'\.[a-f0-9]{12}(?=\.(css|js)$)', '', path)
    if original not in versions:
        return match[0]
    return match[1] + original.rsplit('/', 1)[0] + '/' + versions[original]

index_version = digest((root/'guide-search.json').read_bytes())
# Inline the badge catalogue before the synchronous discussion UI starts.
badges = json.loads((root.parent/'assets/jd-discussion-badges.json').read_text())
catalog = json.dumps(badges, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
for page in root.rglob('*.html'):
    text=page.read_text().replace('/* JD_BADGE_CATALOG */ null', catalog)
    text = text.replace('site_libs/bootstrap/bootstrap-icons.css', 'assets/guide-icons.css')
    # Quarto enables the alternate sheet by switching its rel. Defer the
    # large dark layer on light pages, retaining its original cascade order.
    text = re.sub(r'(<link href="[^"]*/bootstrap-dark-[a-f0-9]+\.min\.css" )rel="stylesheet"',
                  r'\1rel="disabled-stylesheet"', text)
    if page.name == 'discussions.html':
        text = text.replace('assets/jd-discussion.css', 'assets/jd-discussion-index.css')
    elif 'assets/jd-discussion.css' in text:
        def lazy_sheet(m):
            return ('<style id="jd-comment-layout">' + critical + '</style>'
                    '<link data-discussion-href="' + m[1] + 'assets/' + versions['assets/jd-discussion.css'] + '">')
        text, count = re.subn(r'<link rel="stylesheet" href="([^"]*)assets/jd-discussion\.css">', lazy_sheet, text)
        assert count == 1, page
    text = resource.sub(version_link, text)
    text = text.replace('window.localStorage.getItem("quarto-color-scheme"', 'window.__jdQuartoStorage.getItem("quarto-color-scheme"')
    text = text.replace('window.localStorage.setItem("quarto-color-scheme"', 'window.__jdQuartoStorage.setItem("quarto-color-scheme"')
    # System colors may have changed while a manual override was active.
    text = text.replace('return storageValue != null ? storageValue : localAlternateSentinel;',
                        "return storageValue ?? (queryPrefersDark.matches ? 'alternate' : 'default');")
    text = re.sub(r'data-guide-index="[^"]*"', f'data-guide-index="{index_version}"', text)
    relative = page.relative_to(root).as_posix()
    # This guide also accepts local files. Keep the normal discussion UI,
    # but don't inject the production analytics loader on the reader.
    if relative == "collectibles/timeline-completion.html":
        text = re.sub(r'<!-- Cloudflare Web Analytics -->.*?<!-- End Cloudflare Web Analytics -->', '', text, flags=re.S)
    page_url = SITE + relative
    canonical = SITE if relative == "index.html" else page_url
    if relative == "save-check/index.html":
        canonical = SITE + "save-check/"
        # Both pages sit one level below the site root. Reuse only the
        # generated navigation links, leaving Quarto scripts and tools behind.
        if '<!-- JD_GUIDE_LINKS -->' in text:
            guide = (root/'collectibles/timeline-completion.html').read_text()
            links, = re.findall(r'(<div class="navbar-brand-container\b.*?</ul>)\s*<div class="quarto-navbar-tools"', guide, re.S)
            text = text.replace('<!-- JD_GUIDE_LINKS -->', links)
        icon = b64encode((sources/'favicon-32x32.png').read_bytes()).decode('ascii')
        text = text.replace('<!-- JD_INLINE_ICON -->', f'<link rel="icon" href="data:image/png;base64,{icon}">')
    text = ANCHOR_HREF.sub(lambda match: prefer_root_home(match, page_url), text)
    text=re.sub(r'<link\s+[^>]*rel=["\']canonical["\'][^>]*>\s*','',text)
    text=re.sub(r'<meta\s+[^>]*property=["\']og:(?:url|type)["\'][^>]*>\s*','',text)
    metadata = (
        f'<link rel="canonical" href="{canonical}">\n'
        f'<meta property="og:url" content="{canonical}">\n'
        '<meta property="og:type" content="website">\n'
    )
    text=text.replace('</head>',metadata+'</head>',1)
    page.write_text(text)
# Keep the physical index.html for old links; advertise only the root URL.
sitemap = root / "sitemap.xml"
xml = sitemap.read_text().replace(f"<loc>{HOME_ALIAS}</loc>", f"<loc>{SITE}</loc>")
# Quarto copies the standalone reader as a resource, outside its rendered pages.
profiles_loc = f"<loc>{SITE}background/profiles.html</loc>"
if profiles_loc not in xml:
    xml = xml.replace("</urlset>", f"  <url>\n    {profiles_loc}\n  </url>\n</urlset>")
sitemap.write_text(xml)
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://jurodo.carambi.com/sitemap.xml\n')
