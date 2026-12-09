import fs from "node:fs";

export default function (eleventyConfig) {
  // H4: serve WebP (and an 800px variant where one exists) for every local JPG image.
  eleventyConfig.addTransform("webp-pictures", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    const IMG = "src/assets/img/";
    const has = (n) => fs.existsSync(IMG + n);
    const dims = (n) => { try { const b = fs.readFileSync(IMG + n); for (let i = 2; i < b.length;) { if (b[i] !== 0xff) break; const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return b.readUInt16BE(i + 7); i += 2 + len; } } catch (e) {} return 0; };
    // Sources inside existing <picture> elements
    content = content.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/g, (pic) => {
      if (pic.includes('type="image/webp"')) return pic;
      pic = pic.replace(/<source([^>]*?)srcset="\/assets\/img\/([^"]+)\.jpg"([^>]*)>/g, (s, a, n, b) =>
        has(n + ".webp") ? `<source${a}type="image/webp" srcset="/assets/img/${n}.webp"${b}>` + s : s);
      pic = pic.replace(/<img([^>]*?)src="\/assets\/img\/([^"]+)\.jpg"/, (s, a, n) =>
        has(n + ".webp") ? `<source type="image/webp" srcset="/assets/img/${n}.webp">` + s : s);
      return pic;
    });
    // Standalone images
    const parts = content.split(/(<picture\b[\s\S]*?<\/picture>)/);
    return parts.map((chunk) => chunk.startsWith("<picture") ? chunk : chunk.replace(/<img\b([^>]*?)src="\/assets\/img\/([^"]+)\.jpg"([^>]*)>/g, (s, a, n, b) => {
      if (!has(n + ".webp")) return s;
      const sizesMatch = (a + b).match(/data-sizes="([^"]+)"/);
      const sizes = sizesMatch ? sizesMatch[1] : "(max-width: 900px) 100vw, 800px";
      const clean = (a + "|" + b).replace(/\sdata-sizes="[^"]+"/, "").split("|");
      if (has(n + "-800.webp")) {
        const w = dims(n + ".jpg") || 1600;
        return `<picture class="auto"><source type="image/webp" srcset="/assets/img/${n}-800.webp 800w, /assets/img/${n}.webp ${w}w" sizes="${sizes}"><img${clean[0]}src="/assets/img/${n}.jpg" srcset="/assets/img/${n}-800.jpg 800w, /assets/img/${n}.jpg ${w}w" sizes="${sizes}"${clean[1]}></picture>`;
      }
      return `<picture class="auto"><source type="image/webp" srcset="/assets/img/${n}.webp"><img${clean[0]}src="/assets/img/${n}.jpg"${clean[1]}></picture>`;
    })).join("");
  });

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.ignores.add("src/admin/**");


  // H6: a compact proof strip under the short answer on single-column interior pages
  const siteData = JSON.parse(fs.readFileSync("src/_data/site.json", "utf8"));
  eleventyConfig.addTransform("proof-strip", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    if (this.page.url === "/" || this.page.url === "/thank-you/") return content;
    const head = content.match(/<section class="page-head[^"]*">[\s\S]*?<\/section>/);
    if (!head || /two-col|ph-split/.test(head[0])) return content;
    const ans = head[0].match(/<p class="answer">[\s\S]*?<\/p>/);
    if (!ans) return content;
    const strip = `<ul class="ph-proof" aria-label="At a glance"><li>17+ years in the Upstate</li><li>${siteData.mlsClosingsTotal} MLS closings since July 2009</li><li>${siteData.proof.reviews}</li></ul>`;
    return content.replace(head[0], head[0].replace(ans[0], ans[0] + strip));
  });

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/blog/posts/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  // H7: escape attribute values without turning apostrophes into &#39;
  eleventyConfig.addFilter("attr", (v) => String(v == null ? "" : v).replace(/&(?!(amp|quot|lt|gt);)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
}
