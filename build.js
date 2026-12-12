const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SITE = "https://cocun.shop";
const DEFAULT_IMAGE = "images/hero-dog.png";
const DEFAULT_IMAGE_ALT = "Cún dùng thảm cỏ Cỏ Cún";

// Every public page must be listed here: it drives the shared partials, SEO tags and sitemap.xml.
const PAGES = [
  { file: "index.html", url: "/", active: "home" },
  { file: "san-pham.html", active: "san-pham" },
  { file: "san-pham/size-vua.html", active: "san-pham", image: "images/shop/medium.png", imageAlt: "Hộp Cỏ Cún Size Vừa 50×50 cm" },
  { file: "san-pham/size-lon.html", active: "san-pham", image: "images/shop/large.png", imageAlt: "Hộp Cỏ Cún Size Lớn 100×50 cm" },
  { file: "san-pham/goi-dinh-ky-size-vua.html", active: "san-pham", image: "images/shop/medium-sub.png", imageAlt: "Gói Định Kỳ Cỏ Cún Size Vừa 50×50 cm" },
  { file: "san-pham/goi-dinh-ky-size-lon.html", active: "san-pham", image: "images/shop/large-sub.png", imageAlt: "Gói Định Kỳ Cỏ Cún Size Lớn 100×50 cm" },
  { file: "faqs.html", active: "faqs" },
  { file: "huong-dan.html", active: "huong-dan", image: "images/huong-dan-su-dung.png", imageAlt: "Hướng dẫn sử dụng Hộp Cỏ Cún" },
  { file: "bao-lau-toi-can-thay-hop.html" },
  { file: "giao-hang.html" },
  { file: "contact.html", active: "contact" },
];

const NAV_KEYS = ["home", "faqs", "san-pham", "huong-dan", "contact"];

const readPartial = (name) => fs.readFileSync(path.join(ROOT, "partials", name + ".html"), "utf8").replace(/\s+$/, "");

const partials = {
  head: readPartial("head"),
  header: readPartial("header"),
  footer: readPartial("footer"),
};

// Titles and descriptions are read from the page source, so they are already HTML-escaped text.
const attr = (s) => s.replace(/"/g, "&quot;");

const pick = (html, re, file, label) => {
  const m = html.match(re);
  if (!m) throw new Error(`${file}: missing ${label}`);
  return m[1].trim();
};

const seoBlock = (page, html) => {
  const url = SITE + (page.url || "/" + page.file);
  const title = attr(pick(html, /<title>([\s\S]*?)<\/title>/, page.file, "<title>"));
  const desc = attr(pick(html, /<meta name="description" content="([^"]*)">/, page.file, "meta description"));
  const image = SITE + "/" + (page.image || DEFAULT_IMAGE);
  const imageAlt = attr(page.imageAlt || DEFAULT_IMAGE_ALT);
  return [
    `    <link rel="canonical" href="${url}">`,
    `    <meta property="og:type" content="website">`,
    `    <meta property="og:site_name" content="Cỏ Cún">`,
    `    <meta property="og:locale" content="vi_VN">`,
    `    <meta property="og:url" content="${url}">`,
    `    <meta property="og:title" content="${title}">`,
    `    <meta property="og:description" content="${desc}">`,
    `    <meta property="og:image" content="${image}">`,
    `    <meta property="og:image:alt" content="${imageAlt}">`,
    `    <meta name="twitter:card" content="summary_large_image">`,
    `    <meta name="twitter:title" content="${title}">`,
    `    <meta name="twitter:description" content="${desc}">`,
    `    <meta name="twitter:image" content="${image}">`,
  ].join("\n");
};

const fill = (template, page) => {
  const depth = page.file.split("/").length - 1;
  let out = template.replace(/\{\{root\}\}/g, "../".repeat(depth));
  out = out.replace(/\{\{year\}\}/g, String(new Date().getFullYear()));
  for (const key of NAV_KEYS) {
    out = out.split(`{{active:${key}}}`).join(page.active === key ? " active" : "");
  }
  return out;
};

const replaceBlock = (html, name, content, file) => {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?([ \\t]*<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error(`${file}: missing <!-- build:${name} --> markers`);
  return html.replace(re, (_, open, close) => `${open}\n${content}\n${close}`);
};

for (const page of PAGES) {
  const filePath = path.join(ROOT, page.file);
  const original = fs.readFileSync(filePath, "utf8");
  let html = original;
  html = replaceBlock(html, "seo", seoBlock(page, html), page.file);
  for (const name of Object.keys(partials)) {
    html = replaceBlock(html, name, fill(partials[name], page), page.file);
  }
  if (html !== original) {
    fs.writeFileSync(filePath, html);
    console.log("updated", page.file);
  }
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PAGES.map((p) => `  <url><loc>${SITE}${p.url || "/" + p.file}</loc></url>`),
  "</urlset>",
  "",
].join("\n");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);
console.log("wrote sitemap.xml");
