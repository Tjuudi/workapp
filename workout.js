// The workout plan. Each exercise has versions ordered from easiest to hardest.
// kg: suggested starting weight. Leave it out for bodyweight versions.
// video: YouTube search words, if the name alone isn't a good search.
// level: index of the version to start with.
const OVERHAND = 'Overhand. Palms facing away from you, hands slightly wider than your shoulders, thumbs around the bar.';
const UNDERHAND = 'Underhand. Palms facing you, hands shoulder-width apart, thumbs around the bar.';

const WORKOUT = [
  {
    id: 'pullup-max', sets: 1, level: 1,
    versions: [
      { id: 'chinup', name: 'Chin-up', aim: 'Max reps', grip: UNDERHAND, cue: 'Full hang to chin over the bar. Log 0 if you miss the first rep.' },
      { id: 'pullup', name: 'Strict pull-up', aim: 'Max reps', grip: OVERHAND, cue: 'Full hang to chin over the bar, no swinging. Log 0 if you miss the first rep.' },
      { id: 'pullup-weighted', name: 'Weighted pull-up', aim: 'Max reps', kg: 2.5, grip: OVERHAND, cue: 'Hang a plate from a belt or use a backpack.' },
    ],
  },
  {
    id: 'pullup-volume', sets: 2, level: 1,
    versions: [
      { id: 'chinup-negative', video: 'negative chin-up', name: 'Chin-up negative, 3 s', aim: '4–8 reps', grip: UNDERHAND, cue: 'Step or jump to the top, then lower for 3 seconds. Stop when you can no longer slow the drop.' },
      { id: 'pullup-negative', video: 'negative pull-up', name: 'Pull-up negative, 5 s', aim: '4–8 reps', grip: OVERHAND, cue: 'Step or jump to the top, then lower for 5 seconds. Stop when you drop faster than 3 seconds.' },
      { id: 'pullup-negative-10', video: 'negative pull-up', name: 'Pull-up negative, 10 s', aim: '3–6 reps', grip: OVERHAND, cue: 'Lower for 10 seconds. Stop when you drop faster than 6 seconds.' },
      { id: 'pullup-hold', video: 'pull-up top hold', name: 'Pull-up with 2 s top hold', aim: '4–8 reps', grip: OVERHAND, cue: 'Hold your chin over the bar for 2 seconds on every rep.' },
    ],
  },
  {
    id: 'dip', sets: 3, level: 1,
    versions: [
      { id: 'dip-negative', video: 'negative dip parallel bars', name: 'Dip negative, 5 s', aim: '5–8 reps', cue: 'Start at the top and lower for 5 seconds. Step back up.' },
      { id: 'dip', video: 'parallel bar dip', name: 'Dip', aim: '6–12 reps', cue: 'Lean slightly forward. Elbows to 90 degrees, then lock out.' },
      { id: 'dip-slow', video: 'tempo dip parallel bars', name: 'Slow dip, 3 s down', aim: '6–12 reps', cue: 'Lower for 3 seconds, pause at the bottom, push up fast.' },
      { id: 'dip-weighted', name: 'Weighted dip', aim: '6–12 reps', kg: 5, cue: 'Hang plates from a belt or use a backpack.' },
    ],
  },
  {
    id: 'squat', sets: 3, level: 1, side: 'leg',
    versions: [
      { id: 'split-squat', name: 'Split squat', aim: '8–15 reps', kg: 10, cue: 'Both feet on the ground, back knee almost touching it.' },
      { id: 'bulgarian', name: 'Bulgarian split squat', aim: '8–15 reps', kg: 20, cue: 'Back foot on a sturdy chair or step. Put the weight down when you can’t stand up.' },
      { id: 'bulgarian-slow', video: 'tempo Bulgarian split squat', name: 'Slow Bulgarian split squat', aim: '8–12 reps', kg: 20, cue: 'Lower for 4 seconds and pause at the bottom.' },
      { id: 'pistol', name: 'Pistol squat', aim: '3–8 reps', cue: 'Full one-leg squat. Hold a post lightly if balance stops you first.' },
    ],
  },
  {
    id: 'row', sets: 3, level: 1,
    versions: [
      { id: 'row-bent', video: 'bent knee inverted row dip bars', name: 'Bodyweight row, knees bent', aim: '8–15 reps', cue: 'Hang between the dip bars, feet flat. Pull your chest up to bar height.' },
      { id: 'row', video: 'inverted row dip bars', name: 'Bodyweight row, legs straight', aim: '6–12 reps', cue: 'Hang between the dip bars, heels on the ground, body in one line.' },
      { id: 'row-hold', video: 'inverted row pause at top', name: 'Bodyweight row, 2 s hold', aim: '6–12 reps', cue: 'Legs straight. Hold the top for 2 seconds, lower for 3.' },
      { id: 'row-elevated', video: 'feet elevated inverted row', name: 'Bodyweight row, feet raised', aim: '6–12 reps', cue: 'Heels on a sturdy chair or step, body in one line.' },
    ],
  },
  {
    id: 'hinge', sets: 2, level: 1, side: 'leg',
    versions: [
      { id: 'rdl', name: 'Romanian deadlift', aim: '15–25 reps', kg: 20, bothSides: true, cue: 'Both legs. Push your hips back, keep your back flat.' },
      { id: 'rdl-single', video: 'single leg Romanian deadlift dumbbell supported', name: 'Single-leg Romanian deadlift', aim: '8–15 reps', kg: 20, cue: 'Hold a post with your free hand. Stop when your back starts to round.' },
      { id: 'rdl-single-slow', video: 'single leg Romanian deadlift dumbbell supported', name: 'Slow single-leg deadlift', aim: '8–12 reps', kg: 20, cue: 'Hold a post. Lower for 4 seconds, pause at the bottom.' },
      { id: 'nordic', name: 'Nordic curl negative', aim: '3–8 reps', bothSides: true, cue: 'Kneel on something soft, ankles locked under a fixed bar. Lower slowly, catch yourself with your hands.' },
    ],
  },
  {
    id: 'lateral', sets: 2, level: 1, side: 'arm',
    versions: [
      { id: 'lateral-partial', video: 'seated dumbbell lateral raise', name: 'Seated lateral raise', aim: '10–20 reps', kg: 5, cue: 'Sit down so you can’t swing. Raise to shoulder height.' },
      { id: 'lateral', video: 'one arm dumbbell lateral raise', name: 'One-arm lateral raise', aim: '10–20 reps', kg: 7, cue: 'Hold a post with the other hand. Raise to shoulder height.' },
      { id: 'lateral-lean', video: 'leaning dumbbell lateral raise', name: 'Leaning lateral raise', aim: '10–15 reps', kg: 7, cue: 'Hold a post and lean away from it. Lower for 3 seconds.' },
    ],
  },
  {
    id: 'curl', sets: 2, level: 1, side: 'arm',
    versions: [
      { id: 'curl-hammer', name: 'One-arm hammer curl', aim: '8–15 reps', kg: 10, cue: 'Thumb up, elbow still.' },
      { id: 'curl', video: 'standing one arm dumbbell curl', name: 'One-arm dumbbell curl', aim: '8–12 reps', kg: 12.5, cue: 'Palm up, elbow still, no swinging.' },
      { id: 'curl-slow', video: 'slow eccentric dumbbell curl', name: 'Slow one-arm curl', aim: '6–10 reps', kg: 12.5, cue: 'Lower for 4 seconds on every rep.' },
    ],
  },
  {
    id: 'abs', sets: 2, level: 1,
    versions: [
      { id: 'knee-raise', name: 'Hanging knee raise', aim: '10–20 reps', cue: 'Hang from the pull-up bar. Curl your hips up, no swinging.' },
      { id: 'leg-raise', name: 'Hanging leg raise', aim: '6–15 reps', cue: 'Legs as straight as you can, up to hip height or higher.' },
      { id: 'toes-to-bar', name: 'Toes to bar', aim: '5–12 reps', cue: 'Touch the bar with your feet, lower slowly.' },
    ],
  },
];
