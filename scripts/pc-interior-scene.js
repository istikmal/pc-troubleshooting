const roots = document.querySelectorAll("[data-pcs-interior]");

for (const root of roots) {
  const buttons = root.querySelectorAll(
    "[data-interior-hotspot]"
  );

  const labelNode = root.querySelector(
    "[data-selected-label]"
  );

  const descriptionNode = root.querySelector(
    "[data-selected-description]"
  );

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const activeId = button.dataset.interiorHotspot;

      for (const other of buttons) {
        const selected =
          other.dataset.interiorHotspot === activeId;

        other.setAttribute(
          "aria-pressed",
          String(selected)
        );

        other.classList.toggle("is-selected", selected);
      }

      if (labelNode) {
        labelNode.textContent =
          button.dataset.hotspotLabel || "Komponen";
      }

      if (descriptionNode) {
        descriptionNode.textContent =
          button.dataset.hotspotDescription ||
          "Informasi belum tersedia.";
      }
    });
  }
}