// Keep guide previews at page level. Both reference readers index their own paragraphs.
const FOLIO = {
  site: 'jd', lang: 'zh', home: '../',
  async guide() {
    const root = new URL('../', location.href);
    const response = await fetch(new URL('guide-search.json?v=INDEX_VERSION', root));
    if (!response.ok) throw Error('Guide search HTTP ' + response.status);
    const entries = await response.json();
    const pages = new Map();
    for (const e of entries) {
      if (e.href.includes('#') || ['background/profiles.html','background/world.html'].includes(e.href)) continue;
      pages.set(e.href, {title:e.name, section:'', href:new URL(e.href, root).href, text:''});
    }
    for (const e of entries) {
      const page = pages.get(e.href.split('#')[0]);
      if (!page) continue;
      page.text += [e.day, e.name, e.context, e.aliases, e.terms].join(' ') + ' ';
    }
    return [...pages.values()];
  },
  legacy(hash) {
    const [person, group, topic] = hash.split('/');
    if (hash === 'compare') return 'bunji';
    if (person === 'compare') {
      const links = {
        crew: {pay:'tojiro/r4', tools:'bunji/r15', teaching:'bunji/r19', craft:'tojiro/r15',
               family:'kumade/r12', drums:'bunji/r20', argument:'bunji/r18', succession:'kumade/r10'},
        office: {contract:'buchi/r2', hiring:'shishido/r4', crew:'shishido/r3', trip:'buchi/r5', family:'buchi/r16'},
        friends: {lunch:'sasakichi/r8', village:'sasakichi/r0', pachinko:'sasakichi/r9',
                  drinks:'sasakichi/r3', match:'sasakichi/r4', apprentices:'kumade/r4'}
      };
      const topics = Object.hasOwn(links, group) ? links[group] : links.crew;
      return Object.hasOwn(topics, topic) ? topics[topic] : Object.values(topics)[0];
    }
    if (group && Object.hasOwn(DATA, person)) {
      const other = group === 'home' ? person + '-f0' : group;
      if (DATA[person].some(row => row.other === other)) return person + '/bond/' + other;
    }
    return hash;
  }
};
