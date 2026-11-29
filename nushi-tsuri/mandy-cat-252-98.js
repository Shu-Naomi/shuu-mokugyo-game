/* The veranda cat shares the kitchen's actual stock of sea bream fillets. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ShuMandyCat = api;
})(globalThis, function () {
  "use strict";
  const fillet = { storage: "cookingIngredients", id: "madaiFillet", amount: 1 };
  const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;

  function conversation(state, fish, period) {
    const known = fish.filter(f => count(state.caught?.[f.id]));
    let recent = null, latest = -1;
    for (const f of known) {
      const minutes = state.fishCatchRecords?.[f.id]?.last?.gameMinutes;
      if (Number.isSafeInteger(minutes) && minutes > latest) {
        recent = f;
        latest = minutes;
      }
    }
    const lines = [];
    const gifts = count(state.mandyCat?.gifts);
    if (gifts) lines.push(gifts === 1
      ? "このあいだのマダイ？　皿なら舐めて返したよ。洗う手間が省けただろ。"
      : "君の足音、覚えたよ。マダイを運んでくる足音だ。今日は手ぶらでも座っていい。");
    if (recent?.id === "madai") {
      lines.push("ほう、マダイを釣ったのか。そこ、日が当たるからね。切り身は僕の前の日陰に置くといい。");
    } else if (recent?.id === "zarigani" || recent?.id === "tenagaebi") {
      lines.push(`その${recent.name}、挨拶のたびにハサミを出すのかい。僕はここから会釈しておくよ。`);
    } else if (recent) {
      lines.push(`${recent.name}を釣ったって？　大きさは帳面で読むよ。君、話すたびに両手の幅が広がるから。`);
    } else if (known.length) {
      // Old catches may have no timestamp. Their names are still in the book.
      lines.push(`帳面に${known[0].name}ってあるね。ちゃんと釣りもしてたのか。てっきり水面を眺める趣味かと。`);
    } else {
      lines.push("まだ釣果の欄が真っ白だね。まあ、魚にも君を選ぶ権利はあるからね。");
    }
    lines.push("そこ、半分空けといたよ。君が座れば、縁側のきしむ板がどれか分かる。");
    if (period === "evening") {
      lines.push(count(state.caught?.hoshikagami)
        ? "ああ、あの星は星鏡っていうのか。君のウキも、ずいぶん泳ぎが上達したね。"
        : "昨日の夜、葦の沼で星がひとつ泳いでたよ。……君のウキより上手にね。");
    }
    return lines;
  }

  function giveFillet({state, consume, save}) {
    const stock = count(state.cookingIngredients?.madaiFillet);
    if (!stock || !consume(fillet, state)) return "empty";
    const previous = state.mandyCat;
    const hadMemory = Object.hasOwn(state, "mandyCat");
    state.mandyCat = {gifts: Math.min(Number.MAX_SAFE_INTEGER, count(previous?.gifts) + 1)};
    if (save()) return "given";
    state.cookingIngredients.madaiFillet = stock;
    if (hadMemory) state.mandyCat = previous;
    else delete state.mandyCat;
    return "unsaved";
  }

  function create(ctx) {
    const {state, parent} = ctx;
    const panel = parent.ownerDocument.createElement("section");
    panel.id = "mandyTalk";
    panel.className = "modal tournament-talk-modal";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "mandyName");
    panel.setAttribute("aria-describedby", "mandyLine");
    panel.innerHTML = `
      <div class="tournament-talk-face mandy-face" aria-hidden="true"></div>
      <div class="tournament-talk-message">
        <header class="tournament-talk-heading"><h2 id="mandyName">マンディ</h2></header>
        <p id="mandyLine" aria-live="polite"></p>
        <footer class="tournament-talk-actions">
          <button type="button" id="mandyMore">もう少し話す</button>
          <button type="button" id="mandyGift"></button>
          <button type="button" id="mandyConfirm" hidden>1切れ渡す</button>
          <button type="button" id="mandyCancel" class="tournament-secondary" hidden>やめる</button>
          <button type="button" id="mandyClose" class="tournament-secondary">会話を終える</button>
        </footer>
      </div>`;
    parent.append(panel);
    const el = id => panel.querySelector("#" + id);
    const line = el("mandyLine"), more = el("mandyMore"), gift = el("mandyGift");
    const confirm = el("mandyConfirm"), cancel = el("mandyCancel"), close = el("mandyClose");
    let lines = [], page = 0, confirming = false, returnLine = "";
    let lastEveningVisit = null;
    function display(text, ask = false) {
      confirming = ask;
      const stock = count(state.cookingIngredients?.madaiFillet);
      line.textContent = text;
      gift.textContent = `マダイの切り身を贈る（所持${stock}）`;
      gift.disabled = !stock;
      more.hidden = gift.hidden = close.hidden = ask;
      confirm.hidden = cancel.hidden = !ask;
    }
    const active = () => panel.classList.contains("open");
    more.onclick = () => {
      if (!active() || confirming) return;
      page = (page + 1) % lines.length;
      display(lines[page]);
    };
    gift.onclick = () => {
      if (!active() || confirming || gift.disabled) return;
      const stock = count(state.cookingIngredients?.madaiFillet);
      if (!stock) { display(line.textContent); return; }
      returnLine = line.textContent;
      display(`マダイの切り身を1切れ、マンディに渡す？（所持 ${stock} → ${stock - 1}）`, true);
      cancel.focus({preventScroll:true});
    };
    cancel.onclick = () => {
      if (!active() || !confirming) return;
      display(returnLine);
      gift.focus({preventScroll:true});
    };
    confirm.onclick = () => {
      if (!active() || !confirming) return;
      confirming = false;
      const result = giveFillet(ctx);
      lines = conversation(state, ctx.fish, ctx.clock().period);
      page = -1;
      display(result === "given" ? "……いい切り身だ。次にこの縁側で昼寝するときは、君の席も取っておくよ。"
        : result === "empty" ? "袋にマダイの切り身がないね。まさか僕に匂いを味わえと？"
        : "贈り物を保存できなかった。切り身は袋に戻したよ。");
      more.focus({preventScroll:true});
    };
    close.onclick = () => ctx.close();
    panel.onkeydown = event => {
      const target = event.target;
      if (["z", "a", "A"].includes(event.key) && target.tagName === "BUTTON") {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) target.click();
      } else if (event.key === "Tab") {
        const available = [...panel.querySelectorAll("button:not([hidden]):enabled")];
        const first = available[0], last = available[available.length - 1];
        if (event.shiftKey && target === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && target === last) { event.preventDefault(); first.focus(); }
      }
    };
    return {open() {
      if (parent.ownerDocument.querySelector(".modal.open")) return;
      ctx.releaseHeldInputs();
      const clock = ctx.clock();
      lines = conversation(state, ctx.fish, clock.period);
      page = 0;
      if (clock.period === "evening" && clock.dayIndex !== lastEveningVisit) {
        page = lines.length - 1;
        lastEveningVisit = clock.dayIndex;
      }
      display(lines[page]);
      ctx.open(panel.id);
      more.focus({preventScroll:true});
    }};
  }
  return {create, conversation, giveFillet};
});
