/* Browse the catalog and the selected fish independently. Favorites belong to the current save. */
(function (root) {
  "use strict";
  function create(element, actions) {
    const doc = element.ownerDocument;
    const get = id => element.querySelector("#" + id);
    const book = get("book"), reading = get("fishdexReading"), detail = get("fishdexDetail");
    const scope = get("fishdexScope"), search = get("fishdexSearch"), mark = get("fishdexFavorite");
    const topics = [...element.querySelectorAll("[data-fishdex-topic]")];
    const chapters = ["tackle", "catches"];
    const habitats = [...element.querySelectorAll("[data-fishdex-filter]")];
    const icons = root.ShuJournalIcons, buttons = new Map();
    const number = row => String(row.number).padStart(3, "0");
    const normalize = value => String(value).normalize("NFKC").toLowerCase()
      .replace(/[ぁ-ゖ]/g, letter => String.fromCharCode(letter.charCodeAt(0) + 96)).trim();
    const positions = {profile: 0, shelf: 0};
    let selected, view = "profile", listKey = null, detailKey = null, awaitingReveal = false;

    function paintThumbnail(button) {
      const thumb = button.querySelector("[data-dex-thumb]");
      if (thumb && !thumb.firstElementChild) actions.paint(thumb, button.dataset.fishdexId);
    }
    const observer = root.IntersectionObserver && new root.IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && book.contains(entry.target)) {
          paintThumbnail(entry.target);
          observer.unobserve(entry.target);
        }
      }
    }, {root: book, rootMargin: "48px 0px"});

    function entry(row) {
      let button = buttons.get(row.id);
      if (!button) {
        button = doc.createElement("button");
        button.type = "button";
        button.dataset.fishdexId = row.id;
        buttons.set(row.id, button);
      }
      const state = [row.known, row.count, row.crowns, row.marked].join("/");
      if (button.dataset.entryState !== state) {
        button.dataset.entryState = state;
        button.className = "fishdex-entry " + (row.known ? "known" : "unknown");
        const thumb = row.known ? '<span class="dex-thumb" data-dex-thumb="' + row.id + '" aria-hidden="true"></span>'
          : '<span class="dex-unknown" aria-hidden="true">' + icons.category("unknown") + '</span>';
        const crown = row.crowns ? '<i class="fishdex-mini-crown earned" aria-label="金冠' + row.crowns + '個">' + actions.crown() + row.crowns + '</i>' : '';
        button.innerHTML = thumb + '<span class="dex-row-copy"><small>' + number(row) + '</small><b class="fishdex-entry-name">' +
          (row.known ? row.name : '？？？？') + '</b></span><span class="fishdex-entry-meta">' +
          (row.marked ? icons.category("favorites") : '') + (row.known ? row.count + '匹' : '未発見') + crown + '</span>';
        if (row.known) observer?.observe(button);
        else observer?.unobserve(button);
      }
      const active = row.id === selected?.id;
      button.classList.toggle("selected", active);
      button.setAttribute("aria-pressed", String(active));
      return button;
    }

    function highlightTopic() {
      let current = view;
      if (view === "profile" && selected?.known && reading.scrollTop > 0) {
        const top = reading.getBoundingClientRect().top;
        for (const chapter of chapters) {
          const heading = get("fishdex-" + chapter);
          if (heading && heading.getBoundingClientRect().top <= top + 2) current = chapter;
        }
        if (reading.scrollTop + reading.clientHeight >= reading.scrollHeight - 1) current = "catches";
      }
      for (const button of topics) {
        if (button.dataset.fishdexTopic === current) button.setAttribute("aria-current", "location");
        else button.removeAttribute("aria-current");
      }
    }
    function showView(next) {
      const changed = next !== view;
      if (changed) positions[view] = reading.scrollTop;
      view = next;
      detail.hidden = view === "shelf";
      get("fishdexArchive").hidden = view !== "shelf";
      for (const b of topics) b.disabled = chapters.includes(b.dataset.fishdexTopic) && !selected?.known;
      const hideMark = !selected?.known || view === "shelf";
      if (hideMark && mark === doc.activeElement) scope.focus({preventScroll: true});
      mark.hidden = hideMark;
      if (selected?.known) {
        mark.setAttribute("aria-pressed", String(selected.marked));
        mark.querySelector(".dex-mark-text").textContent = selected.marked ? "登録済み" : "お気に入り";
        mark.setAttribute("aria-label", selected.name + (selected.marked ? "をお気に入りから外す" : "をお気に入りに登録"));
      }
      if (changed) reading.scrollTop = positions[view];
      highlightTopic();
    }
    function render(catalog, habitat, selectedId) {
      const query = normalize(search.value), selection = scope.value;
      const rows = catalog.filter(row =>
        (habitat === "all" || row.habitats.includes(habitat)) &&
        (selection === "known" ? row.known : selection === "unknown" ? !row.known : selection === "favorites" ? row.marked : true) &&
        (!query || number(row).includes(query) || (row.known && normalize(row.name).includes(query)))
      ).sort((a, b) => a.number - b.number);
      const previous = selected?.id;
      selected = rows.find(row => row.id === selectedId) || rows.find(row => row.known) || rows[0];
      if (selected) actions.select(selected.id);
      for (const b of habitats) {
        const active = b.dataset.fishdexFilter === habitat;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      }
      const ordered = rows.map(entry), nextList = rows.map(row => row.id).join(",");
      if (listKey !== nextList) {
        const focused = book.contains(doc.activeElement) ? doc.activeElement : null;
        const top = book.scrollTop;
        if (ordered.length) book.replaceChildren(...ordered);
        else book.innerHTML = '<p class="dex-empty" role="status">該当する魚はいないよ。</p>';
        book.scrollTop = top;
        if (focused) (book.contains(focused) ? focused : buttons.get(selected?.id) || scope).focus({preventScroll: true});
        listKey = nextList;
        awaitingReveal = true;
      }
      const newSpecies = previous !== selected?.id;
      awaitingReveal ||= newSpecies;
      if (awaitingReveal && selected && book.clientHeight) {
        const row = buttons.get(selected.id).getBoundingClientRect(), pane = book.getBoundingClientRect();
        if (row.top < pane.top) book.scrollTop += row.top - pane.top;
        else if (row.bottom > pane.bottom) book.scrollTop += row.bottom - pane.bottom;
        awaitingReveal = false;
      }
      if (!observer && element.classList.contains("open")) ordered.forEach(paintThumbnail);

      const markup = selected ? actions.detail(selected.id, selected.known) :
        '<p class="dex-empty">生息地や絞り込みを変えると、ほかの魚を探せるよ。</p>';
      if (detailKey !== markup) {
        const top = reading.scrollTop, active = doc.activeElement;
        const oldDetails = [...detail.querySelectorAll("details")];
        const focusedSummary = oldDetails.findIndex(el => el.querySelector("summary") === active);
        detail.innerHTML = markup;
        detailKey = markup;
        const portrait = get("fishdexArt");
        if (selected && portrait) actions.paint(portrait, selected.id);
        if (!newSpecies) {
          [...detail.querySelectorAll("details")].forEach((el, i) => {
            el.open = !!oldDetails[i]?.open;
            if (i === focusedSummary) el.querySelector("summary").focus({preventScroll: true});
          });
        }
        if (newSpecies) positions.profile = 0;
        if (view === "profile") reading.scrollTop = newSpecies ? 0 : top;
      }
      showView(view);
    }
    for (const b of habitats) {
      b.insertAdjacentHTML("afterbegin", icons.category(b.dataset.fishdexFilter));
      b.onclick = () => { actions.setHabitat(b.dataset.fishdexFilter); actions.refresh(); };
    }
    mark.insertAdjacentHTML("afterbegin", icons.category("favorites"));
    mark.onclick = () => { if (selected?.known) { actions.mark(selected.id); actions.refresh(); } };
    book.addEventListener("click", event => {
      const button = event.target.closest("[data-fishdex-id]");
      if (!button) return;
      showView("profile");
      actions.select(button.dataset.fishdexId);
      actions.refresh();
    });
    for (const b of topics) b.onclick = () => {
      const topic = b.dataset.fishdexTopic;
      showView(topic === "shelf" ? "shelf" : "profile");
      if (topic === "profile") reading.scrollTop = 0;
      const heading = get("fishdex-" + topic);
      if (heading) reading.scrollTop += heading.getBoundingClientRect().top - reading.getBoundingClientRect().top;
      highlightTopic();
    };
    reading.addEventListener("scroll", highlightTopic, {passive: true});
    scope.onchange = search.oninput = () => actions.refresh();
    return {render};
  }
  root.ShuJournalDex = {create};
})(globalThis);
