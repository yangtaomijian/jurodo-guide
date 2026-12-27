"""Report growth against the reviewed build, independently of network speed."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import re

OUT = Path(__file__).resolve().parents[1] / '_site'
# Raw bytes, one copy per URL. Update intentionally after visual and mobile QA.
BASELINE = {
    'assets/fonts/bootstrap-icons-1.13.1-guide.woff': 2884,
    'assets/fonts/newsreader-guide-v1.woff2': 19272,
    'assets/home-visual/crew-approved-composite.webp': 1210916,
    'assets/home-visual/crew-home-v1.webp': 384830,
    'assets/home-visual/worksite-empty-v13.webp': 1691524,
    'assets/home-visual/worksite-hero-v13.webp': 360478,
    'assets/home-visual/worksite-phone-v13.webp': 184466,
    'assets/home-visual/worksite-title-v13.webp': 129072,
    'assets/jd-discussion-article.js': 131163,
    'assets/jd-discussion-hub.js': 28228,
    'assets/save-targets.js': 87545,
    'assets/social/jurodo-guide-zh.png': 1035103,
    'collectibles/timeline-completion.html': 1267314,
    'discussions.html': 961382,
    'guide-search.json': 836899,
    'guide/d18.html': 994428,
    'index.html': 1008923,
    'peak.css': 681995,
    'peak.html': 208226,
    'peak.js': 389722,
    'save-check/index.html': 225530,
}


class InitialAssets(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.paths = set()
        self.page = page
        self.feed(page.read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'script':
            url = a.get('src')
        elif tag == 'link' and a.get('rel') in ('stylesheet', 'preload', 'modulepreload'):
            url = a.get('href')
        elif tag in ('img', 'image') and a.get('loading') != 'lazy':
            url = a.get('src') or a.get('href')
        else:
            return
        if not url:
            return
        u = urlsplit(url)
        if not u.scheme and not u.netloc and u.path:
            p = (OUT / u.path[1:] if u.path.startswith('/') else self.page.parent / u.path).resolve()
            if p.is_relative_to(OUT) and p.is_file():
                self.paths.add(p)


def measure():
    values = {}
    for page in OUT.rglob('*.html'):
        paths = InitialAssets(page).paths
        rel = page.relative_to(OUT).as_posix()
        for ext in ('.css', '.js'):
            size = sum(p.stat().st_size for p in paths if p.suffix == ext)
            key = 'peak' + ext
            values[key] = max(values.get(key, 0), size)
        for p in paths:
            if (p.name == 'guide-search.json' or p.name.startswith(('jd-discussion-article.', 'jd-discussion-hub.'))
                or p.name.startswith('t2cn.') and rel != 'collectibles/timeline-completion.html'):
                print(f'::warning::Review eager loading of {p.name} on {rel}')
        values['peak.html'] = max(values.get('peak.html', 0), page.stat().st_size)
        if rel in ('index.html', 'guide/d18.html', 'discussions.html', 'save-check/index.html',
                   'collectibles/timeline-completion.html'):
            # Include inline scripts and markup. Track images separately because
            # responsive preloads and CSS backgrounds depend on the viewport.
            values[rel] = page.stat().st_size + sum(
                p.stat().st_size for p in paths if p.suffix in ('.css', '.js'))
    for name in ('guide-search.json', 'assets/fonts/newsreader-guide-v1.woff2',
                 'assets/fonts/bootstrap-icons-1.13.1-guide.woff', 'assets/jd-discussion-hub.js',
                 'assets/jd-discussion-article.js', 'assets/save-targets.js'):
        if (OUT / name).is_file():
            values[name] = (OUT / name).stat().st_size
    for image in (OUT / 'assets').rglob('*'):
        if image.suffix.lower() in {'.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg'}:
            name = image.relative_to(OUT).as_posix()
            if name in BASELINE or image.stat().st_size >= 100 * 1024:
                values[name] = image.stat().st_size
    return values


def report(values):
    alerts = 0
    for missing in sorted(BASELINE.keys() - values.keys()):
        print(f'::warning::Check missing performance baseline target {missing}')
        alerts += 1
    for name, size in sorted(values.items()):
        previous = BASELINE.get(name)
        if previous is None:
            print(f'::warning::Unbudgeted {name} ({size:,} bytes)')
        elif size >= previous * 1.1:
            level = 'Priority review' if size >= previous * 1.2 else 'Review'
            print(f'::warning::{level} {name} +{size / previous - 1:.1%} ({previous:,} to {size:,} bytes)')
        else:
            continue
        alerts += 1
    print(f'Performance budgets: {len(values)} size checks, {alerts} size alerts (advisory).')


if __name__ == '__main__':
    report(measure())
