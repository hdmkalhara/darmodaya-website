const root = document.documentElement;
const languageButton = document.querySelector(".language");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const gallery = document.querySelector("#gallery");
const mobile = window.matchMedia("(max-width: 730px)");
const filterBar = gallery.querySelector(".filters");
const galleryGrid = gallery.querySelector(".gallery-grid");
const status = document.querySelector("#gallery-status");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const caption = document.querySelector("#photo-caption");
const count = document.querySelector("#photo-count");

const labels = {
  en: {
    language: "සිංහල: Read in Sinhala", navigation: "Main navigation", filters: "Filter photos",
    shortcuts: "School information", close: "Close photo", previous: "Previous photo", next: "Next photo",
    count: (current, total) => `${current} / ${total}`,
    status: (total) => `${total} ${total === 1 ? "photo" : "photos"} shown`
  },
  si: {
    language: "English: ඉංග්‍රීසියෙන් කියවන්න", navigation: "ප්‍රධාන මෙනුව", filters: "ඡායාරූප වෙන්කර බලන්න",
    shortcuts: "පාසල් තොරතුරු", close: "ඡායාරූපය වසන්න", previous: "පෙර ඡායාරූපය", next: "ඊළඟ ඡායාරූපය",
    count: (current, total) => `${total}න් ${current}`,
    status: (total) => `ඡායාරූප ${total}ක් පෙන්වයි`
  }
};

for (const image of document.querySelectorAll("[data-alt-si]")) image.dataset.altEn ??= image.alt;

let photoIndex = 0;
let opener;
const separateLanguagePages = languageButton.matches("a");
let language = root.lang === "si" ? "si" : "en";
if (!separateLanguagePages) {
  try {
    if (localStorage.getItem("darmodaya-language") === "si") language = "si";
  } catch {
    // The current page still supports switching when browser storage is disabled.
  }
}

function setLanguage(value) {
  language = value;
  root.lang = value;
  const albumFilter = document.querySelector("#album-filter");
  if (albumFilter) {
    for (const option of albumFilter.options) option.textContent = option.dataset[value];
  }
  const text = labels[value];
  languageButton.setAttribute("aria-label", text.language);
  navigation.setAttribute("aria-label", text.navigation);
  document.querySelector("#shortcuts").setAttribute("aria-label", text.shortcuts);
  for (const image of document.querySelectorAll("[data-alt-si]")) image.alt = value === "si" ? image.dataset.altSi : image.dataset.altEn;
  filterBar.setAttribute("aria-label", text.filters);
  for (const button of lightbox.querySelectorAll("button")) {
    button.setAttribute("aria-label", text[button.dataset.photo]);
  }
}

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

function updateMenu() {
  menuButton.hidden = !mobile.matches;
  setMenu(false);
}

function visiblePhotos() {
  return [...galleryGrid.querySelectorAll("figure:not([hidden])")];
}

function showPhoto(index) {
  const shown = visiblePhotos();
  photoIndex = (index + shown.length) % shown.length;
  const photo = shown[photoIndex];
  lightboxImage.src = photo.querySelector("a").href;
  lightboxImage.alt = "";
  caption.textContent = photo.querySelector(`figcaption [lang="${language}"]`).textContent;
  count.textContent = labels[language].count(photoIndex + 1, shown.length);
}

root.classList.add("js");
setLanguage(language);
languageButton.hidden = false;
languageButton.addEventListener("click", (event) => {
  if (separateLanguagePages && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
  const next = language === "en" ? "si" : "en";
  try {
    localStorage.setItem("darmodaya-language", next);
  } catch {
    // Navigation still works when browser storage is disabled.
  }
  if (separateLanguagePages) {
    if (location.hash) languageButton.hash = location.hash;
    return;
  }
  setLanguage(next);
  if (status.textContent) status.textContent = labels[language].status(visiblePhotos().length);
});

updateMenu();
mobile.addEventListener("change", updateMenu);
menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
});
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !mobile.matches) return;
  setMenu(false);
  const section = document.querySelector(link.hash);
  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

let selectedAlbum = "";
function filterGallery() {
  const category = filterBar.querySelector('[aria-pressed="true"]').dataset.filter;
  for (const photo of galleryGrid.querySelectorAll("figure")) {
    photo.hidden = (category !== "all" && category !== photo.dataset.category) ||
      (selectedAlbum !== "" && selectedAlbum !== photo.dataset.album);
  }
  status.textContent = labels[language].status(visiblePhotos().length);
}

filterBar.hidden = false;
filterBar.addEventListener("click", (event) => {
  const filter = event.target.closest("[data-filter]");
  if (!filter) return;
  for (const button of filterBar.querySelectorAll("[data-filter]")) {
    button.setAttribute("aria-pressed", String(button === filter));
  }
  filterGallery();
});
gallery.addEventListener("change", (event) => {
  if (event.target.id !== "album-filter") return;
  selectedAlbum = event.target.value;
  for (const preview of gallery.querySelectorAll("[data-album-preview]")) {
    preview.hidden = preview.dataset.albumPreview !== selectedAlbum;
  }
  filterGallery();
});
gallery.addEventListener("content-updated", () => {
  selectedAlbum = "";
  setLanguage(language);
  filterGallery();
});

if (typeof lightbox.showModal === "function") {
  galleryGrid.addEventListener("click", (event) => {
    const link = event.target.closest("figure a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    showPhoto(visiblePhotos().indexOf(link.closest("figure")));
    lightbox.showModal();
  });

  lightbox.addEventListener("click", (event) => {
    const action = event.target.closest("button")?.dataset.photo;
    if (action === "close") lightbox.close();
    if (action === "previous") showPhoto(photoIndex - 1);
    if (action === "next") showPhoto(photoIndex + 1);
  });
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
  });
  lightbox.addEventListener("close", () => opener?.focus());
}

document.addEventListener("error", (event) => {
  if (event.target instanceof HTMLImageElement) event.target.classList.add("image-unavailable");
}, true);
