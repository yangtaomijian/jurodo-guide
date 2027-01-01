"""Build the search index from rendered guide pages and their lookup aliases."""

from dataclasses import dataclass, field
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
from tempfile import NamedTemporaryFile


@dataclass
class Element:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)

    def has_class(self, name):
        return name in self.attrs.get("class", "").split()

    def elements(self):
        return (child for child in self.children if isinstance(child, Element))

    def descendants(self):
        for child in self.elements():
            yield child
            yield from child.descendants()

    def text(self):
        def raw_text(node):
            if isinstance(node, str):
                return node
            text = "".join(raw_text(child) for child in node.children)
            return f" {text} " if node.tag in ("br", "p", "li", "div", "summary", "section") else text

        return " ".join(raw_text(self).split())


class Article(HTMLParser):
    void_tags = set("area base br col embed hr img input link meta param source track wbr".split())

    def __init__(self, html):
        super().__init__()
        self.main = None
        self.stack = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if not self.stack and tag != "main":
            return
        node = Element(tag, dict(attrs))
        if self.stack:
            self.stack[-1].children.append(node)
        else:
            self.main = node
        if tag not in self.void_tags:
            self.stack.append(node)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break

    def handle_data(self, text):
        if self.stack:
            self.stack[-1].children.append(text)


def page_records(page, href):
    article = Article(page.read_text(encoding="utf-8")).main
    if article is None:
        return
    title = next((node.text() for node in article.descendants() if node.has_class("title")), "")
    if not title:
        return
    subtitle = next((node.text() for node in article.descendants() if node.has_class("subtitle")), "")
    day = re.match(r"guide/(d\d+)(?:-lunch)?\.html$", href)
    day_number = day[1].upper() if day else ""
    page_name = f"{day_number} · {title}" if day and not title.startswith(day_number + " ") else title
    page_context = subtitle.removeprefix(day_number + " · ") if day else subtitle
    page_text = " ".join(node.text() for node in article.elements() if node.tag == "p")
    page_aliases = next((node.attrs.get("data-page-lookup", "") for node in article.elements()
                         if "data-page-lookup" in node.attrs), "")
    yield dict(href=href, name=page_name, context=page_context, terms=page_text,
               aliases=page_aliases, day=day_number)

    def entries(node, place="", stage=""):
        for child in node.elements():
            context = child.attrs.get("data-place", place)
            heading = next((el for el in child.elements() if el.tag in ("h2", "h3", "h4")), None)
            subheading = heading.text() if heading is not None else ""
            next_stage = subheading if heading and heading.tag == "h2" else stage
            anchor = child.attrs.get("id")
            aliases = child.attrs.get("data-lookup")
            if child.attrs.get("data-official"):
                aliases = " ".join(filter(None, (aliases, child.attrs["data-official"])))
            if anchor and (aliases is not None or heading is not None):
                if child.tag == "details":
                    label = next(child.elements())
                elif heading is not None:
                    label = heading
                else:
                    label = child if child.has_class("lookup-name") else next(
                        (el for el in child.descendants() if el.has_class("lookup-name")),
                        child,
                    )
                name = label.text()
                detail = child.text() if child.has_class("choice-row") or child.has_class("event-record") else " ".join(
                    el.text() for el in child.elements() if el.tag == "p"
                )
                terms = " ".join(filter(None, (subtitle, detail)))
                location = context or (stage if heading is None or heading.tag != "h2" else "")
                entry = dict(href=f"{href}#{anchor}", name=name,
                             context=" · ".join(filter(None, (page_name, location))),
                             terms=terms, aliases=aliases or "", day=child.attrs.get("data-day", day_number))
                if child.has_class("choice-row"):
                    entry["choice"] = True
                if child.has_class("achievement-entry") or child.has_class("gallery-entry"):
                    is_achievement = child.has_class("achievement-entry")
                    day = child.attrs.get("data-day", "")
                    body = next(el for el in child.elements()
                                if el.has_class("achievement-body") or el.has_class("gallery-body"))
                    location, trigger, replay = (el.text() for el in body.elements())
                    summary = next(el.text() for el in label.elements() if el.tag == "small")
                    name = next(el.text() for el in label.elements() if el.has_class("lookup-name"))
                    kind = "成就" if is_achievement else "图库"
                    entry.update(name=name, day=day, context=" · ".join(filter(None, (kind, day, summary))),
                                 terms=f"{location} {trigger} {replay}",
                                 preview=dict(location=location, trigger=trigger, replay=replay))
                    entry["achievement" if is_achievement else "gallery"] = True
                elif href == "guide/endings.html":
                    entry["ending"] = True
                    if child.tag == "details":
                        display_name = next((el.text() for el in label.elements() if el.has_class("lookup-name")), name)
                        summary = name.removeprefix(display_name).strip(" ·")
                        entry.update(name=display_name, context=" · ".join(filter(None, (page_name, summary))))
                elif context == "标题立绘":
                    entry["titleArt"] = True
                yield entry
            if child.tag == "details":
                next_stage = ""
            yield from entries(child, context, next_stage)

    yield from entries(article)


def profile_records():
    # The reader and global search share stable paragraph links, including relatives.
    raw = Path("assets/jd-profiles-data.js").read_text().split("const [DATA,NAMES,HEAD]=", 1)[1]
    data, names, heads = json.JSONDecoder().raw_decode(raw)[0]
    for key, rows in data.items():
        _, alias, intro, source, facts, name, note = heads[key]
        base = "background/profiles.html#" + key
        labels = dict.fromkeys(filter(None, (name, names[key], alias, key)))
        aliases = " ".join(label + suffix for label in labels
                           for suffix in ("", "资料", "人物关系", "设定", "性格"))
        summary = " ".join([intro, note, " ".join(" ".join(fact) for fact in facts), source])
        yield dict(href=base, name=name + " · 人物资料", context="人物志", terms=summary,
                   aliases=aliases, day="", profile="name")
        for row in rows:
            other = row.get("other")
            target = base + "/r" + str(row["id"]) + ("/" + other if other else "")
            body = " ".join([row["body"], row["src"]])
            context = " · ".join(filter(None, (row["sec"], row["opt"])))
            yield dict(href=target, name=name + " · " + row["title"], context=context,
                       terms=body, aliases=" ".join(labels) + " " + names.get(other, ""),
                       day="", profile="row")


def world_records():
    raw = Path("assets/jd-world-data.js").read_text().split("const WORLD=", 1)[1]
    for key, entry in json.JSONDecoder().raw_decode(raw)[0].items():
        base = "background/world.html#" + key
        title = entry["title"]
        aliases = " ".join([title, *entry["aliases"]])
        facts = " ".join(" ".join(pair) for pair in entry["facts"])
        yield dict(href=base, name=title, context="世界志 · " + entry["group"],
                   terms=" ".join([entry["intro"], facts, entry["source"]]),
                   aliases=aliases, day="", profile="name")
        for r in entry["rows"]:
            yield dict(href=base + "/r" + str(r["id"]), name=title + " · " + r["sec"],
                       context="世界志" + (" · " + r["opt"] if r["opt"] else ""),
                       terms=r["body"] + " " + r["source"], aliases=aliases, day="", profile="row")


def rebuild(output):
    # The isolated checker is static HTML, outside Quarto's article renderer.
    records = [dict(href="save-check/", name="存档体检", context="时间线补收",
                    terms="在浏览器中读取 file1.rmmzsave，查看缺项并同步补收进度。",
                    aliases="存档检测 检查存档 读取存档 导入存档 游戏存档 file1.rmmzsave file1 rmmzsave", day="")]
    records.append(dict(href="background/profiles.html", name="兽劳动人物志", context="人物资料",
                        terms="十二人的身世、性格和人物关系", aliases="人物志 角色资料 人物对读", day=""))
    records.append(dict(href="background/world.html", name="兽劳动世界志", context="世界志",
                        terms="兽之岛的风土、兽人的生活与信仰", aliases="世界志 世界观 世界设定", day=""))
    for page in sorted(output.rglob("*.html")):
        href = page.relative_to(output)
        if any((Path.cwd() / href.with_suffix(ext)).is_file() for ext in (".md", ".qmd")):
            records.extend(page_records(page, "/" if href == Path("index.html") else href.as_posix()))

    # Achievement previews only load the guide. Search also requests the profiles.
    write_index(output / "guide-search.json", records)
    write_index(output / "profile-search.json", [*profile_records(), *world_records()])


def write_index(index, records):
    data = json.dumps(records, ensure_ascii=False, separators=(",", ":")) + "\n"
    if index.exists() and index.read_text(encoding="utf-8") == data:
        return
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=index.parent, delete=False) as temporary:
        temporary.write(data)
    temporary_path = Path(temporary.name)
    temporary_path.chmod(0o644)
    temporary_path.replace(index)


if __name__ == "__main__":
    rebuild(Path(os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site")))
