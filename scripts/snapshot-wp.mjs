// One-off export of the WordPress backend into a static snapshot the site reads at build time.
//
//   node scripts/snapshot-wp.mjs https://dev-mkule-backend.pantheonsite.io
//
// Writes content/{posts,categories,users}.json and downloads every image (and any PDF
// hosted on the backend) to public/content/uploads/, rewriting URLs to local paths.
import fs from "node:fs/promises";
import path from "node:path";

const WP = (process.argv[2] || process.env.NEXT_PUBLIC_WP_URL || "").replace(/\/$/, "");
if (!WP) throw new Error("Usage: node scripts/snapshot-wp.mjs <wordpress-url>");

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const origin = new URL(WP).origin;

// Left out of the snapshot: one-paragraph test posts with "Lorem" excerpts (6, 10, 13, 16, 19)
// and a broken duplicate of print issue "MKule38 No. 8-9" (113) that pointed at the No. 3 PDF
// and the No. 7 cover; 111 is the real No. 8-9 (MKule38No8-9.pdf).
const EXCLUDE = new Set([6, 10, 13, 16, 19, 113]);

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return { data: await res.json(), totalPages: Number(res.headers.get("X-WP-TotalPages")) || 1 };
    } catch (err) {
      if (attempt >= 4) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

async function getAll(route) {
  const out = [];
  for (let page = 1; ; page++) {
    const sep = route.includes("?") ? "&" : "?";
    const { data, totalPages } = await getJson(`${WP}/wp-json/wp/v2/${route}${sep}per_page=100&page=${page}`);
    out.push(...data);
    if (page >= totalPages) break;
  }
  return out;
}

// ---------- assets ----------
const assets = new Map(); // remote url -> local public path

function localize(url) {
  if (!url || typeof url !== "string") return url;
  let u;
  try {
    u = new URL(url, origin);
  } catch {
    return url;
  }
  if (u.origin !== origin || !u.pathname.includes("/wp-content/uploads/")) return url;
  const rel = decodeURIComponent(u.pathname.split("/wp-content/uploads/")[1]);
  const local = `/content/uploads/${rel}`;
  assets.set(u.origin + u.pathname, local);
  return local;
}

function localizeHtml(html) {
  if (!html) return html;
  return html
    .replace(/\s(srcset|sizes)="[^"]*"/g, "") // keep the full-size src only
    .replace(/(src|href)="([^"]+)"/g, (m, attr, url) => `${attr}="${localize(url)}"`);
}

async function download(remote, local) {
  const file = path.join(ROOT, "public", local);
  try {
    await fs.access(file);
    return "cached";
  } catch {}
  const res = await fetch(remote);
  if (!res.ok) return `failed ${res.status}`;
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(await res.arrayBuffer()));
  return "ok";
}

// ---------- main ----------
const [categories, users, posts] = await Promise.all([
  getAll("categories"),
  getAll("users"),
  getAll("posts?_embed"),
]);

const slimPosts = posts.filter((p) => !EXCLUDE.has(p.id)).map((p) => {
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  return {
    id: p.id,
    slug: p.slug,
    date: p.date,
    modified: p.modified,
    categories: p.categories,
    author: p.author,
    title: { rendered: p.title.rendered },
    excerpt: { rendered: p.excerpt.rendered },
    content: { rendered: localizeHtml(p.content.rendered) },
    acf: {
      kicker: p.acf?.kicker || "",
      pdf_link: localize(p.acf?.pdf_link || ""),
    },
    _embedded: {
      author: (p._embedded?.author || [])
        .filter((a) => a && a.name)
        .map((a) => ({ id: a.id, name: a.name, slug: a.slug })),
      "wp:featuredmedia":
        media && media.source_url
          ? [
              {
                id: media.id,
                source_url: localize(media.source_url),
                alt_text: media.alt_text || "",
                caption: { rendered: media.caption?.rendered || "" },
                width: media.media_details?.width,
                height: media.media_details?.height,
              },
            ]
          : [],
      "wp:term": [(p._embedded?.["wp:term"]?.[0] || []).map((t) => ({ id: t.id, name: t.name, slug: t.slug }))],
    },
  };
});

await fs.mkdir(CONTENT, { recursive: true });
await fs.writeFile(path.join(CONTENT, "posts.json"), JSON.stringify(slimPosts, null, 1));
await fs.writeFile(
  path.join(CONTENT, "categories.json"),
  JSON.stringify(categories.map(({ id, slug, name, count }) => ({ id, slug, name, count })), null, 1)
);
await fs.writeFile(
  path.join(CONTENT, "users.json"),
  JSON.stringify(users.map(({ id, slug, name, description }) => ({ id, slug, name, description })), null, 1)
);

console.log(`posts ${slimPosts.length}, categories ${categories.length}, users ${users.length}, assets ${assets.size}`);
const results = {};
const queue = [...assets];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const [remote, local] = queue.shift();
      const r = await download(remote, local);
      results[r] = (results[r] || 0) + 1;
      if (r.startsWith("failed")) console.warn(r, remote);
    }
  })
);
console.log("downloads", results);

const external = slimPosts.map((p) => p.acf.pdf_link).filter((l) => l && !l.startsWith("/"));
if (external.length) console.log("PDF links left external:\n" + [...new Set(external)].join("\n"));
