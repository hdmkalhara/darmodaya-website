import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const source = fileURLToPath(new URL("../", import.meta.url));
const read = (name) => readFile(resolve(source, name), "utf8");
const config = JSON.parse(await read("site.config.json"));
const template = await read("index.html");
const renderer = await read("content.js");
const languages = {
  en: {
    path: "", file: "index.html", locale: "en_LK",
    title: "Sri Darmodaya Daham Pasala | Maha Uduwa, Horana",
    switchLabel: "සිංහල: Read in Sinhala", navigation: "Main navigation", shortcuts: "School information",
    alt: "The illuminated stupa at Siri Sunandaramaya, Maha Uduwa"
  },
  si: {
    path: "si.html", file: "si.html", locale: "si_LK",
    title: "ශ්‍රී ධර්මෝදය දහම් පාසල | මහ උඩුව, හොරණ",
    switchLabel: "English: ඉංග්‍රීසියෙන් කියවන්න", navigation: "ප්‍රධාන මෙනුව", shortcuts: "පාසල් තොරතුරු",
    alt: "මහ උඩුව සිරි සුනන්දාරාමයේ ආලෝකමත් චෛත්‍යය"
  }
};
const records = ["school", "contact", "admissions", "staff", "updates", "gallery", "resources"];
const redirects = ["about.html", "contact.html", "events.html", "gallery.html", "teachers.html", "upload.html"];

function siteBase(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.search || url.hash || url.username || url.password || !url.pathname.endsWith("/")) {
    throw new Error("site.config.json must contain a public HTTPS base URL ending with a slash");
  }
  return url;
}

export async function readContent() {
  const files = await Promise.all(records.map(async (key) => [key, JSON.parse(await read(`content/${key}.json`))]));
  return Object.fromEntries(files);
}

export async function renderPage(language, recordsByName, { url = config.url, now = new Date() } = {}) {
  const base = siteBase(url);
  const page = languages[language];
  const pageUrl = new URL(page.path, base).href;
  const dom = new JSDOM(template, { url: pageUrl, runScripts: "outside-only" });
  const { window } = dom;
  const { document } = window;
  const root = document.documentElement;
  root.lang = language;
  root.setAttribute("data-prerender", "");
  const Clock = window.Date;
  window.Date = class extends Clock {
    constructor(...args) {
      super(...(args.length ? args : [now.getTime()]));
    }
    static now() { return now.getTime(); }
  };
  window.fetch = async (path) => {
    const key = path.match(/^content\/([a-z]+)\.json$/)?.[1];
    if (!Object.hasOwn(recordsByName, key)) throw new Error(`Unknown content file: ${path}`);
    return { ok: true, json: async () => recordsByName[key] };
  };
  const warnings = [];
  window.console.warn = (...args) => warnings.push(args.join(" "));

  try {
    window.eval(renderer);
    await window.schoolContentReady;
    if (warnings.length) throw new Error(warnings.join("\n"));
    root.removeAttribute("data-prerender");
    document.querySelector('script[src="content.js"]').remove();
    document.title = page.title;
    const description = recordsByName.school.search_description?.[language]?.trim()
      || (language === "en"
        ? "Admissions, notices and school information for Sri Darmodaya Daham Pasala in Maha Uduwa, Horana."
        : "මහ උඩුව, හොරණ ශ්‍රී ධර්මෝදය දහම් පාසලේ ඇතුළත් වීම, නිවේදන සහ පාසල් තොරතුරු.");
    const head = (tag, selector, attributes) => {
      const element = document.head.querySelector(selector) || document.head.appendChild(document.createElement(tag));
      for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    };
    const meta = (key, value, attribute = "name") => head("meta", `[${attribute}="${key}"]`, { [attribute]: key, content: value });
    const image = new URL("assets/photos/stupa.webp", base).href;
    meta("description", description);
    for (const [key, value] of Object.entries({
      title: page.title, description, url: pageUrl, image, "image:alt": page.alt,
      "image:width": "1087", "image:height": "1450", locale: page.locale,
      "locale:alternate": languages[language === "en" ? "si" : "en"].locale,
      site_name: "Sri Darmodaya Daham Pasala", type: "website"
    })) meta(`og:${key}`, value, "property");
    for (const [key, value] of Object.entries({
      card: "summary_large_image", title: page.title, description, image, "image:alt": page.alt
    })) meta(`twitter:${key}`, value);
    head("link", 'link[rel="canonical"]', { rel: "canonical", href: pageUrl });
    for (const [code, path] of Object.entries({ en: "", si: "si.html", "x-default": "" })) {
      head("link", `link[hreflang="${code}"]`, { rel: "alternate", hreflang: code, href: new URL(path, base).href });
    }

    const school = {
      "@context": "https://schema.org",
      "@type": "School",
      "@id": new URL("#school", base).href,
      "url": base.href,
      "name": [
        { "@value": "Sri Darmodaya Daham Pasala", "@language": "en" },
        { "@value": "ශ්‍රී ධර්මෝදය දහම් පාසල", "@language": "si" }
      ],
      "alternateName": ["Darmodaya Daham Pasala", "Dharmodaya Daham Pasala", "Darmodaya Dhamma School", "ධර්මෝදය දහම් පාසල"],
      "image": image,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": `${config.temple.en}, Maha Uduwa`,
        "addressLocality": "Horana",
        "addressRegion": "Kalutara",
        "addressCountry": "LK"
      },
      "location": { "@type": "Place", "name": config.temple[language] },
      "description": description
    };
    const { phone, email } = recordsByName.contact;
    if (/^\+?[0-9 ()-]{6,22}$/.test(phone || "")) school.telephone = phone;
    if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email || "")) school.email = email;
    const schema = document.head.appendChild(document.createElement("script"));
    schema.type = "application/ld+json";
    schema.textContent = JSON.stringify(school).replaceAll("<", "\\u003c");

    const button = document.querySelector(".language");
    const alternate = language === "en" ? "si" : "en";
    const switcher = document.createElement("a");
    switcher.className = button.className;
    switcher.href = languages[alternate].path || "./";
    switcher.hreflang = alternate;
    switcher.setAttribute("aria-label", page.switchLabel);
    switcher.append(...button.childNodes);
    button.replaceWith(switcher);
    document.querySelector("nav").setAttribute("aria-label", page.navigation);
    document.querySelector("#shortcuts").setAttribute("aria-label", page.shortcuts);
    for (const image of document.querySelectorAll("[data-alt-si]")) {
      image.alt = language === "si" ? (image.dataset.altSi || image.alt) : (image.dataset.altEn || image.alt);
    }
    for (const element of document.querySelectorAll("span[lang], .editable-copy[lang]")) {
      if (element.classList.contains("language-name")) {
        if (element.lang !== alternate) element.remove();
      } else if (element.lang !== language) {
        element.remove();
      }
    }
    return dom.serialize();
  } finally {
    window.close();
  }
}

const xml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function sitemap(url = config.url) {
  const base = siteBase(url);
  const pages = Object.entries(languages).map(([language, page]) => [language, new URL(page.path, base).href]);
  const alternates = [...pages, ["x-default", base.href]].map(([language, href]) =>
    `    <xhtml:link rel="alternate" hreflang="${language}" href="${xml(href)}"/>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map(([, href]) => `  <url>\n    <loc>${xml(href)}</loc>\n${alternates}\n  </url>`).join("\n")}\n</urlset>\n`;
}

async function build() {
  const destination = resolve(source, "dist");
  const base = siteBase(config.url);
  const recordsByName = await readContent();
  const now = new Date();
  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });
  const verification = (await readdir(source)).filter((name) => /^google[a-z\d]+\.html$/i.test(name) || /^BingSiteAuth\.xml$/i.test(name));
  await Promise.all([".nojekyll", "assets", "images", "style.css", "scripts.js",
    "prepare-photos.html", "prepare-photos.js", ...redirects, ...verification]
    .map((name) => cp(resolve(source, name), resolve(destination, name), { recursive: true })));
  await Promise.all(Object.entries(languages).map(async ([language, page]) =>
    writeFile(resolve(destination, page.file), await renderPage(language, recordsByName, { now }))));
  await writeFile(resolve(destination, "sitemap.xml"), sitemap());
  // Crawlers read robots.txt only at the hostname root. The project URL uses a subdirectory.
  if (base.pathname === "/") {
    await writeFile(resolve(destination, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", base).href}\n`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(dirname(fileURLToPath(import.meta.url)), "site.mjs")) await build();
