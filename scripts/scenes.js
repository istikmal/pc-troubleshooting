(function (global) {
  "use strict";

  const DEFAULT_DETAIL_DESCRIPTION =
    "Pilih komponen pada gambar atau daftar untuk mempelajari fungsi dan perannya dalam komputer.";

  function syncChooserFromHotspots(root, hotspotAttr, chooserSelector) {
    const chooser = root.querySelector(chooserSelector);
    if (!chooser || chooser.children.length > 0) return;

    const hotspots = root.querySelectorAll(`[${hotspotAttr}]`);
    for (const hotspot of hotspots) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset[hotspotAttr === "data-interior-hotspot" ? "interiorHotspot" : "rearHotspot"] =
        hotspot.getAttribute(hotspotAttr);
      btn.dataset.hotspotLabel = hotspot.dataset.hotspotLabel || "";
      btn.dataset.hotspotDescription = hotspot.dataset.hotspotDescription || "";
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = hotspot.dataset.hotspotLabel || "";
      chooser.appendChild(btn);
    }
  }

  function bindHotspotGroup(root, attrName, labelSelector, descSelector) {
    const buttons = root.querySelectorAll(`[${attrName}]`);
    const labelNode = root.querySelector(labelSelector);
    const descriptionNode = root.querySelector(descSelector);
    const dataKey = attrName === "data-interior-hotspot" ? "interiorHotspot" : "rearHotspot";

    for (const button of buttons) {
      button.addEventListener("click", () => {
        const activeId = button.dataset[dataKey];
        for (const other of buttons) {
          const selected = other.dataset[dataKey] === activeId;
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

  function bindSceneInfoPanels() {
    for (const root of document.querySelectorAll("[data-pcs-interior]")) {
      syncChooserFromHotspots(root, "data-interior-hotspot", ".component-chooser");
      bindHotspotGroup(root, "data-interior-hotspot", "[data-selected-label]", "[data-selected-description]");
    }

    for (const root of document.querySelectorAll("[data-pcs-rear]")) {
      syncChooserFromHotspots(root, "data-rear-hotspot", ".rear-chooser");
      bindHotspotGroup(root, "data-rear-hotspot", "[data-rear-label]", "[data-rear-description]");
    }
  }

  function resetSceneDetailLabels() {
    for (const [rootSel, labelSel, descSel] of [
      ["[data-pcs-interior]", "[data-selected-label]", "[data-selected-description]"],
      ["[data-pcs-rear]", "[data-rear-label]", "[data-rear-description]"]
    ]) {
      for (const root of document.querySelectorAll(rootSel)) {
        const labelNode = root.querySelector(labelSel);
        const descriptionNode = root.querySelector(descSel);
        if (labelNode) labelNode.textContent = "Belum ada komponen dipilih";
        if (descriptionNode) descriptionNode.textContent = DEFAULT_DETAIL_DESCRIPTION;
      }
    }
  }

  global.PCSim = global.PCSim || {};
  global.PCSim.Scenes = {
    bindSceneInfoPanels,
    resetSceneDetailLabels
  };
})(window);
