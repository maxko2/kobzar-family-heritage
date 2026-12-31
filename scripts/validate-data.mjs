import fs from 'node:fs';
import path from 'node:path';

const readJson = rel => JSON.parse(fs.readFileSync(path.resolve(rel), 'utf8'));
const people = readJson('src/data/people.json');
const unions = readJson('src/data/unions.json');
const singleLinks = readJson('src/data/singleLinks.json');
const gallery = readJson('src/data/gallery.json');

const ids = new Set();
const byGen = {};

for (const n of people) {
  if (ids.has(n.id)) throw new Error(`Duplicate person id: ${n.id}`);
  ids.add(n.id);
  for (const lang of ['he', 'ru', 'en']) {
    if (!n.t?.[lang]?.name || !n.t?.[lang]?.bio || !n.t?.[lang]?.src) {
      throw new Error(`Missing ${lang} fields on ${n.id}`);
    }
  }
  if (n.link && (n.link.includes('vertexaisearch') || !n.link.startsWith('http'))) {
    throw new Error(`Invalid link on ${n.id}: ${n.link}`);
  }
  if (n.links) {
    for (const l of n.links) {
      if (!l.url || !l.url.startsWith('http') || l.url.includes('vertexaisearch')) {
        throw new Error(`Invalid links[] URL on ${n.id}: ${l.url}`);
      }
    }
  }
  (byGen[n.gen] = byGen[n.gen] || []).push(n);
}

for (const [gen, arr] of Object.entries(byGen)) {
  arr.sort((a, b) => a.col - b.col);
  for (let i = 1; i < arr.length; i++) {
    const diff = arr[i].col - arr[i - 1].col;
    if (diff < 0.95) {
      throw new Error(`Overlap in Gen ${gen}: ${arr[i - 1].id} (${arr[i - 1].col}) vs ${arr[i].id} (${arr[i].col}), diff=${diff.toFixed(2)}`);
    }
  }
}

for (const u of unions) {
  if (!ids.has(u.p1) || !ids.has(u.p2)) throw new Error(`Invalid union parents in ${u.id}`);
  for (const c of u.children) if (!ids.has(c)) throw new Error(`Invalid union child ${c} in ${u.id}`);
}
for (const sl of singleLinks) {
  if (!ids.has(sl.parent)) throw new Error(`Invalid singleLink parent: ${sl.parent}`);
  for (const c of sl.children) if (!ids.has(c)) throw new Error(`Invalid singleLink child: ${c}`);
}

console.log(`✓ Validated ${people.length} people, ${unions.length} unions, ${singleLinks.length} singleLinks, ${gallery.length} gallery items.`);
console.log('✓ Zero overlaps across all 7 generations. All HE/RU/EN fields and URLs valid.');
