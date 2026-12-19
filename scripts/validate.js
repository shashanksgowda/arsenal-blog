// Checks the content before you push: node scripts/validate.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'posts');
const errors = [];
const read = (p) => {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (e) { errors.push(`${path.relative(root, p)}: ${e.message}`); return null; }
};

const index = read(path.join(root, 'index.json')) || [];
const slugs = new Set();
for (const entry of index) {
  for (const key of ['slug', 'title', 'summary', 'published']) {
    if (!entry[key]) errors.push(`index.json: "${entry.slug || '?'}" is missing ${key}`);
  }
  if (slugs.has(entry.slug)) errors.push(`index.json: duplicate slug "${entry.slug}"`);
  slugs.add(entry.slug);

  const dir = path.join(root, entry.slug);
  const post = read(path.join(dir, 'post.json'));
  if (!post) continue;
  if (post.slug !== entry.slug) errors.push(`${entry.slug}/post.json: slug does not match its folder`);
  if (!Array.isArray(post.intro) || !post.intro.length) errors.push(`${entry.slug}/post.json: intro must be a list of paragraphs`);

  for (const section of post.sections || []) {
    if (section.type !== 'glossary') continue;
    const terms = read(path.join(dir, section.source)) || [];
    const seen = new Set();
    terms.forEach((t, i) => {
      if (!t.term || !t.definition) errors.push(`${entry.slug}/${section.source}: entry ${i + 1} needs "term" and "definition"`);
      const key = (t.term || '').toLowerCase();
      if (seen.has(key)) errors.push(`${entry.slug}/${section.source}: duplicate term "${t.term}"`);
      seen.add(key);
    });
    console.log(`${entry.slug}/${section.source}: ${terms.length} terms`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log('Content looks good.');
