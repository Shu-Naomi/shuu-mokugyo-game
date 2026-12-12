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

  // A visual probe for ?collision=1 only. Other maps use analytic geometry,
  // so draw an overview in short batches, never a second gameplay mask.
  function create(doc, mask) {
    const canvas = doc.createElement("canvas");
    canvas.id = "pondCollisionOverlay";
    canvas.setAttribute("aria-hidden", "true");
    const panel = doc.createElement("div"), toggle = doc.createElement("button");
    const legend = doc.createElement("span"), coords = doc.createElement("span");
    panel.id = "pondCollisionPanel";
    toggle.id = "pondCollisionToggle";
    toggle.type = "button";
    toggle.textContent = "当たり判定";
    toggle.setAttribute("aria-controls", "pondCollisionOverlay pondCollisionLegend");
    legend.id = "pondCollisionLegend";
    panel.append(toggle, legend, coords);
    doc.getElementById("world").append(panel);
    let visible = true, current, frame, drawn;
    function swatch(kind,label) {
      const swatch = doc.createElement("span");
      swatch.style.setProperty("--surface-color", surfaces[kind].color);
      swatch.textContent = label;
      legend.append(swatch);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      toggle.setAttribute("aria-pressed",String(visible));
      legend.hidden = canvas.hidden = !visible;
      // The offshore and sailing maps normally hide every non-scene layer.
      canvas.style.setProperty("display",visible ? "block" : "none","important");
      if (!visible || !current || drawn === current.key) return;
      const {key,home,canStand} = current;
      doc.getElementById(home ? "playerHomeScene" : "map").append(canvas);
      legend.replaceChildren();
      drawn = null;
      if (key === "mountainPond") {
        for (const kind of paint(canvas,mask)) swatch(kind,surfaces[kind].label);
        drawn = key;
        return;
      }
      swatch("ground",key==="boat"?"航行可":"通行可");
      swatch("obstacle","不可");
      const width = canvas.width = home ? 400 : 480;
      const height = canvas.height = home ? 200 : 270;
      const ctx = canvas.getContext("2d");
      let row = 0;
      function batch() {
        const end = performance.now()+5;
        while (row<height) {
          const y = (row+.5)*(home?100:135)/height;
          let start = 0, last;
          for (let col=0;col<=width;col++) {
            const pass = col<width ? canStand((col+.5)*(home?100:240)/width,y) : null;
            if (col && last !== pass) {
              ctx.fillStyle = last ? surfaces.ground.color : surfaces.obstacle.color;
              ctx.fillRect(start,row,col-start,1);
              start = col;
            }
            last = pass;
          }
          row++;
          if (performance.now()>=end) break;
        }
        if (row<height) frame = requestAnimationFrame(batch);
        else drawn = key;
      }
      frame = requestAnimationFrame(batch);
    }
    toggle.addEventListener("click",()=>{ visible=!visible; refresh(); });
    return function sync(key,x,y,home,canStand) {
      coords.textContent = "X "+x.toFixed(1)+"  Y "+y.toFixed(1);
      if (current?.key === key) return;
      current = {key,home,canStand};
      refresh();
    };
  }
  root.ShuPondCollisionView = {create,paint};
})(globalThis);
