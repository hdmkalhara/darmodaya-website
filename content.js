(() => {
  const $ = (selector) => document.querySelector(selector);
  const languages = ["en", "si"];
  const rows = (value) => Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : [];
  const text = (value) => typeof value === "string" ? value.trim() : "";
  const label = (en, si) => ({ en, si });
  const translation = (value, language) => text(value?.[language]) || text(value?.[language === "en" ? "si" : "en"]);
  const hasText = (value) => Boolean(translation(value, "en"));
  const byOrder = (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0);

  function node(tag, className, ...children) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.append(...children.filter((child) => child != null));
    return element;
  }

  function external(value) {
    try {
      const url = new URL(text(value));
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  }

  function asset(value, folder, extensions) {
    const path = text(value).replace(/^\//, "");
    if (!path.startsWith(folder + "/")) return "";
    const parts = path.split("/");
    if (!parts.every((part) => part && part !== "." && part !== ".." && !/[\\%?#\x00-\x1f]/.test(part))) return "";
    return extensions.includes(parts.at(-1).split(".").at(-1).toLowerCase()) ? parts.map(encodeURIComponent).join("/") : "";
  }

  const photoPath = (value) => asset(value, "assets/photos", ["jpg", "jpeg", "png", "webp"]);
  const documentPath = (value) => asset(value, "assets/documents", ["pdf"]);
  const telephone = (value) => /^\+?[0-9 ()-]{6,22}$/.test(text(value)) ? "tel:" + value.replace(/[^+\d]/g, "") : "";
  const email = (value) => /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text(value)) ? "mailto:" + value.trim() : "";

  const safeTags = new Set(["P", "BR", "STRONG", "EM", "B", "I", "U", "S", "UL", "OL", "LI", "BLOCKQUOTE", "A", "H2", "H3", "H4"]);
  function richContent(value) {
    const template = node("template");
    template.innerHTML = value;
    function copy(child) {
      if (child.nodeType === Node.TEXT_NODE) return document.createTextNode(child.textContent);
      if (child.nodeType !== Node.ELEMENT_NODE || ["SCRIPT", "STYLE", "IFRAME", "SVG", "OBJECT", "TEMPLATE"].includes(child.tagName)) return null;
      const children = [...child.childNodes].map(copy).filter(Boolean);
      if (!safeTags.has(child.tagName)) {
        const fragment = document.createDocumentFragment();
        fragment.append(...children);
        return fragment;
      }
      const element = node(child.tagName.toLowerCase(), "", ...children);
      if (child.tagName === "A") {
        const href = external(child.getAttribute("href"));
        if (href) element.href = href;
      }
      return element;
    }
    return [...template.content.childNodes].map(copy).filter(Boolean);
  }

  function localized(value, rich = false) {
    return languages.map((language) => {
      const other = language === "en" ? "si" : "en";
      const copy = translation(value, language);
      const children = rich ? richContent(copy) : [copy];
      const element = node(rich ? "div" : "span", rich ? "editable-copy" : "");
      element.lang = language;
      if (copy && !text(value?.[language])) {
        const fallback = node(rich ? "div" : "bdi", "", ...children);
        fallback.lang = other;
        element.append(fallback);
      } else {
        element.append(...children);
      }
      return element;
    });
  }

  const heading = (tag, value) => node(tag, "", ...localized(value));
  const prose = (value) => hasText(value) ? node("div", "cms-text", ...localized(value, true)) : null;
  const plain = (value) => hasText(value) ? heading("p", value) : null;

  function link(href, caption) {
    if (!href) return null;
    const element = node("a", "text-link", ...localized(caption));
    element.href = href;
    return element;
  }

  function photo(source, alt, className = "") {
    if (!source) return null;
    const image = node("img", className);
    image.src = source;
    image.loading = "lazy";
    image.alt = translation(alt, document.documentElement.lang);
    image.dataset.altEn = translation(alt, "en");
    image.dataset.altSi = translation(alt, "si");
    image.addEventListener("error", () => image.classList.add("image-unavailable"), { once: true });
    return image;
  }

  const sectionLabels = {
    history: label("Our history", "අපේ ඉතිහාසය"),
    vision: label("Vision", "දැක්ම"), mission: label("Mission", "මෙහෙවර"),
    objectives: label("Objectives", "අරමුණු"), programmes: label("Programmes", "වැඩසටහන්")
  };

  function updateCopy(selector, value) {
    if (!hasText(value)) return;
    const current = $(selector);
    const replacement = prose(value);
    replacement.className = current.className || "cms-text";
    current.replaceWith(replacement);
  }

  function renderSchool(data) {
    updateCopy(".hero-description", data.intro);
    updateCopy("#about > div > p:nth-of-type(2)", data.about);
    const details = Object.entries(sectionLabels).filter(([key]) => hasText(data[key]));
    if (details.length) {
      $("#about").append(node("div", "school-details",
        ...details.map(([key, title]) => node("article", "card", heading("h3", title), prose(data[key])))));
    }
  }

  const pdfLabel = label("Open PDF", "PDF ලේඛනය බලන්න");
  const detailsLabel = label("More information", "වැඩි විස්තර");

  function renderAdmissions(data) {
    updateCopy("#admissions-title + p", data.introduction);
    const questions = rows(data.faq).filter((item) => hasText(item.question) && hasText(item.answer));
    if (Array.isArray(data.faq)) $(".questions").replaceChildren(...questions.map((item) =>
      node("details", "", heading("summary", item.question), prose(item.answer))));
    const schedules = rows(data.timetables).filter((item) => hasText(item.title));
    if (schedules.length) $("#class-schedules").append(heading("h3", label("Class schedules", "පන්ති කාලසටහන්")),
      ...schedules.map((item) => node("article", "schedule-item", heading("h4", item.title), prose(item.body), link(documentPath(item.attachment), pdfLabel))));
  }

  function renderContact(data) {
    if (hasText(data.address)) $("#contact address").replaceChildren(...localized(data.address));
    for (const [scheme, value, href] of [["tel:", data.phone, telephone(data.phone)], ["mailto:", data.email, email(data.email)]]) {
      if (!href) continue;
      for (const anchor of document.querySelectorAll(`#admissions a[href^="${scheme}"], .contact-links a[href^="${scheme}"]`)) {
        const suffix = anchor.closest("#admissions") && scheme === "mailto:" ? "?subject=Admissions%20enquiry" : "";
        anchor.href = href + suffix;
        const display = anchor.querySelector("small");
        if (display) display.nextSibling.textContent = value;
      }
    }
    const maps = external(data.directions);
    if (maps) $(".contact-links a[href^='https:']").href = maps;
    const reel = $(".video-link");
    const reelUrl = external(data.facebook);
    reel.hidden = !reelUrl;
    if (reelUrl) reel.href = reelUrl;
    for (const item of rows(data.social)) {
      const anchor = link(external(item.link), item.title);
      if (anchor && hasText(item.title)) $(".contact-links").append(anchor);
    }
  }

  const staffGroups = {
    religious: label("Religious leadership", "ආගමික නායකත්වය"),
    principal: label("Principal / Head Teacher", "ප්‍රධානාචාර්ය"),
    deputy: label("Deputy Principal", "නියෝජ්‍ය ප්‍රධානාචාර්ය"),
    teacher: label("Teaching staff", "ගුරු මණ්ඩලය"),
    admin: label("Administrative staff", "පරිපාලන කාර්ය මණ්ඩලය"),
    official: label("School officials", "පාසල් නිලධාරීන්")
  };
  const leadership = ["religious", "principal", "deputy"];

  function staffCard(item) {
    const portrait = node("div", "staff-portrait");
    portrait.setAttribute("aria-hidden", "true");
    portrait.append(...[photo(photoPath(item.image), {})].filter(Boolean));
    const details = node("details", "staff-details", heading("summary", detailsLabel));
    for (const [key, title] of Object.entries({
      qualifications: label("Qualifications", "සුදුසුකම්"),
      subjects: label("Grades or subjects", "ශ්‍රේණි හෝ විෂයයන්"),
      responsibilities: label("Responsibilities", "වගකීම්")
    })) {
      if (hasText(item[key])) details.append(heading("h4", title), plain(item[key]));
    }
    if (hasText(item.bio)) details.append(prose(item.bio));
    if (Number.isFinite(item.years) && item.years >= 0) details.append(plain(label(`${item.years} years of experience`, `වසර ${item.years}ක පළපුරුද්ද`)));
    for (const anchor of [link(email(item.email), label("Professional email", "විද්‍යුත් තැපෑල")), link(telephone(item.phone), label("Professional telephone", "දුරකථනය"))]) {
      if (anchor) details.append(anchor);
    }
    const group = staffGroups[item.group] || staffGroups.teacher;
    return node("article", "card staff-card", portrait, heading("p", group), heading("h3", item.name),
      plain(item.designation), details.childElementCount > 1 ? details : null);
  }

  function renderStaff(data) {
    const staff = rows(data.profiles).filter((item) => item.status === "published" && hasText(item.name)).sort(byOrder);
    const slot = $("#staff-list");
    if (!staff.length) return;
    const leaders = staff.filter((item) => leadership.includes(item.group));
    const other = staff.filter((item) => !leadership.includes(item.group));
    if (leaders.length) slot.append(heading("h3", label("School leadership", "පාසල් නායකත්වය")),
      node("div", "staff-grid leadership-grid", ...leaders.map(staffCard)));
    if (other.length) slot.append(heading("h3", label("School staff", "පාසල් කාර්ය මණ්ඩලය")),
      node("div", "staff-grid", ...other.map(staffCard)));
  }

  const dateFormat = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const clock = Object.fromEntries(dateFormat.formatToParts(new Date()).map(({type, value}) => [type, value]));
  const today = `${clock.year}-${clock.month}-${clock.day}`;
  const now = `${today}T${clock.hour}:${clock.minute}`;
  const day = (value) => /^\d{4}-\d{2}-\d{2}(T|$)/.test(text(value)) ? value.slice(0, 10) : "";
  const published = (item) => item.status === "published" && hasText(item.title)
    && (!day(item.publication) || day(item.publication) <= today) && (!day(item.expires) || day(item.expires) >= today);

  function time(value) {
    if (!day(value)) return null;
    const dateTime = value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/)?.[0];
    const date = new Date(dateTime ? dateTime + ":00+05:30" : day(value) + "T00:00:00+05:30");
    if (!Number.isFinite(date.getTime())) return null;
    const display = Object.fromEntries(languages.map((language) => [language, new Intl.DateTimeFormat(language === "en" ? "en-LK" : "si-LK", {
      timeZone: "Asia/Colombo", dateStyle: "medium", ...(dateTime ? { timeStyle: "short" } : {})
    }).format(date)]));
    const element = heading("time", display);
    element.dateTime = dateTime ? dateTime + "+05:30" : day(value);
    return element;
  }

  function updateCard(item, contact) {
    const href = item.reference_contact ? telephone(contact?.phone || "+94 34 226 4140")
      : item.link === "#admissions" ? item.link : external(item.link);
    return node("article", "card update-card", photo(photoPath(item.image), {}, "card-photo"),
      hasText(item.category) ? node("span", "category", ...localized(item.category)) : null,
      heading("h3", item.title), time(item.kind === "event" ? item.event : item.publication || item.date),
      plain(item.location), prose(item.body), link(href, hasText(item.link_label) ? item.link_label : detailsLabel),
      link(documentPath(item.attachment), pdfLabel));
  }

  function renderUpdates(data, contact) {
    if (!Array.isArray(data.entries)) return;
    const priority = { high: 2, normal: 1, low: 0 };
    const entries = rows(data.entries).filter(published).sort((a, b) =>
      Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
      (priority[b.priority] ?? 1) - (priority[a.priority] ?? 1) ||
      text(b.publication).localeCompare(text(a.publication)));
    const notices = entries.filter((item) => item.kind !== "event" || !day(item.event));
    const events = entries.filter((item) => item.kind === "event" && day(item.event));
    const isPast = (entry) => entry.event.includes("T") ? entry.event.slice(0, 16) < now : day(entry.event) < today;
    const upcoming = events.filter((item) => !isPast(item)).sort((a, b) =>
      Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.event.localeCompare(b.event));
    const past = events.filter(isPast).sort((a, b) => b.event.localeCompare(a.event));
    const grid = $(".notice-grid");
    grid.replaceChildren(...notices.map((item) => updateCard(item, contact)));
    let previous = grid;
    for (const [items, title] of [[upcoming, label("Upcoming events", "ඉදිරි වැඩසටහන්")], [past, label("Past events", "පසුගිය වැඩසටහන්")]]) {
      if (!items.length) continue;
      const group = node("div", "event-group", heading("h3", title),
        node("div", "notice-grid", ...items.map((item) => updateCard(item, contact))));
      previous.after(group);
      previous = group;
    }
    if (!entries.length) grid.append(plain(label("There are no current notices or events.", "දැනට නිවේදන හෝ වැඩසටහන් නොමැත.")));
  }

  const categories = {
    school: label("School activities", "පාසල් ක්‍රියාකාරකම්"),
    temple: label("Temple & observances", "විහාරස්ථානය සහ වතාවත්"),
    vesak: label("Vesak", "වෙසක්"), poson: label("Poson", "පොසොන්"),
    meditation: label("Meditation", "භාවනා"), education: label("Education", "අධ්‍යාපනය"),
    culture: label("Culture", "සංස්කෘතිය"), competition: label("Competitions", "තරග"),
    special: label("Special events", "විශේෂ වැඩසටහන්"), community: label("Community service", "ප්‍රජා සේවය")
  };
  const crops = {
    "assets/photos/stupa.webp": "stupa-thumb", "assets/photos/traditional-dance.webp": "dance-thumb",
    "assets/photos/school-gathering.webp": "gathering-thumb"
  };

  function galleryPhoto(item, album, index) {
    const src = photoPath(item.image);
    const caption = hasText(item.caption) ? item.caption : album.title;
    const image = photo(src, hasText(item.alt) ? item.alt : caption, crops[src]);
    const anchor = node("a", "", image);
    anchor.href = src;
    const figure = node("figure", item.featured ? "featured-photo" : "", anchor, heading("figcaption", caption));
    figure.dataset.album = index;
    figure.dataset.category = Object.hasOwn(categories, item.category) ? item.category : text(album.category);
    return figure;
  }

  function renderGallery(data) {
    if (!Array.isArray(data.albums)) return;
    const albums = rows(data.albums).filter(published).sort(byOrder).map((album) =>
      ({ ...album, photos: rows(album.photos).filter((item) => item.approved === true && photoPath(item.image))
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))) })).filter((album) => album.photos.length);
    const grid = $(".gallery-grid");
    const figures = albums.flatMap((album, index) => album.photos.map((item) => galleryPhoto(item, album, index)));
    grid.replaceChildren(...figures);
    const filters = $(".filters");
    for (const button of filters.querySelectorAll('[data-filter]:not([data-filter="all"])')) button.remove();
    for (const key of new Set(figures.map((figure) => figure.dataset.category))) {
      if (!Object.hasOwn(categories, key)) continue;
      const button = heading("button", categories[key]);
      button.type = "button";
      button.dataset.filter = key;
      button.setAttribute("aria-pressed", "false");
      filters.append(button);
    }
    filters.querySelector('[data-filter="all"]').setAttribute("aria-pressed", "true");

    const albumList = $("#album-list");
    if (!albums.length) albumList.replaceChildren(plain(label("No albums are available yet.", "තවමත් ඡායාරූප ඇල්බම නොමැත.")));
    if (albums.length > 1 || albums.some((album) => hasText(album.description) || album.date || album.cover)) {
      const select = node("select");
      select.id = "album-filter";
      const titles = [label("All albums", "සියලු ඇල්බම"), ...albums.map((album) => album.title)];
      titles.forEach((title, index) => {
        const option = node("option", "", translation(title, document.documentElement.lang));
        option.value = index ? String(index - 1) : "";
        for (const language of languages) option.dataset[language] = translation(title, language);
        select.append(option);
      });
      const chooser = heading("label", label("Photo album", "ඡායාරූප ඇල්බමය"));
      chooser.htmlFor = select.id;
      chooser.append(select);
      const previews = albums.map((album, index) => {
        const cover = album.photos.find((item) => photoPath(item.image) === photoPath(album.cover));
        const image = cover && photo(photoPath(cover.image), hasText(cover.alt) ? cover.alt : album.title);
        const card = node("article", "card", image, heading("h3", album.title), time(album.date), plain(album.description));
        card.dataset.albumPreview = index;
        card.hidden = true;
        return card;
      });
      albumList.replaceChildren(chooser, node("div", "album-preview", ...previews));
    }
    $("#gallery").dispatchEvent(new Event("content-updated"));
  }

  function renderResources(data) {
    const entries = rows(data.entries).filter(published);
    if (!entries.length) return;
    const section = $("#resources");
    section.hidden = false;
    section.append(heading("h2", label("Achievements & documents", "ජයග්‍රහණ සහ ලේඛන")));
    for (const [kind, title] of [["achievement", label("Achievements", "ජයග්‍රහණ")], ["document", label("Documents", "ලේඛන")]]) {
      const matching = entries.filter((item) => item.kind === kind);
      if (matching.length) section.append(heading("h3", title), node("div", "notice-grid", ...matching.map((item) => updateCard(item))));
    }
  }

  const renderers = {
    school: renderSchool, admissions: renderAdmissions, contact: renderContact, staff: renderStaff,
    updates: renderUpdates, gallery: renderGallery, resources: renderResources
  };
  const content = {};
  const rendering = Promise.all(Object.keys(renderers).map(async (key) => {
    try {
      const response = await fetch(`content/${key}.json`);
      if (response.ok) content[key] = await response.json();
    } catch {
      // The public page keeps its built-in copy if a content file is unavailable.
    }
  })).then(() => {
    for (const [key, render] of Object.entries(renderers)) {
      if (!content[key] || typeof content[key] !== "object") continue;
      try {
        render(content[key], content.contact);
      } catch (error) {
        console.warn(`Could not display school content: ${key}`, error);
      }
    }
  });
  if (document.documentElement.hasAttribute("data-prerender")) window.schoolContentReady = rendering;
})();
