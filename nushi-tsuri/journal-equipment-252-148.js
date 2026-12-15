// Journal views share the native inventory actions, equipment rules and save handlers.
(function (root) {
  "use strict";
  const castPages = new Map();
  let castScope = null, castObserver = null;
  const bagMoves = new Map();

  const element = (tag, className, label) => {
    const node = document.createElement(tag);
    node.className = className;
    if (label) node.textContent = label;
    return node;
  };
  function categoryArt(button, key) {
    if (button.querySelector(".journal-icon")) return;
    const html = root.ShuJournalIcons?.category(key);
    if (html) button.insertAdjacentHTML("afterbegin", html);
  }

  // Put food in the bag ahead of the recipe-book entries with zero stock.
  // Keep the source controls and their order within each ownership group.
  function sortFood(panel) {
    if (!panel) return;
    const cards = Array.from(panel.querySelectorAll(".inventory-card"));
    const stocked = cards.filter(card => {
      const action = card.querySelector("[data-use-item],[data-eat-prepared-meal]");
      const count = card.querySelector("strong")?.textContent.match(/×\s*(\d+)/);
      return action && Number(count?.[1]) > 0;
    });
    if (stocked.length) panel.prepend(...stocked);
    const mealStatus = cards.find(card => !card.querySelector("button"));
    if (mealStatus && !mealStatus.classList.contains("cooking-ready")) panel.append(mealStatus);
  }

  const quickAction = "[data-bag-care],[data-equip-hand],[data-equip-feet],[data-equip-vehicle],[data-use-item],[data-eat-prepared-meal],[data-fight-mode],[data-fishing-method],[data-pick-bait],[data-pick-hook],[data-pick-rod]";
  const trim = value => Number(Number(value).toFixed(2));
  function comparison(data, ctx) {
    if (data.pickRod) {
      const current = ctx.rod(ctx.selectedRod), target = ctx.rod(data.pickRod);
      const pair = key => trim(current[key]) === trim(target[key]) ? String(trim(target[key])) : trim(current[key]) + "→" + trim(target[key]);
      return "パワー " + pair("power") + "　強度 " + pair("strength") + "　操作性 " + pair("control");
    }
    if (data.equipFeet != null) return "歩く速さ " + (ctx.feet ? "2" : "1") + "倍 → " + (data.equipFeet ? "2" : "1") + "倍";
    if (data.equipHand != null) return "危険魚の棘　" + (ctx.hands ? "防げる" : "無防備") + " → " + (data.equipHand ? "防げる" : "無防備");
    if (data.equipVehicle != null) return data.equipVehicle ? "装備して港の桟橋から乗る" : "陸上を徒歩で移動";
    return "";
  }

  function markFavorite(row, data, ctx) {
    const options = {bait:data.pickBait, rod:data.pickRod, hook:data.pickHook, lure:data.pickLure,
      hand:data.equipHand, feet:data.equipFeet, dog:data.bagDogItem || data.bagCare};
    if (!Object.entries(options).some(([type,id]) => id && ctx.isFavorite(type,id))) return;
    const pick = row.querySelector("[data-compact-select]");
    const ribbon = element("small", "journal-bookmark", "お気に入り");
    pick.append(ribbon);
    pick.setAttribute("aria-description", "お気に入り");
  }

  function releaseBag(scope) {
    const moves = bagMoves.get(scope);
    if (!moves) return;
    for (const {native, marker, remember} of moves) {
      if (marker.parentNode) marker.replaceWith(native);
      native.removeEventListener("click",remember,true);
      native.removeAttribute("data-journal-direct");
      native.classList.remove("journal-direct");
    }
    bagMoves.delete(scope);
  }

  function decorateBag(scope, ctx) {
    releaseBag(scope);
    const moves = [];
    bagMoves.set(scope,moves);
    scope.dataset.journalDog = ctx.dogName;
    scope.classList.add("journal-ui", "journal-bag");
    for (const b of scope.querySelectorAll("[data-inventory-tab],[data-compact-group]")) {
      categoryArt(b, b.dataset.inventoryTab || b.dataset.compactGroup);
    }
    for (const row of scope.querySelectorAll(".compact-product")) {
      const original = row.querySelector(".compact-original");
      const native = original?.matches(quickAction) ? original : original?.querySelector(quickAction);
      if (original) markFavorite(row,(native || original).dataset,ctx);
      if (!native) {
        if (original?.closest("#inventoryCategory-food")) row.classList.add("journal-meal-status");
        continue;
      }
      const equipped = native.matches(".selected,[aria-pressed=true]");
      const edible = native.matches("[data-use-item],[data-eat-prepared-meal]");
      const unownedFood = edible && Number(original.querySelector("strong")?.textContent.match(/×\s*(\d+)/)?.[1]) === 0;
      const label = native.dataset.bagCare ? native.textContent : edible ? (unownedFood ? "未所持" : native.disabled ? "体力満タン" : "食べる") :
        native.disabled ? (native.dataset.hookOwned === "false" ? "未購入" : native.hasAttribute("data-pick-hook") ? "不適合" : "使用不可") : equipped ? "選択中" :
        native.matches("[data-equip-hand],[data-equip-feet],[data-equip-vehicle],[data-pick-rod]") ? "装備" : "セット";
      const pick = row.querySelector("[data-compact-select]");
      // Keep the actual bound control, including its purchase/ownership checks.
      // The marker returns it to the compact view before that view is rebuilt.
      const marker = document.createComment("journal-action");
      native.before(marker);
      pick.after(native);
      native.dataset.journalDirect = label;
      native.classList.add("journal-direct");
      const remember = () => pick.click();
      native.addEventListener("click",remember,true);
      moves.push({native,marker,remember});
      const stats = comparison(native.dataset, ctx);
      if (stats) {
        const details = row.querySelector(".compact-selection-description");
        details.after(element("span", "journal-compare", stats));
        row.classList.add("journal-compared");
      }
      row.classList.add("journal-direct-row");
    }
    if (!scope.dataset.journalListener) {
      scope.dataset.journalListener = "1";
      scope.addEventListener("click", event => {
        if (event.target.closest("[data-inventory-tab],[data-inventory-category],[data-compact-group]")) bagLocation(scope);
      });
    }
    bagLocation(scope);
  }

  function bagLocation(scope) {
    const heading = scope.querySelector(".compact-window-heading h2");
    if (!heading) return;
    const tab = scope.querySelector("[data-inventory-tab].active");
    const group = scope.querySelector(".inventory-panel.active [data-compact-group][aria-pressed=true],.inventory-panel.active [data-inventory-category][aria-pressed=true] span");
    const dogGroup = group?.closest("[data-inventory-category]")?.dataset.inventoryCategory;
    const target = ["dogTreats","dogToys"].includes(dogGroup) ? scope.dataset.journalDog : "";
    const name = [tab?.textContent.trim(), group?.textContent.trim(), target].filter(Boolean).join(" › ");
    heading.textContent = "道具袋";
    if (name) {
      const crumb = element("small","journal-bag-path",name);
      heading.append(crumb);
    }
  }

  function castSetup(scope) {
    if (!scope) return;
    scope.classList.add("journal-ui", "journal-cast");
    for (const b of scope.querySelectorAll("[data-cast-tackle]")) categoryArt(b,b.dataset.castTackle);
    for (const button of scope.querySelectorAll("#castTackleMethods button,#castFightOptions button")) {
      if (button.querySelector(".journal-icon")) continue;
      const art = button.dataset.pickLure ? root.ShuJournalIcons?.item(button.dataset.pickLure,"lure") :
        root.ShuJournalIcons?.category(button.dataset.fightMode ? "fight" : "method");
      if (art) button.insertAdjacentHTML("afterbegin",art);
    }
    if (scope !== castScope) {
      castScope = scope;
      castObserver?.disconnect();
      if (typeof ResizeObserver === "function") {
        castObserver = new ResizeObserver(() => layoutCast(scope));
        castObserver.observe(scope.querySelector(".cast-tackle-pages"));
      }
      const host = scope.querySelector(".cast-tackle-pages");
      const pager = element("nav","journal-cast-pager");
      pager.setAttribute("aria-label","仕掛け候補のページ");
      for (const [direction,label] of [[-1,"前へ"],[0,""],[1,"次へ"]]) {
        const node = element(direction ? "button" : "output", "", label);
        if (direction) {
          node.type = "button";
          node.dataset.castPageStep = direction;
          node.onclick = () => {
            const key = currentGroup(scope);
            castPages.set(key, (castPages.get(key) || 0) + direction);
            layoutCast(scope);
            const focus = node.disabled ? pager.querySelector("button:not(:disabled)") : node;
            focus?.focus({preventScroll:true});
          };
        } else node.setAttribute("aria-live","polite");
        pager.append(node);
      }
      host.append(pager);
      const details = element("details","journal-cast-help"), summary = element("summary","","仕掛けの説明");
      details.append(summary, element("p",""));
      scope.querySelector(".cast-tackle-footer").insertBefore(details,scope.querySelector("#beginCast"));
    }
    const help = scope.querySelector(".journal-cast-help");
    const page = scope.querySelector("[data-cast-tackle-page]:not([hidden])");
    if (!page || !help) return;
    const key = page.dataset.castTacklePage;
    if (help.dataset.group !== key) { help.open = false; help.dataset.group = key; }
    const texts = [...page.querySelectorAll("p,.rod-duplicates > small")].map(n=>n.textContent.trim()).filter(Boolean);
    help.hidden = !texts.length;
    help.querySelector("p").textContent = texts.join(" ");
    layoutCast(scope);
  }
  const currentGroup = scope => scope.querySelector("[data-cast-tackle-page]:not([hidden])")?.dataset.castTacklePage;
  function layoutCast(scope) {
    const host = scope.querySelector(".cast-tackle-pages"), key = currentGroup(scope);
    const section = scope.querySelector('[data-cast-tackle-page="'+key+'"]'), pager = host?.querySelector(".journal-cast-pager");
    if (!section || !pager) return;
    const controls = [...section.querySelectorAll("button")];
    const width = host.clientWidth || root.innerWidth - 40, height = host.clientHeight || root.innerHeight - 196;
    const cols = key === "fight" && width >= 460 ? 3 : Math.min(4, Math.max(1, Math.floor((width - 8) / 220)));
    const rows = Math.max(1, Math.floor((height - 6) / 48));
    const size = controls.length > rows * cols ? Math.max(1, rows - 1) * cols : rows * cols;
    const total = Math.max(1, Math.ceil(controls.length / size)), index = Math.max(0,Math.min(total - 1,castPages.get(key) || 0));
    castPages.set(key,index);
    section.style.setProperty("--cast-journal-cols",cols);
    controls.forEach((b,i) => { b.hidden = Math.floor(i/size) !== index; });
    pager.hidden = total === 1;
    pager.querySelector('[data-cast-page-step="-1"]').disabled = index === 0;
    pager.querySelector('[data-cast-page-step="1"]').disabled = index === total-1;
    pager.querySelector("output").textContent = (index+1)+" / "+total;
  }

  root.ShuJournalEquipment = Object.freeze({sortFood, decorateBag, releaseBag, bagLocation, castSetup});
})(globalThis);
