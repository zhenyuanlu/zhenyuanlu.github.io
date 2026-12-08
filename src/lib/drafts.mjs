// The posts' front matter, read the way the build reads it (Astro's own front matter parser), not by a pattern in
// the text. draftSlugs: the posts whose front matter says `draft: true`; astro.config.mjs keeps them out of the
// sitemap and the real site's live figures, and scripts/check-dist.mjs makes sure none of them is in a production
// build. postDays: each post's last change, the sitemap's lastmod (astro.config.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';

/** @param {string} blogDir content/blog @returns {{ slug: string, front: Record<string, unknown> }[]} */
function fronts(blogDir) {
  const out = [];
  for (const d of fs.readdirSync(blogDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const file = ['index.md', 'index.mdx'].map((n) => path.join(blogDir, d.name, n)).find((p) => fs.existsSync(p));
    if (!file) continue;
    let front;
    try { front = parseFrontmatter(fs.readFileSync(file, 'utf8')).frontmatter; }
    catch (e) { throw new Error(`the front matter of ${path.relative(process.cwd(), file)} does not read: ${e.message}`); }
    out.push({ slug: d.name, front: front || {} });
  }
  return out;
}

/** @param {string} blogDir content/blog @returns {string[]} the drafts' folder names (their slugs) */
export function draftSlugs(blogDir) {
  return fronts(blogDir).filter((p) => p.front.draft === true).map((p) => p.slug);
}

/** a front matter date (YAML gives a Date; a quoted one is a string) as its day, YYYY-MM-DD, as the head writes it */
const dayOf = (v) => { const d = v instanceof Date ? v : new Date(String(v)); return Number.isNaN(+d) ? null : d.toISOString().slice(0, 10); };

/**
 * Each post's last change, as a day (no talk's): its front matter's updated, else its date (what its page's
 * structured data says, a post's dateModified); and the blog list's, the newest of the posts the list shows (no talk,
 * no draft).
 * @param {string} blogDir content/blog @returns {{ posts: Record<string, string>, list: string | null }}
 */
export function postDays(blogDir) {
  const posts = {};
  let list = null;
  for (const { slug, front } of fronts(blogDir)) {
    const day = dayOf(front.updated || front.date);
    // (a talk's page is the talk, an Event, which says no dateModified: it has no lastmod)
    if (!day || front.kind === 'talk') continue;
    posts[slug] = day;
    if (front.draft !== true && front.kind !== 'talk' && (!list || day > list)) list = day;
  }
  return { posts, list };
}
