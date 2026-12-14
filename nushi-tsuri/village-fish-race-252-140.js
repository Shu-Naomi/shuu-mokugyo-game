/* Dan's short automatic race. Distance is in course units, time in seconds. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ShuVillageFishRace = api;
})(typeof globalThis === "undefined" ? this : globalThis, function () {
  "use strict";

  const GATE_IN = 40, GATE_OUT = 50, LAST_STRAIGHT = 75, FINISH = 100;
  const STEP = 1 / 60, SPURT_SECONDS = 2.35;
  const START_SECONDS = 1.8, BOARD_RISE_SECONDS = .30;
  const laneCenters = [50, 100 / 6, 500 / 6];
  const courses = { gate:"水草の門", mill:"水車の分かれ道" };
  const routes = { wheel:"水車側（近道）", bank:"岸側（遠回り）" };
  const FORK = 23, MERGE = 72, JET_START = 42, JET_END = 54;
  const WHEEL_PERIOD = 4.6, FIRST_SURGE = BOARD_RISE_SECONDS + 1.95, SURGE_SECONDS = 1.5, WARN_SECONDS = .85;

  // The wheel begins from the same spoke on every start, including retries.
  function millFlow(time) {
    const phase = (time - FIRST_SURGE + WHEEL_PERIOD) % WHEEL_PERIOD;
    if (phase < SURGE_SECONDS) return "surge";
    return phase >= WHEEL_PERIOD - WARN_SECONDS ? "warning" : "calm";
  }
  // First straight, gate exit, home straight. Every entrant starts on the same line.
  const pace = {
    launch:   {opening:7.04, exit:6.90, home:6.72, earlyBoost:4.25, lateBoost:1.50},
    finish:   {opening:7.00, exit:7.36, home:7.60, earlyBoost:1.40, lateBoost:4.25},
    sprinter: {opening:7.27, exit:6.85, home:6.60, earlyBoost:1.65, lateBoost:1.65},
    closer:   {opening:6.77, exit:7.48, home:8.10, earlyBoost:3.05, lateBoost:3.05},
    millFront:{opening:7.40, exit:6.85, home:6.02, earlyBoost:1.65, lateBoost:1.65},
    millLate: {opening:7.05, exit:7.48, home:7.90, earlyBoost:3.05, lateBoost:3.05},
  };
  const rentals = [
    {uid:"rental-funa", species:"funa", name:"フナ", style:"launch"},
    {uid:"rental-ayu", species:"ayu", name:"アユ", style:"finish"},
  ].map(f => ({...f, rental:true, generation:null, generationLabel:"レンタル"}));
  const rivals = [
    {species:"oikawa", name:"はやて", role:"front"},
    {species:"ugui", name:"しぶき", role:"late"},
  ];

  function lessonLevel(value) {
    return Number.isInteger(value) ? Math.max(0, Math.min(5, value)) : 0;
  }
  function createRace(style = "launch", care = 0, options = {}) {
    const course = options.course === "mill" ? "mill" : "gate";
    const kinds = [style === "finish" ? "finish" : "launch",
      course === "mill" ? "millFront" : "sprinter", course === "mill" ? "millLate" : "closer"];
    const route = options.route === "bank" ? "bank" : "wheel";
    const training = Number.isInteger(options.training) ? Math.max(-2, Math.min(2, options.training)) : 0;
    const lesson = options.lesson || {};
    return {course, clock:0, countdown:START_SECONDS, gateLift:0, elapsed:0, carry:0, passages:0, finished:false,
      runners:kinds.map((kind, index) => ({
        index, kind, x:0, kickAt:null, perfect:false, spurtAt:null, spurtX:null, spurtDuration:SPURT_SECONDS,
        training:index === 0 ? training : 0, spurtForce:1,
        paceLevel:index === 0 ? lessonLevel(lesson.pace) : 0,
        obstacleLevel:index === 0 ? lessonLevel(lesson.obstacle) : 0,
        dashLevel:index === 0 ? lessonLevel(lesson.dash) : 0,
        route:index === 0 ? route : index === 1 ? "wheel" : "bank", mergeTime:null,
        gateOrder:0, gateArrival:null, finishTime:null,
        care:index === 0 ? Math.min(.14, Math.max(0, Number(care) || 0)) : 0,
      }))};
  }
  function startSpurt(fish, time) {
    fish.spurtAt = time;
    fish.spurtX = fish.x;
    if (fish.x < GATE_OUT) fish.spurtForce = 1 - fish.training * .19;
    else fish.spurtDuration = SPURT_SECONDS + fish.training * .43;
    fish.spurtForce *= 1 + fish.dashLevel * .055;
  }
  function spurt(race) {
    const player = race.runners[0];
    if (race.gateLift < 1 || player.finishTime !== null || player.spurtAt !== null) return false;
    startSpurt(player, race.elapsed);
    return true;
  }
  function spurtStroke(fish, time) {
    if (fish.spurtAt === null) return 0;
    const age = time - fish.spurtAt;
    return Math.max(0, Math.min(1, (age + .1) / .24, (fish.spurtDuration - age) / .4));
  }
  // Optional second input, separately latched. Only the last stretch changes.
  const KICK_OPEN=72, GOLD_IN=81, GOLD_OUT=87;
  function kick(race) {
    const fish=race.runners[0];
    if(fish.spurtAt===null || fish.kickAt!=null || fish.finishTime!==null ||
      fish.x<KICK_OPEN || race.elapsed-fish.spurtAt<.4) return false;
    fish.kickAt=race.elapsed;
    fish.kickX=fish.x;
    fish.perfect=fish.x>=GOLD_IN && fish.x<=GOLD_OUT;
    return true;
  }
  function velocity(fish, time) {
    const profile = pace[fish.kind];
    const base = fish.x < GATE_OUT ? profile.opening : fish.x < LAST_STRAIGHT ? profile.exit : profile.home;
    const boost = fish.x < GATE_OUT ? profile.earlyBoost : profile.lateBoost;
    const age=fish.kickAt===null ? -1 : time-fish.kickAt;
    const extra=age>=0 && age<1.15 ? (fish.perfect?4.4:1.7)*Math.sin(Math.PI*age/1.15) : 0;
    return base + extra + fish.care + fish.paceLevel * .065 + boost * fish.spurtForce * spurtStroke(fish, time);
  }
  function finishStep(race, fish, next, speed) {
    if (next >= FINISH) {
      fish.finishTime = race.elapsed + (FINISH - fish.x) / speed;
      next = FINISH;
    }
    fish.x = next;
  }
  function millStep(race) {
    const surging = millFlow(race.elapsed) === "surge";
    for (const fish of race.runners) {
      if (fish.finishTime !== null) continue;
      let speed = velocity(fish, race.elapsed);
      if (fish.x >= FORK && fish.x < MERGE) {
        speed *= fish.route === "wheel" ? 1.09 : .91;
        speed += fish.obstacleLevel * .055;
      }
      let next = fish.x + speed * STEP;
      if (surging && fish.route === "wheel" && fish.x < JET_END && next >= JET_START) {
        // Water pushes swimmers back toward the lip, then holds them there.
        const entry = Math.max(JET_START, fish.x);
        const inJet = STEP - (entry - fish.x) / speed;
        const current = 14 - fish.obstacleLevel * .55;
        next = Math.max(JET_START, entry + (speed - current) * inJet);
      }
      if (fish.mergeTime === null && next >= MERGE) {
        fish.mergeTime = race.elapsed + (MERGE - fish.x) / speed;
      }
      finishStep(race, fish, next, speed);
    }
  }
  function gateStep(race) {
    // Each lane has its own weed opening. Rank crossings by their exact time
    // inside the tick, even if multiple noses reach their gates together.
    const arrivals = [];
    for (const fish of race.runners) {
      if (fish.finishTime !== null) continue;
      let speed = velocity(fish, race.elapsed);
      if (fish.x >= GATE_IN && fish.x < GATE_OUT) {
        // A well-timed push carries the fish through the drag of the fronds.
        speed *= .72 + .035 * fish.obstacleLevel + .17 * spurtStroke(fish, race.elapsed);
      }
      const next = fish.x + speed * STEP;
      if (fish.gateArrival === null && next >= GATE_IN) {
        fish.gateArrival = race.elapsed + (GATE_IN - fish.x) / speed;
        arrivals.push(fish);
      }
      finishStep(race, fish, next, speed);
    }
    arrivals.sort((a, b) => a.gateArrival - b.gateArrival || a.index - b.index);
    for (const fish of arrivals) fish.gateOrder = ++race.passages;
  }
  function tick(race) {
    race.clock += STEP;
    if (race.countdown > 0) {
      race.countdown = race.countdown - STEP < 1e-8 ? 0 : race.countdown - STEP;
      return;
    }
    // The signal starts the official clock and lifts the board in front of all
    // three noses. Release all swimmers on the same tick once it clears them.
    if (race.gateLift < 1) {
      race.elapsed += STEP;
      race.gateLift = race.elapsed + 1e-9 >= BOARD_RISE_SECONDS ? 1 : race.elapsed / BOARD_RISE_SECONDS;
      return;
    }
    const [, front, late] = race.runners;
    if (front.spurtAt === null && front.x >= 30) startSpurt(front, race.elapsed);
    if (late.spurtAt === null && late.x >= 76) startSpurt(late, race.elapsed);
    if (race.course === "mill") millStep(race);
    else gateStep(race);
    race.elapsed += STEP;
    race.finished = race.runners.every(fish => fish.finishTime !== null);
  }
  function advance(race, seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0 || race.finished) return;
    race.carry += seconds;
    while (race.carry + 1e-9 >= STEP && !race.finished) {
      race.carry -= STEP;
      tick(race);
    }
  }
  function finishOrder(race) {
    return [...race.runners].sort((a,b) => (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity) || a.index - b.index);
  }
  function smoothPassage(x, approach, inside, outside, clear) {
    const fraction = Math.max(0, Math.min(1, (x - approach) / (inside - approach), (clear - x) / (clear - outside)));
    return fraction * fraction * (3 - 2 * fraction);
  }
  function millLane(index, x, route) {
    // Lead the turn with the nose so the tail clears each tapered end of the island.
    return laneCenters[index] + (route === "wheel" ? -8 : 10) * smoothPassage(x, FORK - 4, 34, 61, MERGE);
  }
  function laneY(index, x) {
    return laneCenters[index] - 2.8 * smoothPassage(x, 30, GATE_IN, GATE_OUT, 62);
  }

  function open(host, ctx) {
    const doc = host.ownerDocument, win = doc.defaultView;
    let phase = "entry", race = null, runId = null, current = null, disposed = false;
    let raf = 0, lastFrame = null, lastPaint = -Infinity, lastArt = -Infinity, blurred = false;
    let printed = null, previousMessage = "", views = [];
    let entrants, byUid, selectedUid, course = "gate", route = "wheel";
    let place, timer, meter, flash, lastRank, flashUntil, ready, lastPush, lastRun;
    const deskButton = doc.getElementById("danRaceDesk"), title = doc.getElementById("villageFishTitle");
    const root = doc.createElement("div");
    root.className = "dan-race";
    host.replaceChildren(root);

    function el(tag, className, text) {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }
    function button(id, label, handler) {
      const node = el("button", "", label);
      node.type = "button";
      node.id = id;
      node.addEventListener("click", handler);
      return node;
    }
    function labelFish(fish) {
      const species = fish.speciesName || ctx.fishName(fish.species);
      return fish.name && fish.name !== species ? fish.name + "（" + species + "）" : species;
    }
    function fishStyle(fish) {
      if (fish.style) return fish.style;
      const gait = win.ShuAquariumLife.gait(fish.species);
      return gait.speed >= 1 ? "finish" : "launch";
    }
    function careBonus(fish) {
      return Math.min(.14, Math.max(0, (fish.specimen?.careDays || 0) * .004 + ((fish.specimen?.stars || 1) - 1) * .014));
    }
    function formArt(node, fish, frame) {
      ctx.drawFish(node, fish.species, frame, fish.specimen || null);
      const runner = node.parentElement;
      if (!runner?.classList.contains("dan-race-runner")) return;
      const artId = node.querySelector("canvas")?.dataset.artVariant || fish.species;
      if (runner.dataset.artSpecies === artId) return;
      const lip = win.ShuFishArt?.species[fish.species] ? win.ShuFishArt.pose(artId, 8, 0).target : [.9, .6];
      runner.style.setProperty("--nose-x", (-100 * lip[0]) + "%");
      runner.style.setProperty("--nose-y", (-100 * lip[1]) + "%");
      runner.dataset.artSpecies = artId;
    }

    const timeText = cs => (cs / 100).toFixed(2) + "秒";
    let status, cueButton, selection, track, startSignal;
    const trackX = progress => 7 + .87 * progress;
    function buildCourse(fish) {
      const mill = course === "mill";
      track = el("div", "dan-race-course");
      track.dataset.danCourse = course;
      track.setAttribute("role", "img");
      track.setAttribute("aria-label", mill
        ? "水車の分かれ道。3匹が別々のレーンを直進。各レーンの小島は、水車側と岸側から回り込める。"
        : "水草の門。3匹が別々のレーンを直進。各レーン中央の水草を抜け、右のゴールを目指す。");
      const mark = (name, text) => el("span", "dan-race-" + name, text);
      for (const [row, i] of [1, 0, 2].entries()) {
        const lane = mark("lane");
        lane.dataset.lane = i ? rivals[i - 1].role : "player";
        lane.setAttribute("aria-hidden", "true");
        lane.style.top = (row * 100 / 3) + "%";
        if (mill) lane.append(mark("island"), mark("flow"), mark("wheel"));
        else lane.append(mark("gate"));
        const frame = mark("start-gate");
        frame.append(mark("board"));
        lane.append(frame);
        track.append(lane);
      }
      startSignal = mark("start-signal");
      startSignal.setAttribute("aria-hidden", "true");
      track.append(mark("finish"), startSignal);
      if (race) track.append(mark("course-name", courses[course]));
      views = [fish, ...rivals].map((identity, i) => {
        const runner = el("div", "dan-race-runner");
        runner.dataset.racer = i ? identity.role : "player";
        const art = mark("fish");
        const tag = mark("tag", i ? identity.name : "自分");
        runner.append(art, tag);
        track.append(runner);
        formArt(art, identity, 0);
        return {runner, art, identity, swimClock:0};
      });
      const rays=mark("rays");
      rays.setAttribute("aria-hidden","true");
      track.append(rays);
      if (race) {
        const bar=mark("hud");
        place=mark("place","スタート");
        timer=mark("timer","0.00秒");
        flash=mark("flash");
        bar.append(place,timer);
        meter=mark("meter");
        meter.append(mark("pin"));
        meter.setAttribute("aria-hidden","true");
        meter.hidden=true;
        track.append(bar,flash,meter);
        lastRank=1;flashUntil=0;ready=false;
        if(lastPush!=null && lastRun===selectedUid+":"+course+":"+route) {
          const marker=mark("memory","前回");
          marker.style.left=trackX(lastPush)+"%";
          track.append(marker);
        }
      }
      positionFish();
      return track;
    }
    function burst(text,sound) {
      flash.textContent=text;
      flash.dataset.effect=sound;
      flashUntil=race.elapsed+.85;
      flash.hidden=false;
      ctx.cue?.(sound);
    }
    function hud(t) {
      const fish=race.runners[0];
      const rank=1+race.runners.slice(1).filter(other=>fish.finishTime!==null
        ? other.finishTime!==null && other.finishTime<fish.finishTime : other.x>fish.x).length;
      const active=fish.spurtAt!==null && fish.finishTime===null && fish.kickAt==null;
      const available=active && fish.x>=KICK_OPEN && t-fish.spurtAt>=.4;
      const gold=fish.x>=GOLD_IN && fish.x<=GOLD_OUT;
      if (t>=flashUntil) flash.hidden=true;
      if (rank<lastRank && t>1 && t>=flashUntil) burst(rank===1?'先頭に浮上！':'追い抜いた！','lead');
      lastRank=rank;
      place.textContent=race.gateLift<1?'スタート':rank+(fish.finishTime===null?'位':'着');
      timer.textContent=(fish.finishTime??Math.max(0,t)).toFixed(2)+'秒';
      meter.hidden=!active || fish.x<56;
      const previous=track.querySelector('.dan-race-memory');
      if(previous) previous.hidden=!meter.hidden;
      if (!meter.hidden) meter.style.setProperty('--pos',Math.max(0,(fish.x-KICK_OPEN)/(100-KICK_OPEN)*100)+'%');
      if (available && !ready) {ready=true;ctx.cue?.('ready');}
      cueButton.classList.toggle('gold-kick',available&&gold);
      cueButton.disabled = race.gateLift < 1 || fish.finishTime!==null || (fish.spurtAt!==null&&!available);
      const caption=fish.kickAt!=null?'追い込み済み':available?(gold?'A 今だ！':'A 追い込み'):active?'終盤でもう一度':'A スパート';
      if(cueButton.textContent!==caption)cueButton.textContent=caption;
      views[0].runner.classList.toggle('is-kicking',fish.kickAt!=null && t-fish.kickAt<1.15);
    }
    function positionFish() {
      const t = race?.elapsed ?? 0;
      const lift = race?.gateLift ?? 0;
      track.dataset.start = !race ? "closed" : race.countdown > 0 ? "countdown" : lift < 1 ? "lifting" : "open";
      track.dataset.gateLift = lift.toFixed(3);
      track.style.setProperty("--board-y", (-100 * lift).toFixed(2) + "%");
      const count = race?.countdown > 0 ? String(Math.ceil(3 * race.countdown / START_SECONDS - 1e-8)) : race && t < .8 ? "スタート！" : "";
      if (startSignal.textContent !== count) startSignal.textContent = count;
      if (course === "mill") {
        track.dataset.flow = millFlow(t);
        track.dataset.route = route;
        track.style.setProperty("--wheel-angle", ((t - FIRST_SURGE) / WHEEL_PERIOD * 360).toFixed(1) + "deg");
      }
      views.forEach(({runner}, i) => {
        const swimmer = race?.runners[i];
        const progress = swimmer?.x || 0;
        runner.classList.toggle("is-spurting", Boolean(swimmer && swimmer.spurtAt !== null &&
          swimmer.finishTime === null && t - swimmer.spurtAt < swimmer.spurtDuration));
        runner.style.left = trackX(progress).toFixed(2) + "%";
        const path = swimmer?.route ?? (i === 0 ? route : i === 1 ? "wheel" : "bank");
        const depth = x => course === "mill" ? millLane(i, x, path) : laneY(i, x);
        const y = depth(progress);
        runner.style.setProperty("--lane-rise", (depth(progress + .5) - depth(progress - .5)).toFixed(4) + "cqh");
        runner.style.top = y.toFixed(2) + "%";
        runner.classList.toggle("tag-above", y > laneY(i, 0) + 2);
        runner.dataset.progress = progress.toFixed(2);
      });
    }
    function setMessage(message) {
      if (message !== previousMessage) {
        status.textContent = message;
        previousMessage = message;
      }
    }
    function foot() {
      const footer = el("div", "dan-race-foot");
      status = el("p", "dan-race-status");
      status.setAttribute("role", "status");
      previousMessage = "";
      footer.append(status);
      return footer;
    }
    function picker(entry, id, title) {
      const label = el("label", "", title);
      label.htmlFor = id;
      const select = el("select");
      select.id = id;
      entry.append(label, select);
      return {label, select};
    }
    function addChoices(select, choices, selected) {
      for (const [value, title] of Object.entries(choices)) {
        const option = el("option", "", title);
        option.value = value;
        select.append(option);
      }
      select.value = selected;
    }
    function fishOption(fish) {
      if (fish.rental) return labelFish(fish) + " · レンタル";
      return labelFish(fish) + " · " + fish.generationLabel + " #" + fish.uid.replace(/^pet-/, "");
    }
    function setPhase(next) {
      phase = root.dataset.racePhase = next;
      const inDesk = next === "desk";
      title.textContent = inDesk ? "ダンの選手受付" : "ダンの魚レース場";
      deskButton.hidden = !["entry","result","desk"].includes(next);
      deskButton.textContent = inDesk ? "レース場へ" : next === "result" && !current?.rental ? "この選手を訓練" : "選手登録・訓練";
    }
    function refreshEntrants() {
      entrants = [...ctx.entrants(), ...rentals];
      byUid = new Map(entrants.map(fish => [fish.uid, fish]));
      if (!byUid.has(selectedUid)) selectedUid = entrants[0].uid;
    }
    function enterDesk() {
      if (disposed || (phase !== "entry" && phase !== "result")) return;
      const owned = ctx.raceCandidates();
      const pick = owned.find(fish => fish.uid === selectedUid) || owned[0];
      showDesk(pick?.uid);
      (root.querySelector("#danAthletePicker") || deskButton).focus({preventScroll:true});
    }
    function leaveDesk() {
      if (phase !== "desk" || disposed) return;
      preview();
      selection.focus({preventScroll:true});
    }
    function toggleDesk() {
      if (phase === "desk") leaveDesk();
      else enterDesk();
    }
    function showDesk(uid, feedback = "") {
      setPhase("desk");
      root.replaceChildren();
      const candidates = ctx.raceCandidates();
      const fish = candidates.find(candidate => candidate.uid === uid) || candidates[0];
      if (!fish) {
        const empty = el("section", "dan-stable-empty");
        empty.append(el("h3", "", "登録できる魚がいないよ"),
          el("p", "", "飼育水槽の魚を選手にできるよ。預けている魚は、アスアルの店で引き取ろう。"),
          button("danRentalRace", "レンタル魚で出走へ", leaveDesk));
        root.append(empty);
        return;
      }
      if (fish.registered) selectedUid = fish.uid;
      const entry = el("div", "dan-stable-entry");
      const choice = picker(entry, "danAthletePicker", "飼育魚").select;
      for (const candidate of candidates) {
        const option = el("option", "", fishOption(candidate) + (candidate.registered ? " · 登録済み" : ""));
        option.value = candidate.uid;
        choice.append(option);
      }
      choice.value = fish.uid;
      choice.addEventListener("change", () => {
        showDesk(choice.value);
        root.querySelector("#danAthletePicker")?.focus({preventScroll:true});
      });
      const panel = el("div", "dan-stable-panel");
      const specimen = el("figure", "dan-stable-specimen");
      const portrait = el("span", "dan-stable-portrait");
      portrait.setAttribute("aria-hidden", "true");
      formArt(portrait, fish, 0);
      specimen.append(portrait, el("figcaption", "", fish.name));
      const training = el("section", "dan-stable-training");
      if (fish.registered) {
        training.append(el("h3", "", "今日の訓練"));
        const lessons = el("div", "dan-stable-lessons");
        for (const [key, name, effect] of [
          ["pace","巡航","普段の泳ぎを速くする"],
          ["obstacle","障害越え","障害で失う速さを抑える"],
          ["dash","ダッシュ","一度のスパートを強くする"],
        ]) {
          const level = fish.lesson[key];
          const action = button("danTrain-" + key, "", () => {
            if (phase !== "desk" || disposed) return;
            const result = ctx.trainAthlete(fish.uid, key);
            showDesk(fish.uid, result.ok ? fish.name + 'の' + result.message : result.message);
            (root.querySelector("#danAthletePicker") || deskButton).focus({preventScroll:true});
          });
          action.className = "dan-stable-lesson";
          action.append(el("strong", "", name), el("b", "", "Lv " + level + "/5"), el("small", "", effect));
          action.disabled = fish.trainedToday || level >= 5;
          lessons.append(action);
        }
        training.append(lessons);
      } else {
        training.append(el("h3", "", "レース選手に登録"),
          el("p", "", "登録すると、この魚の巡航・障害越え・ダッシュを鍛えられるよ。"));
        training.append(button("danRegisterAthlete", "この魚を選手登録（無料）", () => {
          if (phase !== "desk" || disposed) return;
          const result = ctx.registerAthlete(fish.uid);
          showDesk(fish.uid, result.message);
          (root.querySelector(result.ok ? "#danTrain-pace" : "#danRegisterAthlete") || deskButton).focus({preventScroll:true});
        }));
      }
      panel.append(specimen, training);
      const footer = foot();
      root.append(entry, panel, footer);
      const availability = fish.registered ? (fish.trainedToday ? "今日の訓練は終了。また明日！" : "訓練は無料。1匹につきゲーム内の1日1回。") : "";
      setMessage([feedback,availability].filter(Boolean).join(" "));
    }
    function previewTip() {
      const fish = byUid.get(selectedUid);
      const style = fishStyle(fish) === "launch" ? "先行型" : "差し型";
      const tilt = fish.specimen && win.ShuPetLife?.raceTrainingLabel(fish.specimen);
      const best = ctx.getRaceBest?.(selectedUid, courses[course]);
      const hint = course === "gate" ? "自分のレーンの水草を抜けろ。"
        : route === "wheel" ? "水車側は近道。白波が立ったら、逆流が来るぞ！" : "岸側は遠回り。流れは穏やかだ。";
      const fit=course==="gate" ? (style==="先行型"?"門の手前で加速！":"門の後で加速！")
        : (style==="先行型"?"水車側がおすすめ":"岸側がおすすめ");
      setMessage(style+" · "+fit+" "+ (course==="mill"?hint:"終盤は金の目印で追い込み！") + (tilt ? " · " + tilt : "") +
        (best == null ? "" : " ／ 自己ベスト " + timeText(best)));
    }
    function preview() {
      setPhase("entry");
      refreshEntrants();
      race = null;
      root.replaceChildren();
      const entry = el("div", "dan-race-entry");
      selection = picker(entry, "danEntrantPicker", "出走魚").select;
      const groups = new Map();
      for (const fish of entrants) {
        const groupName = fish.rental ? "ダンのレンタル魚" : "登録選手";
        if (!groups.has(groupName)) {
          const group = el("optgroup");
          group.label = groupName;
          groups.set(groupName, group);
          selection.append(group);
        }
        const option = el("option", "", fishOption(fish));
        option.value = fish.uid;
        groups.get(groupName).append(option);
      }
      selection.value = selectedUid;
      const coursePicker = picker(entry, "danCoursePicker", "コース").select;
      addChoices(coursePicker, courses, course);
      const routePicker = picker(entry, "danRoutePicker", "進路");
      addChoices(routePicker.select, routes, route);
      routePicker.label.hidden = routePicker.select.hidden = routePicker.select.disabled = course !== "mill";
      root.append(entry, buildCourse(byUid.get(selectedUid)));
      const footer = foot();
      root.append(footer);
      previewTip();
      if (ctx.claimSamples && !ctx.getSampleStatus()) {
        const sample = button("danRaceSamples", "育成おやつをもらう", () => {
          const claim = ctx.claimSamples();
          setMessage(claim.message + (claim.ok ? " 飼育水槽で一匹を選んであげてね。" : ""));
          if (claim.ok) {
            sample.remove();
            cueButton.focus({preventScroll:true});
          }
        });
        footer.append(sample);
      }
      cueButton = button("danRaceStart", "レース開始", start);
      footer.append(cueButton);
      selection.addEventListener("change", () => {
        selectedUid = selection.value;
        const fish = byUid.get(selectedUid);
        views[0].identity = fish;
        formArt(views[0].art, fish, 0);
        previewTip();
      });
      coursePicker.addEventListener("change", () => {
        course = coursePicker.value;
        routePicker.label.hidden = routePicker.select.hidden = routePicker.select.disabled = course !== "mill";
        const previous = track;
        previous.replaceWith(buildCourse(byUid.get(selectedUid)));
        previewTip();
      });
      routePicker.select.addEventListener("change", () => {
        route = routePicker.select.value;
        positionFish();
        previewTip();
      });
    }
    function start() {
      if (disposed || phase !== "entry") return false;
      current = byUid.get(selectedUid);
      runId = ctx.newRunId();
      printed = null;
      race = createRace(fishStyle(current), careBonus(current), {course, route, training:current.specimen?.raceTraining, lesson:current.lesson});
      setPhase("running");
      root.replaceChildren();
      root.append(buildCourse(current));
      const footer = foot();
      root.append(footer);
      cueButton = button("danRaceSpurt", "A スパート", signal);
      footer.append(cueButton);
      cueButton.focus({preventScroll:true});
      lastPaint = lastArt = -Infinity;
      lastFrame = null;
      paint();
      resume();
      return true;
    }
    function signal() {
      if (disposed || phase !== "running" || doc.hidden || blurred) return false;
      const fish=race.runners[0];
      if (fish.spurtAt!==null) {
        if (!kick(race))return false;
        burst(fish.perfect?"会心の追い込み！":"追い込み！",fish.perfect?"kick":"surge");
        paint();
        return true;
      }
      if (!spurt(race))return false;
      burst("スパート！","surge");
      cueButton.disabled = true;
      cueButton.textContent = "スパート済み";
      paint();
      return true;
    }
    function raceMessage() {
      const player = race.runners[0];
      if (race.countdown > 0) return "位置について。スタート板に注目！";
      if (race.gateLift < 1) return "スタート！ 板が上がるぞ！";
      if (player.finishTime !== null) return current.name + "、ゴール！";
      if (course === "mill") {
        if (player.x < FORK) return route === "wheel" ? "小島の上、水車側の近道へ！" : "岸側へ向かう。小島の下を大回り！";
        if (player.x < MERGE) {
          if (route === "bank") return "岸側は穏やか。小島の先で二つの流れが合流する。";
          if (player.x <= JET_END) {
            const flow = millFlow(race.elapsed);
            if (flow === "warning") return "白い泡が集まってきた。間もなく水車から逆流！";
            if (flow === "surge") return player.x >= JET_START
              ? "水車の逆流に押し戻されている！" : "水車が逆流中！ 白波が引けば近道が開く。";
            return "水車側の流れが緩んだ。近道を抜けるチャンス！";
          }
          return "白波を抜けた！ 合流点が見えてきた。";
        }
        const rank = 1 + race.runners.filter(f => f.x > player.x).length;
        return "合流を抜けて" + (rank === 1 ? "先頭" : rank + "番手") + "！ " +
          (player.spurtAt === null ? "最後の直線、Aでスパート！" : "もうすぐゴール！");
      }
      if (player.spurtAt !== null && race.elapsed - player.spurtAt < player.spurtDuration)
        return current.name + "がスパート！";
      if (player.x < GATE_IN) return "水草の門が近い。先に出るか、力を残すか？";
      if (player.x < GATE_OUT) return "ダン「" + player.gateOrder + "番手で門へ入った！」";
      return "最後の直線！ " + (player.spurtAt === null ? "Aでスパートできる。" : "ゴールまであと少し。");
    }
    function paint() {
      positionFish();
      const player = race.runners[0];
      hud(race.elapsed);
      const reduced = win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && race.clock - lastArt >= .10) {
        const dt = Number.isFinite(lastArt) ? race.clock - lastArt : 0;
        lastArt = race.clock;
        views.forEach((view, i) => {
          const {art, identity} = view;
          const swimmer = race.runners[i], boosting = swimmer.spurtAt !== null && race.elapsed - swimmer.spurtAt < swimmer.spurtDuration;
          if (swimmer.finishTime !== null) return;
          const gait = win.ShuAquariumLife.gait(identity.species);
          const tempo = race.gateLift < 1 ? .42 : boosting ? 1.35 : 1;
          view.swimClock += dt * tempo;
          const frame = Math.floor(win.ShuFishMotion.phase(identity.species, view.swimClock, gait.speed, false, i));
          formArt(art, identity, frame);
        });
      }
      setMessage(meter.hidden ? raceMessage() : player.x>GOLD_OUT ? "まだ間に合う！ Aで追い込み！" :
        cueButton.disabled ? "追い込み準備！ 金の帯を狙おう" : "針が金の帯に入ったら A！");
    }
    function finishCommentary(player, rank, mergeRank) {
      if (course === "gate") {
        return "門を" + player.gateOrder + "番手で通過。" + (player.spurtX === null ? "スパートを温存してゴール。" :
          player.spurtX < GATE_IN ? "門の手前でスパート！" : player.spurtX < GATE_OUT ? "門を通りながらスパート！" : "門の先でスパート！");
      }
      const from = (route === "wheel" ? "水車側" : "岸側") + "から" + mergeRank + "番手で合流。";
      if (rank < mergeRank) return from + "最後の直線で" + (mergeRank - rank) + "匹を追い抜いて" + rank + "着！";
      if (rank > mergeRank) return from + "最後の直線で" + (rank - mergeRank) + "匹にかわされ、" + rank + "着。";
      return from + (rank === 1 ? "ゴールでも先頭、1着！" : "ゴールでも" + rank + "着。");
    }
    function makeResult() {
      const player = race.runners[0];
      const order = finishOrder(race);
      const rank = order.indexOf(player) + 1;
      const timeCs = Math.round(player.finishTime * 100);
      const resultData = {runId, uid:current.uid, species:current.species, name:current.name, generation:current.generation,
        course:courses[course], route:course === "mill" ? route : null, rental:Boolean(current.rental), timeCs, rank};
      setPhase("result");
      root.replaceChildren();
      const result = el("div", "dan-race-result");
      result.dataset.timeCs = String(timeCs);
      const heading = el("h3", "", current.name + "　" + rank + "着");
      heading.id = "danRaceRank";
      heading.dataset.rank = String(rank);
      const ranking = el("ol");
      for (const fish of order) {
        const identity = views[fish.index].identity;
        const row = el("li");
        const name = el("b", "", (fish.index ? "" : "自分 · ") + identity.name);
        row.append(name, el("span", "", timeText(Math.round(fish.finishTime * 100))));
        ranking.append(row);
      }
      const portrait = el("span", "dan-race-portrait");
      portrait.setAttribute("aria-hidden", "true");
      formArt(portrait, current, 0);
      const mergeRank = course === "mill" ? [...race.runners].sort((a, b) => a.mergeTime - b.mergeTime || a.index - b.index).indexOf(player) + 1 : null;
      if (mergeRank !== null) result.dataset.mergeRank = String(mergeRank);
      const commentary = el("p", "dan-race-commentary", finishCommentary(player, rank, mergeRank));
      const best = el("p", "dan-race-best");
      best.id = "danRaceBest";
      best.setAttribute("role", "status");
      const last=player.kickAt==null ? "" : player.perfect?"会心！ ":"追い込み成功 ";
      const gap=Math.abs(Math.round(order[rank===1?1:0].finishTime*100)-timeCs);
      const tip=rank===1 ? (gap===0?"写真判定で先着！":timeText(gap)+"差で優勝！")
        : course==="mill" && (player.kind==="launch")!==(route==="wheel") ?
          (player.kind==="launch"?"次は水車側で先行だ！":"次は岸側で脚をためよう！") :
        player.spurtAt===null || (player.kind==="launch" && player.spurtX>=40) ?
          (player.kind==="launch"?"前半でスパートしてみよう":"後半でスパートしてみよう") :
        player.kind==="finish" && player.spurtX<50 ? "後半までスパートを温存！" :
        !player.perfect ? "終盤、金の帯で追い込もう！" : "選手の訓練で次の一歩！";
      lastPush=player.spurtX;
      lastRun=selectedUid+":"+course+":"+route;
      result.dataset.podium=String(rank);
      const advice=el("p","dan-advice",last+"ダン「"+tip+"」");
      result.append(heading, portrait, ranking, commentary, advice, best);
      const footer = foot();
      let record = null;
      const retry = button("danRaceRetryBest", "タイムを再保存", saveTime);
      function saveTime() {
        if (record || phase !== "result" || disposed) return;
        record = ctx.finishRace(resultData);
        retry.hidden = Boolean(record);
        if (!record) {
          best.textContent = "タイムを保存できなかった。";
          return;
        }
        result.dataset.personalBest = String(record.isBest);
        const time = timeText(timeCs);
        if (record.previousCs === null) best.textContent = "初記録！ この子の自己ベスト " + time;
        else if (record.isBest) best.textContent = "自己新！ " + time + "（" + timeText(record.previousCs - timeCs) + "短縮）";
        else if (timeCs === record.bestCs) best.textContent = "自己ベストと同タイム · " + time;
        else best.textContent = "自己ベスト " + timeText(record.bestCs) + " ／ 今回は +" + timeText(timeCs - record.bestCs);
      }
      saveTime();
      ctx.cue?.(rank===1?"win":record?.isBest?"medal":"draw");
      const printedButton = button("danRacePrint", "この一走を記念札に", () => {
        if (printed || disposed || phase !== "result") return;
        saveTime();
        if (!record) return;
        printed = ctx.printCard(resultData);
        if (printed) {
          ctx.cue?.("stamp");
          printedButton.disabled = true;
          printedButton.textContent = "記念札を受け取った";
          setMessage("「" + current.name + " · " + rank + "着」の記念札。リアオの店で使えるよ。");
        } else {
          setMessage("記念札を保存できなかった。もう一度試してみて。");
        }
      });
      footer.append(retry, printedButton, button("danRaceAgain", "条件を変える", () => {
        preview();
        selection.focus({preventScroll:true});
      }));
      footer.append(button("danRaceRematch","この子でもう一走",()=>{
        if(disposed || phase!=="result")return;
        preview();
        start();
      }));
      root.append(result, footer);
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
    function animate(now) {
      raf = 0;
      if (disposed || phase !== "running" || doc.hidden || blurred) {lastFrame=null;return;}
      const waiting = race.countdown > 0;
      if (lastFrame !== null) advance(race, Math.min(.12, Math.max(0, (now - lastFrame) / 1000)));
      if (waiting && race.countdown === 0) ctx.playStartSignal?.();
      lastFrame = now;
      if (race.finished) {makeResult();return;}
      if (race.clock - lastPaint >= 1/30 || waiting && race.countdown === 0) {paint();lastPaint=race.clock;}
      resume();
    }
    function resume() {
      if (!disposed && phase === "running" && !raf && !doc.hidden && !blurred) raf = win.requestAnimationFrame(animate);
    }
    function pause() {
      if (raf) win.cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = null;
    }
    function onVisibility() { if (doc.hidden) pause(); else resume(); }
    function onBlur() {blurred=true;pause();}
    function onFocus() {blurred=false;resume();}
    deskButton.addEventListener("click", toggleDesk);
    doc.addEventListener("visibilitychange", onVisibility);
    win.addEventListener("blur", onBlur);
    win.addEventListener("focus", onFocus);
    preview();
    return {
      pressA() {
        if (disposed || doc.hidden || blurred) return false;
        if (phase === "desk" || phase === "entry" || phase === "result") {
          const focused = doc.activeElement?.closest("button:enabled");
          if (focused && !focused.closest("[hidden]") && host.closest(".modal")?.contains(focused)) {
            focused.click();
            return true;
          }
          if (phase === "entry") return start();
        }
        return phase === "running" && signal();
      },
      stop() {
        disposed = true;
        pause();
        deskButton.removeEventListener("click", toggleDesk);
        deskButton.hidden = true;
        doc.removeEventListener("visibilitychange", onVisibility);
        win.removeEventListener("blur", onBlur);
        win.removeEventListener("focus", onFocus);
      },
    };
  }
  return Object.freeze({createRace, advance, spurt, kick, millFlow, open});
});
