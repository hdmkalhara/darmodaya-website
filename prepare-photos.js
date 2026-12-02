const input = document.querySelector("#photos");
const progress = document.querySelector("#progress");
const results = document.querySelector("#downloads");
let downloads = [];

async function prepare(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 25 * 1024 ** 2) {
    throw new Error("Choose a supported photo of 25 MB or less.");
  }
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.78));
    if (!blob) throw new Error("The browser could not create a copy.");
    return blob;
  } finally {
    image.close();
    canvas.width = canvas.height = 0;
  }
}

input.addEventListener("change", async () => {
  const photos = [...input.files];
  input.disabled = true;
  for (const url of downloads) URL.revokeObjectURL(url);
  downloads = [];
  results.replaceChildren();
  let prepared = 0;
  for (const file of photos) {
    progress.textContent = `Preparing ${file.name}…`;
    const result = document.createElement("li");
    try {
      const blob = await prepare(file);
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(blob);
      downloads.push(anchor.href);
      anchor.download = file.name.replace(/\.[^.]+$/, "") + "-web.jpg";
      anchor.textContent = `Download ${anchor.download} (${Math.ceil(blob.size / 1024)} KB)`;
      result.append(anchor);
      prepared += 1;
    } catch (error) {
      result.textContent = `${file.name}: ${error.message}`;
    }
    results.append(result);
  }
  input.value = "";
  input.disabled = false;
  progress.textContent = `Prepared ${prepared} of ${photos.length} photos.`;
});
