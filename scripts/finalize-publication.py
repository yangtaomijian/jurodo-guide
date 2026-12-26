"""Add canonical links and page-specific sharing URLs to generated pages."""
from pathlib import Path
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
    return match[0]

root=Path(__file__).resolve().parents[1]/'_site'
# Content-address changed styles so cached older files cannot mix
# with newly published HTML. Keep original source filenames unchanged.
style_versions = {}
for name in ('jd-discussion.css', 'jd-feedback.css', 'jd-home.css'):
    source = root/'assets'/name
    data = source.read_bytes()
    versioned = f"{source.stem}.{hashlib.sha256(data).hexdigest()[:12]}.css"
    (source.parent/versioned).write_bytes(data)
    style_versions[name] = versioned
# Inline the badge catalogue before the synchronous discussion UI starts.
badges = json.loads((root.parent/'assets/jd-discussion-badges.json').read_text())
catalog = json.dumps(badges, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
for page in root.rglob('*.html'):
    text=page.read_text().replace('/* JD_BADGE_CATALOG */ null', catalog)
    for name, versioned in style_versions.items():
        text = re.sub(r'(href=["\'][^"\']*assets/)' + re.escape(name) + r'(["\'])',
                      lambda match: match[1] + versioned + match[2], text)
    relative = page.relative_to(root).as_posix()
    page_url = SITE + relative
    text = ANCHOR_HREF.sub(lambda match: prefer_root_home(match, page_url), text)
    canonical = SITE if relative == "index.html" else page_url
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
xml = sitemap.read_text()
sitemap.write_text(xml.replace(f"<loc>{HOME_ALIAS}</loc>", f"<loc>{SITE}</loc>"))
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://jurodo.carambi.com/sitemap.xml\n')
