import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('script.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const problems = [];

const count = (re, s) => (s.match(re) || []).length;

/* ---- 1. duplicate ids ---- */
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dupIds.length) problems.push(`duplicate ids: ${[...new Set(dupIds)].join(', ')}`);

/* ---- 2. in-page anchors resolve ---- */
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const missingAnchors = [...new Set(anchors)].filter((a) => a && !ids.includes(a));
if (missingAnchors.length) problems.push(`anchors with no target: ${missingAnchors.join(', ')}`);

/* ---- 3. skills data-skill vs skillsDirectory keys ---- */
const directory = js.slice(js.indexOf('const skillsDirectory = {'), js.indexOf('const canHover'));
const dirKeys = new Set([...directory.matchAll(/^\s+'([^']+)':/gm)].map((m) => m[1]));
const badgeSkills = [...html.matchAll(/data-skill="([^"]+)"/g)].map((m) => m[1]);
const unmatched = [...new Set(badgeSkills)].filter((s) => !dirKeys.has(s));
if (unmatched.length) problems.push(`skill buttons missing from skillsDirectory: ${unmatched.join(', ')}`);
const unusedKeys = [...dirKeys].filter((k) => !badgeSkills.includes(k));
if (unusedKeys.length) problems.push(`skillsDirectory keys with no button: ${unusedKeys.join(', ')}`);

/* ---- 4. projectRegistry keys vs builds referenced ---- */
const registry = js.slice(js.indexOf('const projectRegistry = {'), js.indexOf('const skillsDirectory'));
const projectKeys = new Set([...registry.matchAll(/^\s+(\w+):\s*\{/gm)].map((m) => m[1]));
const builds = [...directory.matchAll(/builds:\s*\[([^\]]*)\]/g)].flatMap((m) => m[1].match(/'[^']+'/g) || []).map((s) => s.replace(/'/g, ''));
const badBuilds = [...new Set(builds)].filter((b) => !projectKeys.has(b));
if (badBuilds.length) problems.push(`builds referencing unknown projects: ${badBuilds.join(', ')}`);

/* ---- 5. project links in popup registry vs showcase cards ---- */
const cardHrefs = [...html.matchAll(/class="door-code" href="([^"]+)"/g)].map((m) => m[1]);
const registryHrefs = [...registry.matchAll(/href:\s*'([^']+)'/g)].map((m) => m[1]);
const orphanLinks = registryHrefs.filter((h) => !cardHrefs.includes(h));
if (orphanLinks.length) problems.push(`popup project links not in showcase: ${orphanLinks.join(', ')}`);

/* ---- 6. counts claimed per door vs cards carrying that category ---- */
const cards = [...html.matchAll(/<article class="door-card" data-categories="([^"]+)"/g)].map((m) => m[1]);
const catCount = (c) => cards.filter((list) => list.split(' ').includes(c)).length;
const doorMeta = [...html.matchAll(/data-door="(\w+)"/g)].map((m) => m[1]);
doorMeta.forEach((cat, i) => {
  const claimed = [...html.matchAll(/class="door-meta"><span>[^<]+<\/span><span>(\d+) builds?<\/span>/g)][i];
  if (claimed && Number(claimed[1]) !== catCount(cat)) {
    problems.push(`door "${cat}" claims ${claimed[1]} builds but ${catCount(cat)} cards match`);
  }
});
const dataCounts = [...js.matchAll(/(\w+):\s*\{[\s\S]*?count: '(\d+) projects?'/g)].map((m) => [m[1], Number(m[2])]);
dataCounts.forEach(([cat, n]) => {
  if (catCount(cat) !== n) problems.push(`doorCategoryData "${cat}" says ${n} but ${catCount(cat)} cards match`);
});

/* ---- 7. element ids referenced from script.js ---- */
[...new Set([...js.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]))].forEach((id) => {
  if (!ids.includes(id)) problems.push(`script.js getElementById('${id}') has no element`);
});

/* ---- 8. selectors script.js queries that are absent from the HTML ---- */
const selectors = [...new Set([...js.matchAll(/querySelector(?:All)?\('([^']+)'\)/g)].map((m) => m[1]))];
selectors.forEach((sel) => {
  if (!/^[\w.#\-\[\]="'\s>,:()*]+$/.test(sel)) return;
  const probe = sel.split(',')[0].trim();
  if (probe.startsWith('#')) {
    if (!ids.includes(probe.slice(1))) problems.push(`querySelector('${probe}') matches nothing`);
    return;
  }
  if (/^\.[\w-]+$/.test(probe)) {
    const cls = probe.slice(1);
    if (!html.includes(`class="${cls}`) && !html.includes(` ${cls}`) && !html.includes(`${cls}"`)) {
      problems.push(`querySelector('${probe}') class missing from HTML`);
    }
  }
});

/* ---- 9. CSS keyframes declared but never used ---- */
const declared = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
const usedAnims = new Set([...css.matchAll(/animation(?:-name)?:\s*([^;]+);/g)].flatMap((m) => m[1].match(/[\w-]+/g) || []));
const deadKeyframes = declared.filter((n) => !usedAnims.has(n));
if (deadKeyframes.length) problems.push(`unused @keyframes: ${deadKeyframes.join(', ')}`);

/* ---- 10. missing assets ---- */
[...new Set([...html.matchAll(/(?:src|href)="([^"#:]+\.(?:png|jpe?g|pdf|css|js))"/g)].map((m) => m[1]))].forEach((f) => {
  if (!fs.existsSync(f)) problems.push(`missing asset: ${f}`);
});

console.log(`badge skills: ${badgeSkills.length}, directory keys: ${dirKeys.size}, projects: ${projectKeys.size}`);
console.log(`cards: ${cards.length}, ids: ${ids.length}, anchors: ${new Set(anchors).size}, keyframes: ${declared.length}`);
if (problems.length) {
  console.log('\nPROBLEMS');
  problems.forEach((p) => console.log(` - ${p}`));
} else {
  console.log('\nno structural problems found');
}
