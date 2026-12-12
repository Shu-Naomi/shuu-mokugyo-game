/* Presentation only. Speeds are body lengths per second, heading is 0..6
   (right, front, left). Coefficients are animation choices, not fish physics.
   One clock per visible animal, never read or write the simulation or a save. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuRiverMotion = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const tau = 2 * Math.PI;
  const unit = x => Math.min(1, Math.max(0, x));
  const signed = x => Math.min(1, Math.max(-1, x));
  const smooth = x => unit(x) ** 2 * (3 - 2 * unit(x));
  const follow = (a, b, dt, lag) => a + (b - a) * -Math.expm1(-dt / lag);
  const number = (x, fallback = 0) => Number.isFinite(x) ? x : fallback;
  // Species may share a gait without sharing their skin or body plan.
  const profiles = {
    iwana: {cruise: .78, cadence: 1.45, finRate: .69, hold: .29, glide: .74, turnRate: 5},
  };
  const modes = {
    hold: 0, slow: .23, cruise: .78, burst: 2.45, glide: .92,
    turn: .36, hook: .35, shake: .12, tired: .20,
  };

  function create(id = 'iwana', offset = 0) {
    const t = Math.max(0, number(offset));
    return {
      profile: Object.hasOwn(profiles, id) ? profiles[id] : profiles.iwana,
      time: t, phase: tau * t * .89, finPhase: tau * t * .61, gill: tau * t * .83,
      shakeClock: 0, shaking: 0, yaw: 0, trailingYaw: 0, effort: 0, recovery: 0,
      drive: 0, brake: 0, brace: 0, heading: null, fatigue: 0, flow: 0, load: 0,
    };
  }

  function pose(s) {
    return {
      phase: s.phase, drive: s.drive, turn: signed(1.46 * s.yaw - .46 * s.trailingYaw),
      shake: s.shaking * Math.sin(s.shakeClock), brace: s.brace, brake: s.brake,
      finPhase: s.finPhase, breath: .5 + .5 * Math.sin(s.gill), effort: s.effort,
      fatigue: s.fatigue, flow: s.flow, mode: s.mode, time: s.time,
    };
  }

  function tick(s, dt, speed, rate, input, request, first) {
    const p = s.profile;
    s.time += dt;
    const t = s.time;
    // Two measures of travel distinguish a new kick from coasting at the same
    // ground speed. A short reverse bend trails a change of course.
    s.speed = first ? speed : follow(s.speed, speed, dt, .085);
    s.inertia = first ? speed : follow(s.inertia, speed, dt, .43);
    s.yaw = follow(s.yaw, rate, dt, .074);
    s.trailingYaw = follow(s.trailingYaw, rate, dt, .25);
    const kick = unit((s.speed - s.inertia) / p.cruise);
    const braking = unit((s.inertia - s.speed) / (.64 * p.cruise));
    const turn = Math.abs(s.yaw);
    const pace = s.speed / p.cruise;
    const fighting = request === 'hook' || request === 'shake';
    const load = unit(Math.max(fighting ? .46 : 0, number(input.load, fighting ? .8 : 0)));
    const fatigue = unit(Math.max(request === 'tired' ? .65 : 0, number(input.fatigue, request === 'tired' ? .86 : 0)));
    const current = unit(number(input.current));
    s.load = first ? load : follow(s.load, load, dt, .10);
    s.fatigue = first ? fatigue : follow(s.fatigue, fatigue, dt, .32);
    s.flow = first ? current : follow(s.flow, current, dt, .16);
    s.mode = request || (turn > .19 ? 'turn' : s.fatigue > .65 ? 'tired' :
      s.load > .25 ? 'hook' : braking > .32 ? 'glide' : kick > .34 || pace > 1.85 ? 'burst' :
      pace < .055 ? 'hold' : pace < .52 ? 'slow' : 'cruise');

    // Station holding alternates short corrections and passive drift. Fins
    // can still scull while the trunk is nearly motionless in sheltered water.
    const holding = request === 'hold' ? 1 : 1 - smooth(pace / .45);
    const eddy = Math.sin(3.33 * t + .75 * Math.sin(1.14 * t));
    const correction = smooth(.36 + .48 * eddy + .27 * Math.sin(t * 4.87));
    const stream = p.hold * s.flow * (.55 + correction);
    const coast = smooth((Math.sin(t * 1.72 - 1.52) + .24 * Math.sin(t * 2.9 + 1.1) - .52) * 1.8);
    const free = (1 - s.load) * (1 - kick) * (1 - turn) * (1 - smooth(pace - 1));
    const glide = request === 'glide' ? 1 : Math.max(braking, coast * p.glide) * free;
    const thrust = .035 + .46 * Math.pow(Math.min(2.2, pace), .71);
    const muscle = unit(.72 * thrust + .28 * number(input.drive, thrust) +
      stream * (.31 + .69 * holding) + .33 * kick + .24 * turn + .31 * s.load);
    const strain = .62 + .38 * smooth(.46 + .46 * Math.sin(t * 5.1) + .24 * eddy);
    const effort = unit(Math.max(muscle, request === 'burst' ? .88 : 0) *
      (1 - .68 * s.fatigue) * (1 - .91 * glide));
    const pulse = .973 + .064 * Math.sin(2.17 * t) + .059 * Math.cos(2 * s.phase);
    const amplitude = unit(effort * pulse * (1 - s.load * (1 - strain)) * (1 - holding * .58 * (1 - correction)));
    const brake = unit(.75 * braking + .48 * glide + .28 * turn + holding * (.18 + .5 * s.flow));
    const brace = signed(number(input.brace) + .16 * holding * s.flow * eddy +
      s.load * (.41 * Math.sin(4.4 * t) + .18 * Math.sin(8.1 * t)));
    s.effort = first ? effort : follow(s.effort, effort, dt, .12);
    s.recovery = follow(s.recovery, s.effort, dt, .92);
    s.brake = first ? brake : follow(s.brake, brake, dt, .103);
    s.brace = first ? brace : follow(s.brace, brace, dt, .067);
    s.drive = first ? amplitude : follow(s.drive, amplitude, dt, amplitude > s.drive ? .068 : .124);
    s.shaking = follow(s.shaking, request === 'shake' ? strain : 0, dt, .061);

    // Integrate separate clocks. Scaling absolute time by instantaneous
    // speed would skip or reverse a stroke whenever a fish slowed down.
    const ripple = 1 + .095 * Math.sin(t * 3.14) + .046 * Math.cos(s.phase * 2);
    s.phase += tau * dt * p.cadence * (.135 + 1.70 * s.drive) * ripple;
    s.finPhase += tau * dt * p.finRate * (1 + .55 * s.brake + .22 * eddy + .35 * s.flow);
    s.gill += tau * dt * (.57 + .73 * s.recovery + .27 * s.fatigue);
    s.shakeClock += tau * dt * (3.6 + .48 * eddy - .84 * s.fatigue);
  }

  function advance(s, dt, input = {}) {
    const request = Object.hasOwn(modes, input.mode) ? input.mode : null;
    const speed = Math.max(0, number(input.speed, modes[request] || 0));
    const heading = Math.min(6, Math.max(0, number(input.heading, s.heading || 0)));
    const first = s.speed === undefined;
    dt = Math.max(0, number(dt));
    if (input.reduced) {
      // Suspend all decorative clocks, but preserve the caller's real heading.
      s.heading = heading;
      const still = create();
      still.mode = 'hold';
      return pose(still);
    }
    if (first) tick(s, 0, speed, 0, input, request, true);
    if (dt === 0) { s.heading = heading; return pose(s); }
    const rate = first ? 0 : signed((heading - s.heading) / (dt * s.profile.turnRate));
    s.heading = heading;
    // Substeps also keep low update rates close to 60 Hz during bursts.
    const steps = Math.min(240, Math.max(1, Math.ceil(dt * 120 - 1e-8)));
    for (let i = 0; i < steps; i++) tick(s, dt / steps, speed, rate, input, request, false);
    return pose(s);
  }

  // Pure random access for frame export. Start glides with a loaded tail,
  // and hold a representative turn at the perspective requested by the artist.
  function sample(id, mode, seconds, heading = 0) {
    const s = create(id);
    if (mode === 'glide') advance(s, 0, {mode: 'burst', heading});
    const out = advance(s, seconds, {mode, heading, current: mode === 'hold' ? .6 : 0});
    if (mode === 'glide') out.mode = 'glide';
    if (mode === 'turn') out.turn = .76 * Math.sin(heading * Math.PI / 6);
    return out;
  }

  return Object.freeze({create, advance, sample});
});
