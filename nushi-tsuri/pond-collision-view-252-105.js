/* Opt-in field overlay. Its canvas follows the same map transform as the painting. */
(function (root) {
  "use strict";
  const surfaces = {
    ground:   {label:"地面",   color:"#58e595"},
    obstacle: {label:"障害物", color:"#ed656b"},
    water:    {label:"水域",   color:"#4ca8f4"},
    bridge:   {label:"橋",     color:"#ffca63"},
    pier:     {label:"桟橋",   color:"#cc8afb"},
  };

  function paint(canvas, mask) {
    canvas.width = mask.width;
    canvas.height = mask.height;
    const context = canvas.getContext("2d"), present = new Set();
    mask.forEachSpan((y, left, right, kind) => {
      present.add(kind);
      context.fillStyle = surfaces[kind].color;
      context.fillRect(left, y, right - left, 1);
    });
    return present;
  }

  function create(doc, mask) {
    let canvas, panel, toggle, legend;
    let active = false, visible = true;

    function refresh() {
      panel.hidden = !active;
      canvas.hidden = !active || !visible;
      legend.hidden = !visible;
      toggle.setAttribute("aria-pressed", String(visible));
    }

    function mount() {
      canvas = doc.createElement("canvas");
      canvas.id = "pondCollisionOverlay";
      canvas.setAttribute("aria-hidden", "true");
      const present = paint(canvas, mask);
      doc.getElementById("mountainPixels").after(canvas);

      panel = doc.createElement("div");
      panel.id = "pondCollisionPanel";
      toggle = doc.createElement("button");
      toggle.id = "pondCollisionToggle";
      toggle.type = "button";
      toggle.textContent = "当たり判定";
      toggle.setAttribute("aria-controls", "pondCollisionOverlay pondCollisionLegend");
      toggle.addEventListener("click", () => {
        visible = !visible;
        refresh();
      });
      legend = doc.createElement("span");
      legend.id = "pondCollisionLegend";
      for (const [kind, surface] of Object.entries(surfaces)) {
        if (!present.has(kind)) continue;
        const swatch = doc.createElement("span");
        swatch.style.setProperty("--surface-color", surface.color);
        swatch.textContent = surface.label;
        legend.append(swatch);
      }
      panel.append(toggle, legend);
      doc.getElementById("fieldNotices").append(panel);
    }

    return function sync(region) {
      const atPond = region === "mountainPond";
      if (atPond === active) return;
      active = atPond;
      if (!canvas) mount();
      refresh();
    };
  }

  root.ShuPondCollisionView = { create, paint };
})(globalThis);
