const root = document.documentElement;
const languageButton = document.querySelector(".language");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const localizedImages = [...document.querySelectorAll("[data-alt-si]")];
const mobile = window.matchMedia("(max-width: 730px)");
const filters = [...document.querySelectorAll("[data-filter]")];
const photos = [...document.querySelectorAll(".gallery-grid figure")];
const status = document.querySelector("#gallery-status");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const caption = document.querySelector("#photo-caption");
const count = document.querySelector("#photo-count");

const labels = {
  en: {
    language: "Read in Sinhala", navigation: "Main navigation", filters: "Filter photos",
    shortcuts: "School information", close: "Close photo", previous: "Previous photo", next: "Next photo",
    count: (current, total) => `${current} / ${total}`,
    status: (total) => `${total} ${total === 1 ? "photo" : "photos"} shown`
  },
  si: {
    language: "ඉංග්‍රීසියෙන් කියවන්න", navigation: "ප්‍රධාන මෙනුව", filters: "ඡායාරූප වෙන්කර බලන්න",
    shortcuts: "පාසල් තොරතුරු", close: "ඡායාරූපය වසන්න", previous: "පෙර ඡායාරූපය", next: "ඊළඟ ඡායාරූපය",
    count: (current, total) => `${total}න් ${current}`,
    status: (total) => `ඡායාරූප ${total}ක් පෙන්වයි`
  }
};

for (const image of localizedImages) image.dataset.altEn = image.alt;

let photoIndex = 0;
let opener;
let language = "en";
try {
  if (localStorage.getItem("darmodaya-language") === "si") language = "si";
} catch {
  // The current page still supports switching when browser storage is disabled.
}

function setLanguage(value) {
  language = value;
  root.lang = value;
  const text = labels[value];
  languageButton.setAttribute("aria-label", text.language);
  navigation.setAttribute("aria-label", text.navigation);
  document.querySelector("#shortcuts").setAttribute("aria-label", text.shortcuts);
  for (const image of localizedImages) image.alt = value === "si" ? image.dataset.altSi : image.dataset.altEn;
  filters[0].parentElement.setAttribute("aria-label", text.filters);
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
  return photos.filter((photo) => !photo.hidden);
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
languageButton.addEventListener("click", () => {
  setLanguage(language === "en" ? "si" : "en");
  if (status.textContent) status.textContent = labels[language].status(visiblePhotos().length);
  try {
    localStorage.setItem("darmodaya-language", language);
  } catch {
    // The new language applies to the current page.
  }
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

filters[0].parentElement.hidden = false;
for (const filter of filters) {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    for (const button of filters) button.setAttribute("aria-pressed", String(button === filter));
    for (const photo of photos) photo.hidden = category !== "all" && category !== photo.dataset.category;
    status.textContent = labels[language].status(visiblePhotos().length);
  });
}

if (typeof lightbox.showModal === "function") {
  for (const photo of photos) {
    photo.querySelector("a").addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = event.currentTarget;
      showPhoto(visiblePhotos().indexOf(photo));
      lightbox.showModal();
    });
  }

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
