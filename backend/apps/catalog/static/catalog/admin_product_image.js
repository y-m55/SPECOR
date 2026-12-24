(() => {
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const previews = new WeakMap();

  function prepareFileInput(input) {
    input.accept = ".jpg,.jpeg,.png,.webp";
  }

  function prepare(root = document) {
    root.querySelectorAll('input[type="file"][name$="-image_file"]').forEach(prepareFileInput);
  }

  document.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "file" || !input.name.endsWith("-image_file")) return;

    const file = input.files && input.files[0];
    if (!file) return;

    const form = input.closest(".inline-related") || input.closest("fieldset");
    const preview = form && form.querySelector(".field-image_preview .readonly");
    if (!preview) return;

    const previousUrl = previews.get(preview);
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    preview.replaceChildren();

    if (!allowedTypes.has(file.type) || file.size > 8 * 1024 * 1024) {
      preview.textContent = "اختر JPG أو PNG أو WebP بحجم لا يتجاوز 8 MB.";
      return;
    }

    const image = document.createElement("img");
    const objectUrl = URL.createObjectURL(file);
    previews.set(preview, objectUrl);
    image.src = objectUrl;
    image.alt = "معاينة الصورة المختارة";
    image.className = "specor-image-preview";
    preview.append(image);
  });

  document.addEventListener("DOMContentLoaded", () => prepare());
  document.addEventListener("formset:added", (event) => {
    if (event.target instanceof Element) prepare(event.target);
  });
  prepare();
})();
