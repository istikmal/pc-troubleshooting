
for (const root of document.querySelectorAll("[data-pcs-rear]")) {
  const buttons = root.querySelectorAll("[data-rear-hotspot]");
  const label = root.querySelector("[data-rear-label]");
  const description = root.querySelector(
    "[data-rear-description]"
  );

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const selectedId = button.dataset.rearHotspot;

      for (const control of buttons) {
        const active =
          control.dataset.rearHotspot === selectedId;

        control.setAttribute("aria-pressed", String(active));
        control.classList.toggle("is-selected", active);
      }

      if (label) {
        label.textContent =
          button.dataset.hotspotLabel ?? "Komponen";
      }

      if (description) {
        description.textContent =
          button.dataset.hotspotDescription ??
          "Informasi tidak tersedia.";
      }
    });
  }
}
