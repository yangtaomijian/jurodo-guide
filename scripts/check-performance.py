"""Compare the rendered site with reviewed size and cold-visit budgets.

Quarto runs static checks after rendering. Page totals include the document
and its direct CSS/JS dependencies, counting each file once. For cold visits
use --browser-only with playwright-core on NODE_PATH and Chrome on CHROME_BIN.
The browser chooses the actual requests. Sum their local response sizes,
excluding headers, third-party traffic and API data. Gzip is an estimate.

Initial baseline: 0eca532, Quarto 1.9.38. Review --snapshot output separately
before replacing performance-budget.json. Normal builds never update it.
"""
import argparse
from functools import lru_cache
import gzip
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import sys

OUT = Path(__file__).resolve().parents[1] / '_site'
BUDGET = Path(__file__).with_name('performance-budget.json')
PAGES = ('index.html', 'guide/d18.html', 'discussions.html', 'save-check/index.html',
         'collectibles/timeline-completion.html', 'background/profiles.html', 'background/world.html')
TEXT = {'.html', '.js', '.css', '.json', '.svg', '.txt'}


@lru_cache(maxsize=None)
def sizes(file):
    # Compress each response independently. Keep precompressed media at file size.
    raw = file.stat().st_size
    packed = len(gzip.compress(file.read_bytes(), compresslevel=6, mtime=0)) if file.suffix in TEXT else raw
    return raw, packed


def total(files):
    pairs = [sizes(p) for p in files]
    return {'raw': sum(r for r, _ in pairs), 'gzip': sum(g for _, g in pairs)}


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


def measure(tracked, warnings):
    values = {}
    for page in sorted(OUT.rglob('*.html')):
        paths = InitialAssets(page).paths
        rel = page.relative_to(OUT).as_posix()
        for ext in ('.html', '.css', '.js'):
            group = [page] if ext == '.html' else [p for p in paths if p.suffix == ext]
            peak = values.setdefault('peak' + ext, {})
            for metric, value in total(group).items():
                peak[metric] = max(value, peak.get(metric, 0))
        for p in paths:
            if p.name in ('guide-search.json', 'profile-search.json') or p.name.startswith(
                    ('jd-discussion-article.', 'jd-discussion-hub.', 't2cn.', 'shelf.')):
                warnings.append(f'Review eager loading of {p.name} on {rel}')
        if rel in PAGES:
            values[rel] = total([page] + [p for p in paths if p.suffix in ('.css', '.js')])
    for name in ('guide-search.json', 'profile-search.json', 'assets/fonts/newsreader-guide-v1.woff2',
                 'assets/fonts/bootstrap-icons-1.13.1-guide.woff', 'assets/jd-discussion-hub.js',
                 'assets/jd-discussion-article.js', 'assets/save-targets.js'):
        if (OUT / name).is_file():
            values[name] = total([OUT / name])
    for image in (OUT / 'assets').rglob('*'):
        if image.suffix.lower() in {'.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg'}:
            name = image.relative_to(OUT).as_posix()
            if name in tracked or image.stat().st_size >= 100 * 1024:
                values[name] = total([image])
    return values


def visits():
    script = Path(__file__).with_name('measure-first-screen.cjs')
    samples = json.loads(subprocess.check_output(['node', str(script), *PAGES]))
    values = {}
    for name, paths in samples.items():
        files = [OUT / p for p in paths]
        # Preserve repeat requests, including those initiated by JS or CSS.
        loaded = sorted({p.name.split('.')[0] for p in files if p.name.startswith(
            ('jd-discussion-article.', 'jd-discussion-hub.', 'visits-thread.', 'visits-hub.',
             'shelf.', 't2cn.', 'guide-search.', 'profile-search.', 'controls-panel.'))})
        values[name] = dict(total(files), requests=len(files), loaded=loaded)
    return values


def report(values, baseline, warnings):
    for name in sorted(baseline.keys() - values.keys()):
        warnings.append(f'Missing budget target {name}')
    for name, sample in sorted(values.items()):
        old = baseline.get(name)
        info = ' '.join(f'{m}={v:,}' for m, v in sample.items() if m != 'loaded')
        print(f'{name} {info}')
        if old is None:
            warnings.append(f'Unbudgeted {name} ({info})')
            continue
        for metric, value in sample.items():
            if metric == 'loaded':
                for item in sorted(set(value) - set(old[metric])):
                    warnings.append(f'Review earlier loading of {item} on {name}')
                continue
            previous = old[metric]
            if value * 10 >= previous * 11 and value > previous:
                level = 'Priority review' if value * 10 >= previous * 12 else 'Review'
                growth = f'+{value / previous - 1:.1%}' if previous else 'new'
                warnings.append(f'{level} {name} {metric} {growth} ({previous:,} to {value:,})')
    for message in warnings:
        print('::warning::' + message)
    print(f'Performance budgets: {len(values)} targets, {len(warnings)} alerts (advisory).')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--browser-only', action='store_true', help='Measure cold Chromium visits')
    mode.add_argument('--snapshot', action='store_true', help='Print a candidate baseline, without saving it')
    args = parser.parse_args()
    if not (OUT / 'index.html').is_file():
        parser.error('Run quarto render first')
    reviewed = json.loads(BUDGET.read_text())
    data, warnings = {}, []
    if not args.browser_only:
        data['static'] = measure(reviewed['static'], warnings)
    if args.browser_only or args.snapshot:
        data['browser'] = visits()
    if args.snapshot:
        for warning in warnings:
            print(warning, file=sys.stderr)
        if any(set(old) - data[group].keys() for group, old in reviewed.items()):
            parser.error('Missing targets. Review the report before changing the budget.')
        print(json.dumps(data, indent=2, sort_keys=True))
    else:
        for group, results in data.items():
            report(results, reviewed[group], warnings)
