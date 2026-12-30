"""Install the reader bundles used by this edition, including lazy assets."""
from hashlib import sha256
from pathlib import Path
import json
import re


def bundles():
    folder = Path(__file__).resolve().parent / 'runtime'
    records = json.loads((folder / 'files.json').read_text(encoding='utf-8'))
    locations = sorted(name for name in records if name.startswith('locations.'))
    languages = ['zh'] if len(locations) == 1 else ['en', 'zh']
    version = sha256(b''.join((folder / n).read_bytes() for n in locations)).hexdigest()[:12]
    if locations != [f'locations.{version}.{lang}.json' for lang in languages]:
        raise ValueError('Reader locations do not match the edition')
    for filename, checksum in records.items():
        if not re.fullmatch(r'(?:(?:access|library(?:-home)?|shelf|feedback13|private13)\.[a-f0-9]{12}\.(?:js|css)|locations\.[a-f0-9]{12}\.(?:zh|en)\.json)', filename):
            raise ValueError(f'Invalid reader resource {filename}')
        data = (folder / filename).read_bytes()
        if sha256(data).hexdigest() != checksum or (
                not filename.startswith('locations.') and filename.split('.')[1] != checksum[:12]):
            raise ValueError(f'Rebuild reader resources for {filename}')
        yield filename, data


def install_assets(dest):
    urls = {}
    for filename, data in bundles():
        (dest / filename).write_bytes(data)
        stem, _, extension = filename.split('.', 2)
        urls[stem + '.' + extension] = '/assets/reader/' + filename
    for family in ('library', 'library-home'):
        if urls['shelf.js'] not in (dest / Path(urls[family + '.js']).name).read_text(encoding='utf-8'):
            raise ValueError('Missing bookmark manager reference')
    return urls


def theme(text):
    text, n = re.subn(r'^<link [^>]*class="quarto-color-scheme-extra"[^>]*>\n','',text,flags=re.M)
    if n != 2:
        raise ValueError('Check the generated theme stylesheets')
    text, n = re.subn(r"^ +document.querySelector\('link#[\w-]+\.quarto-color-scheme-extra'\).rel = 'disabled-stylesheet';\n",'',text,flags=re.M)
    if n != 2:
        raise ValueError('Check the generated theme stylesheets')
    # A disabled rel already has no effect. Reassigning it can cause a request.
    text = text.replace("stylesheet.rel = 'disabled-stylesheet';", "if (stylesheet.rel !== 'disabled-stylesheet') stylesheet.rel = 'disabled-stylesheet';")
    return text

def homepage(root, file, page):
    page, n = re.subn(r'(href="assets/home-visual/worksite-[\w-]+-v13.webp" media="[^"]+" fetchpriority=")low"',r'\1high"',page)
    assert n == 2
    # Quarto layers dark styles over the base. Its normal preference script
    # runs after blocking stylesheets, so start the download earlier on dark
    # visits only. Keep the original links for theme changes and the cascade.
    dark, = re.findall(r'<link href="(site_libs/bootstrap/bootstrap-dark-[a-f0-9]+\.min\.css)"', page)
    preload = """<script>
{
  let pref = null;
  try { if (location.protocol !== 'file:') pref = localStorage.getItem('quarto-color-scheme'); } catch {}
  if (pref === 'alternate' || (pref === null && matchMedia('(prefers-color-scheme: dark)').matches)) {
    const style = document.createElement('link');
    style.rel = 'preload';
    style.as = 'style';
    style.href = '%s';
    document.head.append(style);
  }
}
</script>""" % dark
    assert page.count('</title>') == 1
    page = page.replace('</title>', '</title>' + preload)

    # These dependencies are only used at DOMContentLoaded or on interaction.
    for src in ('clipboard/clipboard.min.js', 'quarto-html/popper.min.js',
                'quarto-html/tippy.umd.min.js', 'bootstrap/bootstrap.min.js'):
        tag = f'<script src="site_libs/{src}"></script>'
        assert page.count(tag) == 1
        page = page.replace(tag, f'<script defer src="site_libs/{src}"></script>')

    # Only syntax highlighting was still loading both themes here.
    page = re.sub(r'(<link href="[^"]*highlighting-dark-[^"]+" rel=")stylesheet"',r'\1disabled-stylesheet"',page)
    return theme(page)


def protect_return(text, is_home):
    marker="navigator.userAgent.indexOf('Safari') > 0 && navigator.userAgent.indexOf('Chrome') == -1"
    guard="document.readyState === 'complete' && window.scrollY === 0 && "
    if marker in text and guard not in text and 'window.scrollTo(0, 1);' in text:
        assert text.count(marker)==1
        text=text.replace(marker,guard+marker)
    if 'nav-fixed' in text and 'assets/reader/' in text:
        # Keep the browser's restored position during the first layout.
        text=text.replace('</head>', """<script>
if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward' &&
    !location.hash && matchMedia('(max-width: 991px)').matches) {
  const hold = document.createElement('style');
  hold.textContent = 'html {overflow-anchor:none}';
  document.head.append(hold);
  addEventListener('pageshow', () => requestAnimationFrame(() =>
    requestAnimationFrame(() => hold.remove())), {once:true});
}
</script>
</head>""")
    if is_home:
        # Reserve the two-row header only during the initial narrow layout.
        # Quarto takes over with its own measured inline padding.
        marker='</head>'
        assert text.count(marker)==1
        text=text.replace(marker,'''<style>
@media (max-width:991.98px) and (scripting:enabled){
  html body.guide-home.nav-fixed { padding-top:115px }
  html:not(.jd-mobile-shell) body.guide-home #quarto-header .navbar {padding:0}
  html:not(.jd-mobile-shell) body.guide-home #quarto-header .navbar-container {min-height:114px;align-items:flex-start;padding-top:7px}
}
</style>
</head>''')
    return text


def paragraph_form(js):
    """Add paragraph drafts to the existing form without changing the report target."""
    def replace(source, before, after):
        if source.count(before) != 1:
            raise ValueError('Unexpected feedback form layout')
        return source.replace(before, after)

    attach = """  const place13=window.guideFeedback13?.({dialog,form,trigger,context,busy:()=>sending,
    open:info=>openDialog('feedback','',trigger,info)});
"""
    js = replace(js, '  function openDialog(mode, commentId, opener) {',
                 attach + '  function openDialog(mode, commentId, opener, info) {')
    js = replace(js, "    const key = mode === 'report' ? 'report:' + commentId : 'feedback';",
                 """    const key = mode === 'report' ? 'report:' + commentId : info ? 'paragraph:'+info.id : 'feedback';
    place13?.begin(info,mode==='report');""")
    js = replace(js, 'points(location.hash)', "points(active.mode==='report'?location.hash:place13?.hash()||'')")
    js = replace(js, 'pageHash: location.hash,', "pageHash: active.mode==='report'?location.hash:place13?.hash()||'',")
    js = replace(js, 'drafts.delete(active.key);', 'drafts.delete(active.key);place13?.clear();')
    return replace(js, '    dialog.showModal();', '    dialog.showModal();dialog.scrollTop=0;')
