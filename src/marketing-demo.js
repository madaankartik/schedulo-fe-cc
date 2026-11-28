// Fictional, deliberately small school data for the public product walkthrough.
// This runs locally and is independent of school accounts and the API solver.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const SUBJECTS = [
  { subject: 'Mathematics', short: 'Maths', teacher: 'Meera Shah', tone: 'blue' },
  { subject: 'English', short: 'English', teacher: 'Aarav Sharma', tone: 'peach' },
  { subject: 'Science', short: 'Science', teacher: 'Priya Rao', tone: 'green' },
  { subject: 'Social studies', short: 'Social sci.', teacher: 'Kabir Sen', tone: 'lilac' },
];

export const SAMPLE_ENTRIES = ['7 A', '8 B'].flatMap((className, classIndex) =>
  DAYS.flatMap((day, dayIndex) =>
    SUBJECTS.map((_, periodIndex) => ({
      ...SUBJECTS[(periodIndex + dayIndex + classIndex) % SUBJECTS.length],
      id: `${className}-${day}-${periodIndex + 1}`,
      className,
      day,
      period: periodIndex + 1,
    })),
  ),
);

export function findClashes(entries) {
  const occupied = new Set();
  const errors = [];
  for (const entry of entries) {
    for (const [kind, value] of [['teacher', entry.teacher], ['class', entry.className]]) {
      const key = `${kind}:${value}:${entry.day}:${entry.period}`;
      if (occupied.has(key)) errors.push(`${value} is double-booked on ${entry.day}, Period ${entry.period}.`);
      occupied.add(key);
    }
  }
  return errors;
}

export function previewClashingMove() {
  // Priya teaches 7 A in Monday P3 and 8 B in Monday P2.
  // Swap the 7 A P2 and P3 lessons: the class remains valid but teachers clash.
  const proposed = SAMPLE_ENTRIES.map((entry) => {
    if (entry.className !== '7 A' || entry.day !== 'Mon') return entry;
    return { ...entry, period: entry.period === 2 ? 3 : entry.period === 3 ? 2 : entry.period };
  });
  return findClashes(proposed);
}

export function findSampleCover() {
  const affected = SAMPLE_ENTRIES.find((entry) => entry.className === '7 A' && entry.day === 'Mon' && entry.period === 3);
  const busy = new Set(SAMPLE_ENTRIES.filter((entry) => entry.day === affected.day && entry.period === affected.period).map((entry) => entry.teacher));
  const candidates = [
    { teacher: 'Nisha Verma', subject: 'Science' },
    { teacher: 'Meera Shah', subject: 'Mathematics' },
  ].filter((candidate) => !busy.has(candidate.teacher) && candidate.teacher !== affected.teacher)
    .map((candidate) => ({ ...candidate, dailyLoad: SAMPLE_ENTRIES.filter((entry) => entry.teacher === candidate.teacher && entry.day === affected.day).length }))
    .sort((a, b) => Number(b.subject === affected.subject) - Number(a.subject === affected.subject) || a.dailyLoad - b.dailyLoad);
  return { affected, candidates };
}
