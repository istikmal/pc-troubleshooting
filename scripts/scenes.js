(function (global) {
  "use strict";

  function bindSceneInfoPanels() {
    for (const root of document.querySelectorAll("[data-pcs-interior]")) {
      const buttons = root.querySelectorAll("[data-interior-hotspot]");
      const labelNode = root.querySelector("[data-selected-label]");
      const descriptionNode = root.querySelector("[data-selected-description]");

      for (const button of buttons) {
        button.addEventListener("click", () => {
          const activeId = button.dataset.interiorHotspot;
          for (const other of buttons) {
            const selected = other.dataset.interiorHotspot === activeId;
            other.setAttribute("aria-pressed", String(selected));
            other.classList.toggle("is-selected", selected);
          }
          if (labelNode) {
            labelNode.textContent = button.dataset.hotspotLabel || "Komponen";
          }
          if (descriptionNode) {
            descriptionNode.textContent = button.dataset.hotspotDescription || "Informasi belum tersedia.";
          }
        });
      }
    }

    for (const root of document.querySelectorAll("[data-pcs-rear]")) {
      const buttons = root.querySelectorAll("[data-rear-hotspot]");
      const labelNode = root.querySelector("[data-rear-label]");
      const descriptionNode = root.querySelector("[data-rear-description]");

      for (const button of buttons) {
        button.addEventListener("click", () => {
          const selectedId = button.dataset.rearHotspot;
          for (const control of buttons) {
            const active = control.dataset.rearHotspot === selectedId;
            control.setAttribute("aria-pressed", String(active));
            control.classList.toggle("is-selected", active);
          }
          if (labelNode) {
            labelNode.textContent = button.dataset.hotspotLabel || "Komponen";
          }
          if (descriptionNode) {
            descriptionNode.textContent = button.dataset.hotspotDescription || "Informasi tidak tersedia.";
          }
        });
      }
    }
  }

  function resetSceneDetailLabels() {
    for (const root of document.querySelectorAll("[data-pcs-interior]")) {
      const labelNode = root.querySelector("[data-selected-label]");
      const descriptionNode = root.querySelector("[data-selected-description]");
      if (labelNode) labelNode.textContent = "Belum ada komponen dipilih";
      if (descriptionNode) {
        descriptionNode.textContent = "Pilih komponen pada gambar atau daftar untuk mempelajari fungsi dan perannya dalam komputer.";
      }
    }
    for (const root of document.querySelectorAll("[data-pcs-rear]")) {
      const labelNode = root.querySelector("[data-rear-label]");
      const descriptionNode = root.querySelector("[data-rear-description]");
      if (labelNode) labelNode.textContent = "Belum ada komponen dipilih";
      if (descriptionNode) {
        descriptionNode.textContent = "Pilih komponen pada gambar atau daftar untuk mempelajari fungsi dan perannya dalam komputer.";
      }
    }
  }

  global.PCSim = global.PCSim || {};
  global.PCSim.Scenes = {
    bindSceneInfoPanels,
    resetSceneDetailLabels
  };
})(window);
