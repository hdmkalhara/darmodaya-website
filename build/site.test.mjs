import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { readContent, renderPage, sitemap } from "./site.mjs";

const base = "https://hdmkalhara.github.io/darmodaya-website/";
const content = await readContent();

test("each locale is self-canonical, links to the other locale, and includes School schema", async () => {
  for (const [lang, path] of [["en", ""], ["si", "si.html"]]) {
    const { window } = new JSDOM(await renderPage(lang, content, {url: base}), { url: base + path });
    try {
      const doc = window.document;
      assert.equal(doc.documentElement.lang, lang);
      assert.equal(doc.querySelector('link[rel="canonical"]').href, base + path);
      assert.equal(doc.querySelector('meta[property="og:url"]').content, base + path);
      assert.equal(doc.querySelector('link[hreflang="en"]').href, base);
      assert.equal(doc.querySelector('link[hreflang="si"]').href, base + "si.html");
      assert.equal(doc.querySelector('link[hreflang="x-default"]').href, base);
      assert.equal(doc.querySelector(".language").href, lang === "en" ? base + "si.html" : base);
      assert.equal(doc.querySelector('.hero-media img').alt.includes(lang === "en" ? "Sunandaramaya" : "සුනන්දාරාම"), true);
      const school = JSON.parse(doc.querySelector('[type="application/ld+json"]').textContent);
      assert.equal(school["@type"], "School");
      assert.equal(school.address.addressLocality, "Horana");
      assert.equal(doc.querySelector('script[src="content.js"]'), null);
    } finally {
      window.close();
    }
  }
});

test("CMS content is present in source HTML and obeys Sri Lanka publish and expiry dates", async () => {
  const fixture = structuredClone(content);
  const title = (en, si = en) => ({ en, si });
  const notice = (en, fields = {}) => ({title: title(en), status: "published", ...fields});
  fixture.staff.profiles = [
    {name: title("Published Teacher", "පළ කළ ගුරුවරයා"), status: "published", group: "teacher"},
    {name: title("Hidden Teacher"), status: "hidden"}
  ];
  fixture.updates.entries = [
    notice("Expired notice", {expires: "2026-12-02"}),
    notice("Hidden notice", {status: "hidden"}),
    notice("Future publication", {publication: "2026-12-04"}),
    notice("Visible notice", {publication: "2026-12-03", expires: "2026-12-03"}),
    notice("Scheduled event", {kind: "event", event: "2026-12-03T14:00"})
  ];
  const now = new Date("2026-12-02T20:00:00Z");
  const english = await renderPage("en", fixture, {now});
  const sinhala = await renderPage("si", fixture, {now});
  assert.match(english, /Published Teacher/);
  assert.match(sinhala, /පළ කළ ගුරුවරයා/);
  assert.match(english, /Visible notice/);
  assert.match(english, /Upcoming events[\s\S]*Scheduled event/);
  for (const output of [english, sinhala]) assert.doesNotMatch(output, /Hidden Teacher|Expired notice|Hidden notice|Future publication/);
});

test("sitemap includes only the two canonical URLs and supports a future custom domain", async () => {
  const custom = "https://school.example.lk/";
  const { window } = new JSDOM(sitemap(custom), { contentType: "application/xml" });
  try {
    const doc = window.document;
    assert.deepEqual([...doc.getElementsByTagName("loc")].map((element) => element.textContent), [custom, custom + "si.html"]);
    assert.equal(doc.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "link").length, 6);
  } finally {
    window.close();
  }
  const html = await renderPage("si", content, {url: custom});
  assert.match(html, /rel="canonical" href="https:\/\/school\.example\.lk\/si\.html"/);
  assert.doesNotMatch(html, /hdmkalhara\.github\.io/);
});
