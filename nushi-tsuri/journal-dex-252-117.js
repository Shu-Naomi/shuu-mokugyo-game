/* The journal's filters and page are view state. Only a marked species is saved. */
(function (root) {
  "use strict";
  function create(element, actions) {
    const get = id => element.querySelector("#" + id);
    const book = get("book"), detail = get("fishdexDetail");
    const scope = get("fishdexScope"), search = get("fishdexSearch"), pages = get("fishdexPageSelect");
    const topicButtons = [...element.querySelectorAll("[data-fishdex-topic]")];
    const habitats = [...element.querySelectorAll("[data-fishdex-filter]")];
    const icons = root.ShuJournalIcons;
    const normalize = value => String(value).normalize("NFKC").toLowerCase()
      .replace(/[ぁ-ゖ]/g, letter => String.fromCharCode(letter.charCodeAt(0) + 96)).trim();
    let rows = [], selected = null, page = 0, perPage = 4, columns = 1, topic = "profile";
    let listKey = "", detailKey = "", currentNumber = 0, pageOptions = "";

    function measure() {
      const gap = 2;
      if (!book.clientWidth || !book.clientHeight) return;
      columns = book.clientWidth >= 435 ? 2 : 1;
      const rowCount = Math.max(1, Math.min(10, Math.floor((book.clientHeight - gap) / (44 + gap))));
      perPage = rowCount * columns;
      book.style.setProperty("--dex-columns", columns);
      book.style.setProperty("--dex-rows", rowCount);
    }
    function selectRow(row) {
      if (!row) return;
      if (topic === "shelf") topic = "profile";
      actions.select(row.id);
      actions.refresh();
    }
    function gotoPage(index) {
      const next = rows[Math.max(0, Math.min(Math.ceil(rows.length / perPage) - 1, index)) * perPage];
      selectRow(next);
    }
    function updatePager() {
      const count = Math.ceil(rows.length / perPage);
      pages.value = String(page);
      pages.title = count ? (page + 1) + " / " + count + "ページ" : "0件";
      get("fishdexPrevious").disabled = page === 0;
      get("fishdexNext").disabled = page + 1 >= count;
      pages.disabled = count < 2;
      const groups = book.children;
      for (let i = 0; i < groups.length; i++) {
        if (!groups[i].classList.contains("dex-sheet")) continue;
        const here = i === page;
        groups[i].setAttribute("aria-hidden", String(!here));
        for (const button of groups[i].children) button.tabIndex = here ? 0 : -1;
      }
      if (element.classList.contains("open")) {
        for (const node of groups[page]?.querySelectorAll("[data-dex-thumb]") || []) {
          if (!node.firstElementChild) actions.paint(node, node.dataset.dexThumb);
        }
      }
    }
    function sheetWidth() {
      return book.firstElementChild?.getBoundingClientRect().width || book.clientWidth;
    }
    function revealPage() {
      const width = sheetWidth();
      if (width && Math.abs(book.scrollLeft - page * width) > 1)
        book.scrollLeft = page * width;
    }
    function chooseTopic(value) {
      topic = value;
      const archive = topic === "shelf";
      const isKnown = !!selected?.known;
      if (!archive && !isKnown) topic = "profile";
      for (const b of topicButtons) {
        const key = b.dataset.fishdexTopic;
        b.disabled = (key === "tackle" || key === "catches") && !isKnown;
        b.setAttribute("aria-pressed", String(key === topic));
      }
      detail.hidden = archive;
      get("fishdexArchive").hidden = !archive;
      for (const part of detail.querySelectorAll("[data-dex-sections]"))
        part.hidden = !part.dataset.dexSections.split(" ").includes(topic);
      const mark = get("fishdexFavorite");
      mark.hidden = !isKnown || archive;
      if (isKnown) {
        mark.setAttribute("aria-pressed", String(selected.marked));
        mark.querySelector(".dex-mark-text").textContent = selected.marked ? "登録済み" : "お気に入り";
        mark.setAttribute("aria-label", selected.name + (selected.marked ? "をお気に入りから外す" : "をお気に入りに登録"));
      }
      element.dataset.dexTopic = topic;
    }
    const rowNo = row => String(row.number).padStart(3, "0");
    function entry(row) {
      const text = row.known ? row.name : "？？？？";
      const thumb = row.known
        ? '<span class="dex-thumb" data-dex-thumb="' + row.id + '" aria-hidden="true"></span>'
        : '<span class="dex-unknown" aria-hidden="true">' + icons.category("unknown") + '</span>';
      const crowns = row.crowns;
      const badge = row.marked ? icons.category("favorites") : "";
      return '<button type="button" class="fishdex-entry ' + (row.known ? "known" : "unknown") +
        '" data-fishdex-id="' + row.id + '">' + thumb +
        '<span class="dex-row-copy"><small>' + rowNo(row) + '</small><b class="fishdex-entry-name">' + text + '</b></span>' +
        '<span class="fishdex-entry-meta">' + badge + (row.known ? row.count + '匹' : '未発見') +
        (crowns ? '<i class="fishdex-mini-crown earned" aria-label="金冠' + crowns + '個">' + actions.crown() + crowns + '</i>' : '') +
        '</span></button>';
    }
    function render(catalog, habitat, selectedId) {
      measure();
      const query = normalize(search.value), selection = scope.value;
      rows = catalog.filter(row =>
        (habitat === "all" || row.habitats.includes(habitat)) &&
        (selection === "known" ? row.known : selection === "unknown" ? !row.known : selection === "favorites" ? row.marked : true) &&
        (!query || rowNo(row).includes(query) || (row.known && normalize(row.name).includes(query)))
      ).sort((a, b) => a.number - b.number);
      selected = rows.find(row => row.id === selectedId) || rows.find(row => row.known) || rows[0];
      if (selected) actions.select(selected.id);
      page = selected ? Math.floor(rows.indexOf(selected) / perPage) : 0;
      const key = [perPage, ...rows.map(row => row.id + "/" + row.count + "/" + row.crowns + "/" + Number(row.marked))].join(",");
      if (key !== listKey) {
        const sheets = [], options = [];
        for (let offset = 0; offset < rows.length; offset += perPage) {
          const group = rows.slice(offset, offset + perPage), n = sheets.length;
          sheets.push('<div class="dex-sheet">' + group.map(entry).join("") + '</div>');
          const range = rowNo(group[0]) + "–" + rowNo(group[group.length - 1]);
          options.push('<option value="' + n + '">' + range + '</option>');
        }
        const markup = options.join("") || '<option value="0">0件</option>';
        if (pageOptions !== markup) { pages.innerHTML = markup; pageOptions = markup; }
        book.innerHTML = sheets.join("") || '<p class="dex-empty">該当する魚はいないよ。</p>';
        listKey = key;
      }
      for (const b of habitats) {
        const active = b.dataset.fishdexFilter === habitat;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      }
      for (const b of book.querySelectorAll("[data-fishdex-id]")) {
        const matches = b.dataset.fishdexId === selected?.id;
        b.classList.toggle("selected", matches);
        b.setAttribute("aria-pressed", String(matches));
      }
      revealPage();
      updatePager();
      const nextDetail = selected ? actions.detail(selected.id, selected.known) :
        '<p class="dex-empty">生息地や絞り込みを変えると、ほかの魚を探せるよ。</p>';
      if (detailKey !== nextDetail) {
        detail.innerHTML = nextDetail;
        detailKey = nextDetail;
        const portrait = get("fishdexArt");
        if (selected && portrait) actions.paint(portrait, selected.id);
        get("fishdexReading").scrollTop = 0;
      }
      if (currentNumber !== selected?.number && topic === "shelf" && selected) topic = "profile";
      currentNumber = selected?.number;
      chooseTopic(topic);
    }
    habitats.forEach(b => {
      b.insertAdjacentHTML("afterbegin", icons.category(b.dataset.fishdexFilter));
      b.onclick = () => { actions.setHabitat(b.dataset.fishdexFilter); actions.refresh(); };
    });
    const mark = get("fishdexFavorite");
    mark.insertAdjacentHTML("afterbegin", icons.category("favorites"));
    mark.onclick = () => { if (selected?.known) { actions.mark(selected.id); actions.refresh(); } };
    book.addEventListener("click", event => {
      const button = event.target.closest("[data-fishdex-id]");
      if (button) selectRow(rows.find(row => row.id === button.dataset.fishdexId));
    });
    book.addEventListener("scroll", () => {
      const width = sheetWidth();
      if (!width || !rows.length) return;
      const visible = Math.max(0, Math.min(Math.ceil(rows.length / perPage) - 1, Math.round(book.scrollLeft / width)));
      if (visible !== page) { page = visible; updatePager(); }
      // Commit the first entry only when the native swipe reaches its snap point.
      if (Math.abs(book.scrollLeft - visible * width) <= 1 && Math.floor(rows.indexOf(selected) / perPage) !== visible)
        gotoPage(visible);
    }, {passive: true});
    topicButtons.forEach(b => { b.onclick = () => { chooseTopic(b.dataset.fishdexTopic); get("fishdexReading").scrollTop = 0; }; });
    get("fishdexPrevious").onclick = () => gotoPage(page - 1);
    get("fishdexNext").onclick = () => gotoPage(page + 1);
    pages.onchange = () => gotoPage(Number(pages.value));
    scope.onchange = search.oninput = () => actions.refresh();
    if (root.ResizeObserver) new root.ResizeObserver(() => {
      if (!element.classList.contains("open")) return;
      const old = perPage;
      measure();
      if (old !== perPage) actions.refresh();
      else revealPage();
    }).observe(book);
    return {render};
  }
  root.ShuJournalDex = {create};
})(globalThis);
