// Animated stick figures, one per exercise version.
// A pose says where the shoulder (s) or hip (h) is, how far the torso leans in degrees (t, + is right),
// and where the hands (a, a2) and feet (f, f2) are. Elbows and knees are worked out from that.
const FIGURES = (() => {
  const TORSO = 42, ARM = 20, LEG = 26;

  // Scenery, on a 200 x 190 canvas with the ground at y = 180
  const ground = '<path d="M10 180H190"/>';
  const highBar = '<path d="M130 180V30M100 34H130"/><circle cx="100" cy="34" r="4"/>';
  const dipBars = (y) => `<path d="M50 ${y}H150M58 ${y}V180M142 ${y}V180"/>`;
  const box = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${180 - y}" rx="2"/>`;
  const post = (x) => `<path d="M${x} 50V180"/>`;

  // time: [seconds to the end pose, pause there, seconds back, pause at the start]
  const hang = { s: [98, 73], t: 0, a: [100, 34], f: [94, 166] };
  const top = { s: [90, 36], t: 0, a: [100, 34], f: [84, 128] };
  const pull = (time, more) => ({ scene: highBar, poses: [hang, top], time, ...more });
  const lower = (sec, grip) => ({ scene: highBar, poses: [top, hang], time: [sec, 0.4, 0.8, 0.6], grip });

  const dipTop = { s: [100, 71], t: 4, a: [100, 110], f: [80, 148] };
  const dipLow = { s: [108, 86], t: 20, a: [100, 110], f: [76, 160] };
  const dip = (time, more) => ({ scene: dipBars(110), poses: [dipTop, dipLow], time, ...more });

  const row = (time, poses, extra = '') => ({ scene: dipBars(100) + extra, elbow: 1, poses, time });
  const rowStraight = [
    { s: [80, 139], t: -69, a: [90, 100], f: [168, 172] },
    { s: [97, 110], t: -49, a: [90, 100], f: [168, 172] },
  ];

  const down = [2, 38]; // arm hanging, measured from the shoulder
  const bulgarian = (time) => ({
    scene: box(40, 152, 28), weight: 'hand', time,
    poses: [
      { h: [97, 130], t: 6, hang: down, f: [118, 175], f2: [58, 145] },
      { h: [88, 150], t: 15, hang: down, f: [118, 175], f2: [58, 145] },
    ],
  });
  const singleRdl = (time) => ({
    scene: post(140), weight: 'hand', time,
    poses: [
      { h: [100, 125], t: 2, hang: down, a2: [140, 96], f: [100, 175], f2: [94, 172] },
      { h: [86, 129], t: 78, hang: [0, 38], a2: [140, 96], f: [100, 175], f2: [35, 120] },
    ],
  });
  const lateral = (scene, pose, time) => ({
    scene, weight: 'hand', front: true, time,
    poses: [{ ...pose, hang: [8, 38] }, { ...pose, hang: [39, -2] }],
  });
  const curl = (time) => {
    const body = { h: [100, 125], t: 0, f: [100, 175] };
    return { scene: '', weight: 'hand', time, poses: [{ ...body, hang: [3, 39] }, { ...body, hang: [20, 20] }, { ...body, hang: [11, 3] }] };
  };

  const all = {
    'chinup': pull([1, 0.4, 1.5, 0.5], { grip: 'under' }),
    'pullup': pull([1, 0.4, 1.5, 0.5], { grip: 'over' }),
    'pullup-weighted': pull([1, 0.4, 1.5, 0.5], { weight: 'belt', grip: 'over' }),
    'chinup-negative': lower(3, 'under'),
    'pullup-negative': lower(5, 'over'),
    'pullup-negative-10': lower(10, 'over'),
    'pullup-hold': pull([1, 2, 1.5, 0.5], { grip: 'over' }),

    'dip-negative': dip([5, 0.4, 0.8, 0.6]),
    'dip': dip([1.5, 0.3, 1, 0.5]),
    'dip-slow': dip([3, 1, 0.7, 0.5]),
    'dip-weighted': dip([1.5, 0.3, 1, 0.5], { weight: 'belt' }),

    'split-squat': {
      scene: '', weight: 'hand', time: [1.5, 0.3, 1, 0.5],
      poses: [
        { h: [88, 131], t: 2, hang: down, f: [114, 175], f2: [60, 172] },
        { h: [86, 150], t: 5, hang: down, f: [114, 175], f2: [60, 172] },
      ],
    },
    'bulgarian': bulgarian([1.5, 0.3, 1, 0.5]),
    'bulgarian-slow': bulgarian([4, 1, 1, 0.5]),
    'pistol': {
      scene: '', time: [2, 0.4, 1.3, 0.6],
      poses: [
        { h: [98, 125], t: 3, hang: [38, 4], f: [100, 175], f2: [124, 167] },
        { h: [82, 156], t: 35, hang: [38, 2], f: [100, 175], f2: [133, 160] },
      ],
    },

    'row-bent': row([1, 0.4, 1.5, 0.5], [
      { s: [80, 139], t: -72, a: [90, 100], f: [142, 175] },
      { s: [90, 110], t: -55, a: [90, 100], f: [142, 175] },
    ]),
    'row': row([1, 0.4, 1.5, 0.5], rowStraight),
    'row-hold': row([1, 2, 3, 0.5], rowStraight),
    'row-elevated': row([1, 0.4, 1.5, 0.5], [
      { s: [80, 139], t: -87, a: [90, 100], f: [173, 143] },
      { s: [86, 110], t: -69, a: [90, 100], f: [173, 143] },
    ], box(160, 150, 28)),

    'rdl': {
      scene: '', weight: 'plate', time: [2, 0.3, 1.2, 0.5],
      poses: [
        { h: [100, 125], t: 2, hang: [6, 38], f: [100, 175] },
        { h: [84, 129], t: 75, hang: [-6, 38], f: [100, 175] },
      ],
    },
    'rdl-single': singleRdl([2, 0.3, 1.2, 0.5]),
    'rdl-single-slow': singleRdl([4, 1, 1.2, 0.5]),
    'nordic': {
      scene: '<path d="M60 164H76M60 164V180"/><circle cx="78" cy="164" r="4"/>', time: [4, 0.5, 1.2, 0.6],
      poses: [
        { h: [100, 148], t: 0, hang: [22, 24], f: [74, 173] },
        { h: [113, 151], t: 32, hang: [24, 25], f: [74, 173] },
        { h: [123, 162], t: 65, hang: [18, 32], f: [74, 173] },
      ],
    },

    'lateral-partial': lateral(box(84, 154, 32), { h: [100, 149], t: 0, a2: [84, 142], f: [82, 177], f2: [118, 177] }, [1, 0.3, 1.5, 0.4]),
    'lateral': lateral(post(66), { h: [100, 127], t: 0, a2: [66, 102], f: [90, 177], f2: [110, 177] }, [1, 0.3, 1.5, 0.4]),
    'lateral-lean': lateral(post(66), { h: [91, 129], t: 18, a2: [66, 92], f: [76, 177], f2: [84, 177] }, [1, 0.3, 3, 0.4]),

    'curl-hammer': curl([1, 0.3, 1.5, 0.4]),
    'curl': curl([1, 0.3, 1.5, 0.4]),
    'curl-slow': curl([1, 0.3, 4, 0.4]),

    'knee-raise': { scene: highBar, time: [1, 0.4, 1.5, 0.4], poses: [hang, { s: [98, 73], t: -20, a: [100, 34], f: [138, 124] }] },
    'leg-raise': { scene: highBar, time: [1.2, 0.4, 1.8, 0.4], poses: [hang, { s: [98, 73], t: -20, a: [100, 34], f: [163, 106] }] },
    'toes-to-bar': {
      scene: highBar, time: [1.6, 0.3, 2.2, 0.4],
      poses: [hang, { s: [98, 73], t: -28, a: [100, 34], f: [168, 98] }, { s: [96, 73], t: -80, a: [100, 34], f: [104, 41] }],
    },
  };

  // Joint and end point of a two-part limb of equal halves. side picks which way it bends.
  function limb(from, to, half, side) {
    let dx = to[0] - from[0], dy = to[1] - from[1];
    const dist = Math.hypot(dx, dy) || 0.01;
    const reach = Math.min(dist, half * 2 - 0.1);
    dx /= dist; dy /= dist;
    const bend = Math.sqrt(half * half - (reach / 2) ** 2) * side;
    return [
      [from[0] + dx * reach / 2 + dy * bend, from[1] + dy * reach / 2 - dx * bend],
      [from[0] + dx * reach, from[1] + dy * reach],
    ];
  }

  // Pull-ups get a second view, from behind, that shows the grip.
  const BACK = 250;                      // middle of the second view
  const HAND = { over: 25, under: 15 };  // distance of each hand from the middle

  function backView(grip, s, h, elbow, foot) {
    const risen = (hang.s[1] - s[1]) / (hang.s[1] - top.s[1]);
    const out = grip === 'over' ? 20 + 11 * risen : 15 + 4 * risen;
    const both = (list) => [-1, 1].map((side) => list.map(([x, y]) => [BACK + side * x, y]));
    return [
      [[BACK - 14, s[1]], [BACK + 14, s[1]]],
      [[BACK, s[1]], [BACK, h[1]]],
      ...both([[14, s[1]], [out, elbow[1]], [HAND[grip], 38]]),
      ...both([[0, h[1]], [6, h[1] + 25], [6, foot[1]]]),
    ];
  }

  // Overhand: the backs of the hands cover the bar. Underhand: the fingers curl over it towards you.
  function backHands(grip) {
    return [-1, 1].map((side) => {
      const x = BACK + side * HAND[grip];
      if (grip === 'over') {
        return `<rect class="hand" x="${x - 8}" y="26" width="16" height="17" rx="5"/>
          <path class="gap" d="M${x - 4} 27V33M${x} 27V33M${x + 4} 27V33"/>
          <path class="finger" d="M${x - side * 8} 40L${x - side * 11} 37"/>`;
      }
      const fingers = [-6, -2, 2, 6].map((d) => `<rect class="hand" x="${x + d - 1.6}" y="28" width="3.2" height="12" rx="1.6"/>`).join('');
      return `<rect class="hand" x="${x - 8}" y="37" width="16" height="10" rx="4"/><path class="bar" d="M${x - 7} 34H${x + 7}"/>
        ${fingers}<path class="finger" d="M${x + side * 7} 43L${x + side * 10} 39"/>`;
    }).join('');
  }

  const backScene = `<path d="M200 180H300M206 180V34H294V180"/>`;

  function solve(fig, p) {
    const lean = p.t * Math.PI / 180;
    const up = [Math.sin(lean), -Math.cos(lean)];
    const along = (from, n) => [from[0] + up[0] * n, from[1] + up[1] * n];
    const s = p.s ?? along(p.h, TORSO);
    const h = p.h ?? along(p.s, -TORSO);
    const arm = (to) => [s, ...limb(s, to, ARM, fig.elbow ?? -1)];
    const leg = (to, side) => {
      const [knee, ankle] = limb(h, to, LEG, side);
      if (fig.front) return [h, knee, ankle];
      const toe = [ankle[0] + (ankle[1] - knee[1]) / LEG * 8, ankle[1] - (ankle[0] - knee[0]) / LEG * 8];
      return [h, knee, ankle, toe];
    };
    const a = arm(p.hang ? [s[0] + p.hang[0], s[1] + p.hang[1]] : p.a);
    const legs = leg(p.f, fig.front ? -1 : 1);
    return {
      back: fig.grip ? backView(fig.grip, s, h, a[1], legs[2]) : [],
      backHead: [BACK, s[1] - 13],
      far: [p.a2 && arm(p.a2), p.f2 && leg(p.f2, 1)].filter(Boolean),
      near: [[h, s], legs, a],
      head: along(s, 13),
      weight: fig.weight === 'belt' ? [h[0] + 4, h[1] + 20] : fig.weight ? a[2] : null,
    };
  }

  const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);
  const poseAt = (poses, k) => {
    const i = Math.min(Math.floor(k * (poses.length - 1)), poses.length - 2);
    const part = k * (poses.length - 1) - i;
    return Object.fromEntries(Object.keys(poses[i]).map((key) => [key, mix(poses[i][key], poses[i + 1][key], part)]));
  };

  // List of [second, solved pose] for one full repetition
  function timeline(fig) {
    const [go, holdEnd, back, holdStart] = fig.time;
    const STEPS = 14;
    const ease = (x) => (1 - Math.cos(Math.PI * x)) / 2;
    const out = [];
    for (let i = 0; i <= STEPS; i++) out.push([go * i / STEPS, ease(i / STEPS)]);
    for (let i = 0; i <= STEPS; i++) out.push([go + holdEnd + back * i / STEPS, 1 - ease(i / STEPS)]);
    out.push([go + holdEnd + back + holdStart, 0]);
    return out.map(([sec, k]) => [sec, solve(fig, poseAt(fig.poses, k))]);
  }

  const n = (v) => v.toFixed(1);
  const points = (list) => list.map((p) => p.map(n).join(' ')).join(' ');

  function draw(fig, frames) {
    const total = frames.at(-1)[0] || 1;
    const times = frames.map(([sec]) => (sec / total).toFixed(4)).join(';');
    const animate = (name, get) => (frames.length < 2 ? ''
      : `<animate attributeName="${name}" dur="${total}s" repeatCount="indefinite" keyTimes="${times}" values="${frames.map(([, f]) => get(f)).join(';')}"/>`);
    const first = frames[0][1];
    const line = (cls, get) => `<polyline class="${cls}" points="${points(get(first))}">${animate('points', (f) => points(get(f)))}</polyline>`;
    const circle = (cls, r, get) => `<circle class="${cls}" r="${r}" cx="${n(get(first)[0])}" cy="${n(get(first)[1])}">${animate('cx', (f) => n(get(f)[0]))}${animate('cy', (f) => n(get(f)[1]))}</circle>`;
    return first.far.map((_, i) => line('far', (f) => f.far[i])).join('')
      + first.near.map((_, i) => line('near', (f) => f.near[i])).join('')
      + circle('head', 9, (f) => f.head)
      + (first.weight ? circle('weight', fig.weight === 'hand' ? 7 : 11, (f) => f.weight) : '')
      + first.back.map((_, i) => line('near', (f) => f.back[i])).join('')
      + (fig.grip ? circle('head', 9, (f) => f.backHead) : '');
  }

  return {
    all,
    // Without motion: the start pose faded, the end pose solid.
    svg(id, label, moving) {
      const fig = all[id];
      if (!fig) return '';
      const body = moving ? draw(fig, timeline(fig))
        : `<g opacity=".35">${draw(fig, [[0, solve(fig, fig.poses[0])]])}</g>${draw(fig, [[0, solve(fig, fig.poses.at(-1))]])}`;
      return `<svg class="figure" viewBox="0 0 ${fig.grip ? 310 : 200} 190" role="img" aria-label="How to do it: ${label}"><g class="scene">${ground}${fig.scene}${fig.grip ? backScene : ''}</g>${body}${fig.grip ? backHands(fig.grip) : ''}</svg>`;
    },
  };
})();
