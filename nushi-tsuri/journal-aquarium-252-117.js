/* Browse the home display by species. The game's specimen selector and placement
 * handler own the chosen individual, its measurements and its save record. */
(function (root) {
  "use strict";

  const filters = [
    ["all", "すべて", "fish"], ["fresh", "淡水", "freshwater"],
    ["sea", "海水", "saltwater"], ["legend", "ぬし", "trophy"],
  ];
  const pageSize = 4;
  let browser = null;

  function mount(modal) {
    const select = modal.querySelector("#aquariumFishSelect");
    const tabs = modal.querySelector(".aq-home-tabs");
    const list = modal.querySelector(".aq-home-list");
    const pager = modal.querySelector(".aq-home-pager");
    const count = modal.querySelector(".aq-home-page");
    let groups = [];
    let filter = "all";
    let page = 0;
    let displayedUid, paint, updatePlace;

    function belongs(group) {
      return filter === "all" || (filter === "legend" ? group.legendary : group.water === filter);
    }
    function selected() {
      return groups.find(group => group.options.some(option => option.value === select.value));
    }
    function choose(group) {
      select.value = (group?.options.find(option => option.fish.uid === displayedUid) || group?.options[0])?.value || "";
      updatePlace();
    }
    function button(label, attr, value) {
      const node = document.createElement("button");
      node.type = "button";
      node.setAttribute(attr, value);
      const text = document.createElement("span");
      text.textContent = label;
      node.append(text);
      return node;
    }
    for (const [key, label, art] of filters) {
      const tab = button(label, "data-aq-kind", key);
      tab.insertAdjacentHTML("afterbegin", root.ShuJournalIcons.category(art));
      tabs.append(tab);
    }
    function render(focusSelector) {
      const visible = groups.filter(belongs);
      const total = Math.max(1, Math.ceil(visible.length / pageSize));
      page = Math.min(Math.max(page, 0), total - 1);
      const active = selected();
      // This picker is for individuals of the highlighted species. Keeping the
      // native values also lets keyboard and restored legacy selections realign the page.
      const individuals = new Set((active?.options || []).map(option => option.value));
      for (const option of select.options) option.hidden = !!option.value && !individuals.has(option.value);
      for (const tab of tabs.children) tab.setAttribute("aria-pressed", String(tab.dataset.aqKind === filter));
      count.textContent = visible.length ? (page + 1) + " / " + total + "頁 · " + visible.length + "種" : "0種";
      pager.querySelector('[data-aq-page="prev"]').disabled = page === 0;
      pager.querySelector('[data-aq-page="next"]').disabled = page === total - 1;
      const fragment = document.createDocumentFragment();
      for (const group of visible.slice(page * pageSize, (page + 1) * pageSize)) {
        const row = button(group.name, "data-aq-species", group.id);
        const specimen = group.options.find(option => option.fish.uid === displayedUid);
        const detail = document.createElement("small");
        detail.textContent = specimen ? "展示中" : group.options.length + "件の記録";
        row.setAttribute("aria-pressed", String(active?.id === group.id));
        const art = document.createElement("span");
        art.className = "aq-home-art";
        art.setAttribute("aria-hidden", "true");
        row.prepend(art);
        row.append(detail);
        fragment.append(row);
      }
      if (!fragment.childNodes.length) {
        const empty = document.createElement("p");
        empty.textContent = "この分類には展示できる釣果がまだないよ。";
        fragment.append(empty);
      }
      list.replaceChildren(fragment);
      for (const row of list.querySelectorAll("[data-aq-species]")) paint(row.firstElementChild, row.dataset.aqSpecies);
      if (focusSelector) modal.querySelector(focusSelector)?.focus({preventScroll: true});
    }
    function align() {
      const active = selected();
      if (active) {
        if (!belongs(active)) filter = "all";
        page = Math.floor(groups.filter(belongs).indexOf(active) / pageSize);
      }
      render();
    }
    tabs.onclick = event => {
      const tab = event.target.closest("[data-aq-kind]");
      if (!tab) return;
      filter = tab.dataset.aqKind;
      page = 0;
      const visible = groups.filter(belongs);
      if (!visible.slice(0, pageSize).includes(selected())) choose(visible[0]);
      render();
    };
    list.onclick = event => {
      const row = event.target.closest("[data-aq-species]");
      if (!row) return;
      choose(groups.find(group => group.id === row.dataset.aqSpecies));
      render('[data-aq-species="' + row.dataset.aqSpecies + '"]');
    };
    pager.onclick = event => {
      const step = event.target.closest("[data-aq-page]");
      if (!step || step.disabled) return;
      page += step.dataset.aqPage === "next" ? 1 : -1;
      choose(groups.filter(belongs)[page * pageSize]);
      render();
    };
    select.addEventListener("change", align);
    return function update(options) {
      ({displayedUid, paint, updatePlace} = options);
      const entries = new Map();
      for (const option of options.choices) {
        const id = option.fish.species;
        if (!entries.has(id)) {
          const species = options.catalog.get(id);
          entries.set(id, {id, name: species?.name || option.name,
            water: species?.waterLabel === "海水" ? "sea" : "fresh", legendary: !!species?.legendary, options: []});
        }
        entries.get(id).options.push(option);
      }
      groups = [...entries.values()];
      align();
    };
  }

  root.ShuAquariumJournal = Object.freeze({
    updateHome(modal, options) {
      if (!browser) browser = mount(modal);
      browser(options);
    },
  });
})(globalThis);
