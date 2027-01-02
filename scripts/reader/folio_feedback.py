"""Build the private feedback bundle for standalone reference pages."""
from hashlib import sha256
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parents[1] / 'assets'


def install(output):
    def asset(text, ext):
        name = 'reference-feedback.' + sha256(text.encode()).hexdigest()[:12] + '.' + ext
        (output / 'assets' / 'reader' / name).write_text(text)
        return '/assets/reader/' + name

    remote = (ASSETS / 'jd-discussion-remote.html').read_text()
    config = (ASSETS / 'jd-discussion-config.html').read_text()
    sitekey = re.search(r'jd-discussion-turnstile-sitekey" content="(0x[A-Za-z0-9]+)"', config).group(1)
    runtime = (ASSETS / 'jd-discussion-runtime.html').read_text()
    version = re.search(r"const guideVersion = '([^']+)';", runtime).group(1)
    context = "const privateRuntime = {mode:'production', transport, getContext: () => ({locale, guideVersion:" + json.dumps(version) + "})};"
    trigger = "const entry = document.createElement('button'); entry.type='button'; entry.className='jd-feedback-slot'; entry.setAttribute('aria-haspopup','dialog'); anchor.before(entry);"
    form = (ASSETS / 'jd-feedback-ui.html').read_text().split('<script>')[1].split('</script>')[0]
    form = form.replace('window.__jdDiscussionRuntime', 'privateRuntime').replace(
        "document.querySelector('footer.footer .jd-feedback-slot')", 'entry')
    if 'privateRuntime' not in form or 'footer.footer' in form:
        raise ValueError('Unexpected feedback dialog structure')
    style = (ASSETS / 'jd-feedback.css').read_text()
    # Keep the feedback request identical to the guide without mounting comments.
    method = re.search(r'    async sendFeedback\(input\) \{.*?\n    \},', remote, re.S).group()
    js = f"""(() => {{
  if (location.origin !== 'https://jurodo.carambi.com' || !window.folioLocation) return;
  const config = {{ origin: 'https://discussion.carambi.com' }};
  const locale = location.pathname.startsWith('/en/') ? 'en' : 'zh-CN';
  const transport = {{
    turnstileSitekey: {json.dumps(sitekey)},
{method}
  }};
  {context}
  const anchor = document.getElementById('directory');
  {trigger}
""" + (HERE / 'folio-feedback.js').read_text() + form + '\n})();'
    style += (HERE / 'folio-feedback.css').read_text()
    link = f'<link rel="stylesheet" href="{asset(style, "css")}">\n'
    script = f'<script defer src="{asset(js, "js")}"></script>\n'
    for path in ['background/profiles.html', 'background/world.html']:
        file = output / path
        html = file.read_text()
        assert html.count('</head>') == 1 and 'reference-feedback.' not in html
        file.write_text(html.replace('</head>', link + script + '</head>'))
