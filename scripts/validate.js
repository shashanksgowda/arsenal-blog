// Checks the content before you push: node scripts/validate.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'posts');
const errors = [];
const VALID_TYPES = new Set(['glossary', 'text', 'image', 'diagram', 'code', 'list', 'callout']);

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

  (post.sections || []).forEach((section, sIdx) => {
    const label = `${entry.slug}/post.json section #${sIdx + 1}`;
    if (!VALID_TYPES.has(section.type)) {
      errors.push(`${label}: unknown section type "${section.type}"`);
      return;
    }

    if (section.type === 'glossary') {
      const terms = read(path.join(dir, section.source)) || [];
      const seen = new Set();
      terms.forEach((t, i) => {
        if (!t.term || !t.definition) errors.push(`${entry.slug}/${section.source}: entry ${i + 1} needs "term" and "definition"`);
        const key = (t.term || '').toLowerCase();
        if (seen.has(key)) errors.push(`${entry.slug}/${section.source}: duplicate term "${t.term}"`);
        seen.add(key);
      });
      console.log(`${entry.slug}/${section.source}: ${terms.length} terms`);
    } else if (section.type === 'text') {
      if (!Array.isArray(section.paragraphs) || !section.paragraphs.length) {
        errors.push(`${label}: "text" section needs a non-empty "paragraphs" array`);
      }
    } else if (section.type === 'image' || section.type === 'diagram') {
      if (!section.src) {
        errors.push(`${label}: "${section.type}" section needs "src"`);
      } else if (!/^(https?:|data:|\/)/i.test(section.src)) {
        const assetPath = path.join(dir, section.src.replace(/^\.\//, ''));
        if (!fs.existsSync(assetPath)) {
          errors.push(`${label}: missing image file "${section.src}" in posts/${entry.slug}/`);
        }
      }
    } else if (section.type === 'code') {
      const hasCode =
        (typeof section.code === 'string' && section.code.trim().length > 0) ||
        (Array.isArray(section.code) && section.code.length > 0);
      if (!hasCode) errors.push(`${label}: "code" section needs non-empty "code"`);
    } else if (section.type === 'list') {
      if (!Array.isArray(section.items) || !section.items.length) {
        errors.push(`${label}: "list" section needs a non-empty "items" array`);
      }
    } else if (section.type === 'callout') {
      if (!section.text) errors.push(`${label}: "callout" section needs "text"`);
    }
  });
}

if (errors.length) {
  console.error(errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Validated ${index.length} post(s). Content looks good.`);
