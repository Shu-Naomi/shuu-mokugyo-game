/* Cosmetic acknowledgements. The caller owns fishing proceeds, saves and
   specimen identity. The only mutable game input here is the tank's transient
   pose array, shared by the painter, tap targets and feeding animation. */
(function (root) {
  "use strict";
  const doc = root.document;
  const pending = new Set();
  let discoveries = 0, observer = null, badge = null, tick = 0;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const smooth = n => { n = clamp(n, 0, 1); return n*n*(3-2*n); };
  const level = () => doc.hidden || typeof shuFxLevel !== "function" ? 0 : shuFxLevel();
  const reduced = root.matchMedia?.("(prefers-reduced-motion: reduce)");

  function tones(enabled, notes, delay = 0) {
    if (!enabled || typeof gameAudio === "undefined" || !gameAudio.unlocked) return;
    notes.forEach((frequency,i) => root.scheduleAudioTone?.({
      frequency, type: "triangle", start: delay+i*.067, attack:.008,
      duration: i === notes.length-1 ? .20 : .10, volume: .044, release:.07
    }));
  }
  function removeBadge() {
    if (tick) root.cancelAnimationFrame(tick);
    tick = 0;
    badge?.remove();
    badge = null;
  }
  function clear() {
    removeBadge();
    observer?.disconnect();
    pending.clear();
    discoveries = 0;
  }
  doc.addEventListener("visibilitychange", () => { if (doc.hidden) removeBadge(); });
  // Even a fast tap to continue or to change panels immediately clears the label.
  doc.addEventListener("pointerdown", removeBadge, {capture:true,passive:true});
  doc.addEventListener("keydown", removeBadge, true);

  function accent(el, gold) {
    const hue = gold ? "#ffe38c" : "#8ef4eb";
    el?.animate?.([{ boxShadow:"inset 0 0 0 2px "+hue, color:hue },
      { boxShadow:"inset 0 0 0 1px transparent" }], {duration:470});
  }

  // Anchor the reward just below the HUD or shop wallet. Never roll the
  // real money field back to an intermediate value, even for one frame.
  function flash(target, label, amount, intensity) {
    removeBadge();
    if (!target || !target.animate) return;
    const box = target.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const full = level() === 2 && !reduced?.matches;
    const gold = amount > 0 || intensity >= 4;
    accent(target, gold);
    const width = 162;
    const x = clamp((box.left+box.right-width)/2, 2, root.innerWidth-width-2);
    const y = clamp(box.bottom+3, 3, root.innerHeight-34);
    const line = doc.createElement("div");
    badge = line;
    line.className = "town-reward";
    line.setAttribute("aria-hidden","true");
    line.style.cssText = "position:fixed;z-index:900;pointer-events:none;display:flex;justify-content:center;"+
      "user-select:none;font:bold 14px/24px system-ui,sans-serif;font-variant-numeric:tabular-nums;"+
      "left:"+x+"px;top:"+y+"px;width:"+width+"px;color:"+(gold?"#ffe293":"#a4fbf0");
    const text = doc.createElement("div");
    text.style.cssText = "white-space:nowrap;background:#0b2638f7;box-shadow:0 2px #03121cb3;"+
      "padding:0 10px;border:1px solid currentColor;border-radius:4px";
    const price = value => "＋"+value.toLocaleString("ja-JP")+"円";
    text.textContent = amount ? price(amount) : label;
    line.append(text);
    (doc.getElementById("game") || doc.body).append(line);
    const duration = full ? 940 : 580;
    const anim = line.animate([{opacity:1,transform:full?"translateY(5px)":"none"},
      {opacity:1,transform:"none",offset:.17},{opacity:1,offset:.79},{opacity:0}], duration);
    anim.onfinish = () => { if (line === badge) removeBadge(); };
    if (!full) return;
    if (amount) {
      const start = root.performance.now();
      const count = now => {
        const u = smooth((now-start)/300);
        text.textContent = price(Math.max(1,Math.round(amount*u)));
        tick = u < 1 ? root.requestAnimationFrame(count) : 0;
      };
      count(start);
    }
    // Pixel-cut coins fly into the purse; etched points of light fan out
    // on either side of the rod name. Keep the middle free of particles.
    const particles = 2+intensity;
    const edge = Math.ceil(text.offsetWidth/2)+9;
    for (let i=0;i<particles;i++) {
      const dot=doc.createElement("i");
      const side = i%2 ? 1 : -1, dist = side*(edge+(i%3)*6);
      dot.style.cssText = "position:absolute;top:9px;left:calc(50% - 4px);"+
        (amount
          ? "width:9px;height:11px;background:linear-gradient(90deg,#dc8627 22%,#fffaba 22% 44%,#ffcf44 44% 78%,#c47618 78%);"+
            "clip-path:polygon(22% 0,78% 0,78% 18%,100% 18%,100% 82%,78% 82%,78% 100%,22% 100%,22% 82%,0 82%,0 18%,22% 18%)"
          : "width:3px;height:3px;background:white;box-shadow:0 -3px,0 3px,-3px 0,3px 0,0 -6px,0 6px");
      line.append(dot);
      const a = amount ? dist : side*edge, b = amount ? dist*.6 : side*(edge+14);
      dot.animate([
        {opacity:0, transform:"translate("+a+"px,10px) scaleX(.35)"},
        {opacity:1, transform:"translate("+dist+"px,0) scaleX(1)",offset:.30},
        {opacity:1, transform:"translate("+b+"px,-12px) scaleX(.4)",offset:.62},
        {opacity:0, transform:"translate("+(amount?0:b)+"px,-28px)"}],
        {duration:420,fill:"both",delay:i*50});
    }
  }

  function credit(amount,sound) {
    if (!level() || !Number.isSafeInteger(amount) || amount<=0) return;
    const wallet = doc.querySelector(".modal.open .pet-money, #inventory.open .compact-wallet") ||
      doc.getElementById("money");
    flash(wallet, "", amount, amount>=10000 ? 4 : amount>=1000 ? 3 : 1);
    tones(sound,level()===2 ? [1175,1568] : [1175], .16);
  }
  function rod(action,rank,sound,salePrice) {
    if (!level()) return;
    if (action === "sell") return credit(salePrice,sound);
    if (action !== "upgrade" || !Number.isInteger(rank) || rank < 1 || rank > 5) return;
    const item = doc.querySelector('.modal.open [data-pick-rod="starGazer"]');
    if (item) accent(item,rank>=4);
    flash(doc.getElementById("rod") || doc.getElementById("money"),"星見の竿　＋"+rank,0,rank);
    tones(sound,[523,659,784,988,1047,1319].slice(0,level()===2 ? rank+1 : 2));
  }
  function caught(amount,firstId,sound) {
    if (!level()) return;
    if (firstId && !pending.has(firstId)) {
      pending.add(firstId);
      discoveries++;
    }
    const special=doc.querySelector("#catchCard.special-giant, #catchCard.special-nushi");
    credit(amount,sound && !special);
  }
  function reveal(button) {
    if (!level() || !pending.delete(button.dataset.fishdexId)) return;
    accent(button,true);
    if (level()===2 && !reduced?.matches) {
      button.querySelector("[data-dex-thumb]")?.animate?.([
        {opacity:.2,transform:"scale(.7)"},{opacity:1,transform:"scale(1.1)",offset:.6},{transform:"scale(1)"}
      ],{duration:420});
    }
  }
  function journal(rows,sound) {
    const panel = doc.getElementById("record");
    if (!pending.size || !level() || !panel?.classList.contains("open")) return;
    const count = panel.querySelector("#fishdexDiscovered"), book = panel.querySelector("#book");
    if (discoveries && count) {
      const complete = rows.length>0 && rows.every(row=>row.known);
      flash(count,complete?"魚図鑑　完成！":"図鑑に "+discoveries+" 種登録",0,complete ? 5 : 2);
      tones(sound,complete && level()===2 ? [523,659,784,1047,1319] : [659,988]);
      discoveries = 0;
    }
    if (!book) return;
    // Preserve the player's search, selection and scroll position. If the
    // discovery was filtered out, light its row when it finally comes into view.
    if (!observer && root.IntersectionObserver) {
      observer = new root.IntersectionObserver(entries=>{
        for (const e of entries) {
          if (!e.isIntersecting || !panel.classList.contains("open") || !book.contains(e.target)) continue;
          observer.unobserve(e.target);
          reveal(e.target);
        }
      },{root:book});
    }
    for (const button of book.querySelectorAll(".known[data-fishdex-id]")) {
      if (!pending.has(button.dataset.fishdexId)) continue;
      if (observer) observer.observe(button);
      else reveal(button);
    }
  }

  // Rare tankmates echo one another's shallow dive, then coast back to
  // their own lanes. Preserve yaw, x, tail phase and existing separation.
  function school(group,poses,box,elapsed,feeding) {
    if (poses.length<2 || !box.height || !level() || reduced?.matches) return;
    const rare=[];
    for (let i=0;i<group.length;i++) {
      const fish=group[i];
      if (root.ShuAquariumMutations?.mutationForm(fish) || root.ShuRegional?.legendary(fish.species)) rare.push(i);
    }
    if (rare.length<2) return;
    const h=box.height;
    // The feeding move starts from the previously rendered (adjusted) pose.
    const weight=(level()===2 ? 1 : .48)*(feeding ? smooth((elapsed-feeding.at-2.5)/1.2) : 1);
    if (!weight) return;
    for (let i=0;i+1<rare.length;i+=2) {
      const a=poses[rare[i]],b=poses[rare[i+1]];
      const phase=(elapsed+i*2.8)%15;
      if (phase>6.5) continue;
      const dive = t => Math.sin(Math.PI*clamp(t/5.7,0,1))**2;
      const da=dive(phase), db=dive(phase-.55);
      const room = Math.max(0,Math.min(h*.78-a.y-a.height/2,h*.78-b.y-b.height/2));
      const rise = Math.max(0,Math.min(a.y-a.height/2-h*.08,b.y-b.height/2-h*.08));
      const down=smooth((room/h-.035)/.083);
      const close=smooth(1-Math.abs(a.x-b.x)/((a.width+b.width)*.75));
      const movement=weight*(down*Math.min(room,h*.09)-(1-down)*Math.min(rise,h*.069));
      a.y+=movement*da;
      b.y+=movement*(db+(da-db)*close);
    }
  }

  root.ShuTownRewards=Object.freeze({credit,rod,caught,journal,school,clear});
})(globalThis);
